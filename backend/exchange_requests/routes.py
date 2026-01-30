from fastapi import APIRouter, HTTPException, status, Depends
from exchange_requests.models import ExchangeRequestCreate, ExchangeRequestResponse, RequestStatus
from auth.routes import get_current_user
from database import exchange_requests_collection, skills_collection, users_collection
from datetime import datetime
from bson import ObjectId
from typing import List

router = APIRouter(prefix="/api/requests", tags=["Exchange Requests"])


def serialize_request(request: dict) -> dict:
    """Convert MongoDB document to serializable dict"""
    if request:
        request["id"] = str(request["_id"])
        del request["_id"]
        for field in ["requester_id", "provider_id", "skill_id"]:
            if field in request and isinstance(request[field], ObjectId):
                request[field] = str(request[field])
    return request


@router.post("", response_model=ExchangeRequestResponse, status_code=status.HTTP_201_CREATED)
async def create_request(request_data: ExchangeRequestCreate, current_user: dict = Depends(get_current_user)):
    """Send an exchange request"""
    # Validate skill exists
    if not ObjectId.is_valid(request_data.skill_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid skill ID"
        )
    
    skill = skills_collection.find_one({"_id": ObjectId(request_data.skill_id)})
    if not skill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill not found"
        )
    
    # Can't request your own skill
    if str(skill["user_id"]) == current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot request your own skill"
        )
    
    # Get provider details
    provider = users_collection.find_one({"_id": skill["user_id"]})
    
    # Create request
    request_dict = {
        "requester_id": ObjectId(current_user["id"]),
        "requester_name": current_user["name"],
        "provider_id": skill["user_id"],
        "provider_name": provider["name"],
        "skill_id": ObjectId(request_data.skill_id),
        "skill_title": skill["title"],
        "message": request_data.message,
        "status": RequestStatus.PENDING,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    result = exchange_requests_collection.insert_one(request_dict)
    created_request = exchange_requests_collection.find_one({"_id": result.inserted_id})
    
    return serialize_request(created_request)


@router.get("", response_model=List[ExchangeRequestResponse])
async def get_requests(
    request_type: str = "all",  # all, sent, received
    current_user: dict = Depends(get_current_user)
):
    """Get user's exchange requests"""
    user_id = ObjectId(current_user["id"])
    
    if request_type == "sent":
        query = {"requester_id": user_id}
    elif request_type == "received":
        query = {"provider_id": user_id}
    else:
        query = {"$or": [{"requester_id": user_id}, {"provider_id": user_id}]}
    
    requests = list(exchange_requests_collection.find(query).sort("created_at", -1))
    return [serialize_request(req) for req in requests]


@router.get("/{request_id}", response_model=ExchangeRequestResponse)
async def get_request(request_id: str, current_user: dict = Depends(get_current_user)):
    """Get a specific exchange request"""
    if not ObjectId.is_valid(request_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid request ID"
        )
    
    request = exchange_requests_collection.find_one({"_id": ObjectId(request_id)})
    if not request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found"
        )
    
    # Check if user is involved in this request
    user_id = ObjectId(current_user["id"])
    if request["requester_id"] != user_id and request["provider_id"] != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this request"
        )
    
    return serialize_request(request)


@router.put("/{request_id}/accept", response_model=ExchangeRequestResponse)
async def accept_request(request_id: str, current_user: dict = Depends(get_current_user)):
    """Accept an exchange request"""
    if not ObjectId.is_valid(request_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid request ID"
        )
    
    request = exchange_requests_collection.find_one({"_id": ObjectId(request_id)})
    if not request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found"
        )
    
    # Only provider can accept
    if str(request["provider_id"]) != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the provider can accept this request"
        )
    
    # Check if already processed
    if request["status"] != RequestStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Request is already {request['status']}"
        )
    
    # Update status
    exchange_requests_collection.update_one(
        {"_id": ObjectId(request_id)},
        {"$set": {"status": RequestStatus.ACCEPTED, "updated_at": datetime.utcnow()}}
    )
    
    updated_request = exchange_requests_collection.find_one({"_id": ObjectId(request_id)})
    return serialize_request(updated_request)


@router.put("/{request_id}/reject", response_model=ExchangeRequestResponse)
async def reject_request(request_id: str, current_user: dict = Depends(get_current_user)):
    """Reject an exchange request"""
    if not ObjectId.is_valid(request_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid request ID"
        )
    
    request = exchange_requests_collection.find_one({"_id": ObjectId(request_id)})
    if not request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found"
        )
    
    # Only provider can reject
    if str(request["provider_id"]) != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the provider can reject this request"
        )
    
    # Check if already processed
    if request["status"] != RequestStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Request is already {request['status']}"
        )
    
    # Update status
    exchange_requests_collection.update_one(
        {"_id": ObjectId(request_id)},
        {"$set": {"status": RequestStatus.REJECTED, "updated_at": datetime.utcnow()}}
    )
    
    updated_request = exchange_requests_collection.find_one({"_id": ObjectId(request_id)})
    return serialize_request(updated_request)


@router.put("/{request_id}/complete", response_model=ExchangeRequestResponse)
async def complete_request(request_id: str, current_user: dict = Depends(get_current_user)):
    """Mark an exchange request as completed"""
    if not ObjectId.is_valid(request_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid request ID"
        )
    
    request = exchange_requests_collection.find_one({"_id": ObjectId(request_id)})
    if not request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found"
        )
    
    # Both parties can mark as complete
    user_id = current_user["id"]
    if str(request["requester_id"]) != user_id and str(request["provider_id"]) != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to complete this request"
        )
    
    # Check if accepted
    if request["status"] != RequestStatus.ACCEPTED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Can only complete accepted requests"
        )
    
    # Update status
    exchange_requests_collection.update_one(
        {"_id": ObjectId(request_id)},
        {"$set": {"status": RequestStatus.COMPLETED, "updated_at": datetime.utcnow()}}
    )
    
    # Update exchange counts for both users
    users_collection.update_one(
        {"_id": request["requester_id"]},
        {"$inc": {"total_exchanges": 1, "successful_exchanges": 1}}
    )
    users_collection.update_one(
        {"_id": request["provider_id"]},
        {"$inc": {"total_exchanges": 1, "successful_exchanges": 1}}
    )
    
    updated_request = exchange_requests_collection.find_one({"_id": ObjectId(request_id)})
    return serialize_request(updated_request)


@router.put("/{request_id}/cancel", response_model=ExchangeRequestResponse)
async def cancel_request(request_id: str, current_user: dict = Depends(get_current_user)):
    """Cancel an exchange request"""
    if not ObjectId.is_valid(request_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid request ID"
        )
    
    request = exchange_requests_collection.find_one({"_id": ObjectId(request_id)})
    if not request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found"
        )
    
    # Only requester can cancel
    if str(request["requester_id"]) != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the requester can cancel this request"
        )
    
    # Can't cancel completed requests
    if request["status"] == RequestStatus.COMPLETED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot cancel completed requests"
        )
    
    # Update status
    exchange_requests_collection.update_one(
        {"_id": ObjectId(request_id)},
        {"$set": {"status": RequestStatus.CANCELLED, "updated_at": datetime.utcnow()}}
    )
    
    updated_request = exchange_requests_collection.find_one({"_id": ObjectId(request_id)})
    return serialize_request(updated_request)
