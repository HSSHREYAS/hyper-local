from fastapi import APIRouter, HTTPException, status, Depends
from feedback.models import FeedbackCreate, FeedbackResponse
from auth.routes import get_current_user
from database import feedback_collection, exchange_requests_collection, users_collection
from trust.calculator import calculate_trust_score
from exchange_requests.models import RequestStatus
from datetime import datetime
from bson import ObjectId
from typing import List

router = APIRouter(prefix="/api/feedback", tags=["Feedback"])


def serialize_feedback(feedback: dict) -> dict:
    """Convert MongoDB document to serializable dict"""
    if feedback:
        feedback["id"] = str(feedback["_id"])
        del feedback["_id"]
        for field in ["user_id", "request_id", "reviewer_id"]:
            if field in feedback and isinstance(feedback[field], ObjectId):
                feedback[field] = str(feedback[field])
    return feedback


@router.post("", response_model=FeedbackResponse, status_code=status.HTTP_201_CREATED)
async def submit_feedback(feedback_data: FeedbackCreate, current_user: dict = Depends(get_current_user)):
    """Submit feedback for a completed exchange"""
    # Validate request
    if not ObjectId.is_valid(feedback_data.request_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid request ID"
        )
    
    request = exchange_requests_collection.find_one({"_id": ObjectId(feedback_data.request_id)})
    if not request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found"
        )
    
    # Check if request is completed
    if request["status"] != RequestStatus.COMPLETED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Can only provide feedback for completed exchanges"
        )
    
    # Check if user is part of this exchange
    user_id = ObjectId(current_user["id"])
    if request["requester_id"] != user_id and request["provider_id"] != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to provide feedback for this exchange"
        )
    
    # Determine who is being reviewed
    if request["requester_id"] == user_id:
        reviewed_user_id = request["provider_id"]
        reviewed_user_name = request["provider_name"]
    else:
        reviewed_user_id = request["requester_id"]
        reviewed_user_name = request["requester_name"]
    
    # Check if feedback already exists
    existing_feedback = feedback_collection.find_one({
        "request_id": ObjectId(feedback_data.request_id),
        "reviewer_id": user_id
    })
    
    if existing_feedback:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Feedback already submitted for this exchange"
        )
    
    # Create feedback
    feedback_dict = {
        "user_id": reviewed_user_id,
        "user_name": reviewed_user_name,
        "request_id": ObjectId(feedback_data.request_id),
        "reviewer_id": user_id,
        "reviewer_name": current_user["name"],
        "rating": feedback_data.rating,
        "comment": feedback_data.comment,
        "created_at": datetime.utcnow()
    }
    
    result = feedback_collection.insert_one(feedback_dict)
    
    # Recalculate trust score for the reviewed user
    calculate_trust_score(str(reviewed_user_id))
    
    created_feedback = feedback_collection.find_one({"_id": result.inserted_id})
    return serialize_feedback(created_feedback)


@router.get("/{user_id}", response_model=List[FeedbackResponse])
async def get_user_feedback(user_id: str, skip: int = 0, limit: int = 20):
    """Get feedback received by a user"""
    if not ObjectId.is_valid(user_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID"
        )
    
    feedbacks = list(
        feedback_collection.find({"user_id": ObjectId(user_id)})
        .skip(skip)
        .limit(limit)
        .sort("created_at", -1)
    )
    
    return [serialize_feedback(f) for f in feedbacks]


@router.get("/my/received", response_model=List[FeedbackResponse])
async def get_my_feedback(current_user: dict = Depends(get_current_user)):
    """Get feedback received by current user"""
    feedbacks = list(
        feedback_collection.find({"user_id": ObjectId(current_user["id"])})
        .sort("created_at", -1)
    )
    
    return [serialize_feedback(f) for f in feedbacks]
