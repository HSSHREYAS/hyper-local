from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException, status, Depends, Query
from chat.websocket import manager, save_message
from chat.models import MessageResponse
from auth.routes import get_current_user
from auth.jwt_handler import decode_access_token
from database import messages_collection, exchange_requests_collection
from bson import ObjectId
from typing import List
import json

router = APIRouter(prefix="/api/chat", tags=["Chat"])


def serialize_message(message: dict) -> dict:
    """Convert MongoDB document to serializable dict"""
    if message:
        message["id"] = str(message["_id"])
        del message["_id"]
        for field in ["request_id", "sender_id", "receiver_id"]:
            if field in message and isinstance(message[field], ObjectId):
                message[field] = str(message[field])
    return message


@router.websocket("/ws/{request_id}")
async def websocket_endpoint(websocket: WebSocket, request_id: str, token: str = Query(...)):
    """WebSocket endpoint for real-time chat"""
    # Validate token
    payload = decode_access_token(token)
    if not payload:
        await websocket.close(code=1008)
        return
    
    user_id = payload.get("sub")
    if not user_id:
        await websocket.close(code=1008)
        return
    
    # Validate request exists
    if not ObjectId.is_valid(request_id):
        await websocket.close(code=1008)
        return
    
    request = exchange_requests_collection.find_one({"_id": ObjectId(request_id)})
    if not request:
        await websocket.close(code=1008)
        return
    
    # Check if user is part of this exchange
    user_obj_id = ObjectId(user_id)
    if request["requester_id"] != user_obj_id and request["provider_id"] != user_obj_id:
        await websocket.close(code=1008)
        return
    
    # Determine sender and receiver
    if request["requester_id"] == user_obj_id:
        sender_name = request["requester_name"]
        receiver_id = str(request["provider_id"])
    else:
        sender_name = request["provider_name"]
        receiver_id = str(request["requester_id"])
    
    # Connect to chat room
    await manager.connect(websocket, request_id)
    
    try:
        while True:
            # Receive message from client
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            # Save message to database
            message = save_message(
                request_id=request_id,
                sender_id=user_id,
                sender_name=sender_name,
                receiver_id=receiver_id,
                content=message_data["content"]
            )
            
            # Broadcast message to all connections in this chat room
            await manager.send_message(message, request_id)
    
    except WebSocketDisconnect:
        manager.disconnect(websocket, request_id)
    except Exception as e:
        print(f"WebSocket error: {e}")
        manager.disconnect(websocket, request_id)


@router.get("/history/{request_id}", response_model=List[MessageResponse])
async def get_chat_history(
    request_id: str,
    skip: int = 0,
    limit: int = 100,
    current_user: dict = Depends(get_current_user)
):
    """Get chat history for a request"""
    if not ObjectId.is_valid(request_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid request ID"
        )
    
    # Verify user is part of this exchange
    request = exchange_requests_collection.find_one({"_id": ObjectId(request_id)})
    if not request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found"
        )
    
    user_id = ObjectId(current_user["id"])
    if request["requester_id"] != user_id and request["provider_id"] != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this chat"
        )
    
    # Get messages
    messages = list(
        messages_collection.find({"request_id": ObjectId(request_id)})
        .skip(skip)
        .limit(limit)
        .sort("created_at", 1)
    )
    
    return [serialize_message(msg) for msg in messages]
