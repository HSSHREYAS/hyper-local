from fastapi import WebSocket
from typing import Dict, List
from datetime import datetime
from database import messages_collection
from bson import ObjectId
import json


class ConnectionManager:
    """Manage WebSocket connections for real-time chat"""
    
    def __init__(self):
        # Dictionary: request_id -> list of websockets
        self.active_connections: Dict[str, List[WebSocket]] = {}
    
    async def connect(self, websocket: WebSocket, request_id: str):
        """Add a new WebSocket connection"""
        await websocket.accept()
        
        if request_id not in self.active_connections:
            self.active_connections[request_id] = []
        
        self.active_connections[request_id].append(websocket)
    
    def disconnect(self, websocket: WebSocket, request_id: str):
        """Remove a WebSocket connection"""
        if request_id in self.active_connections:
            self.active_connections[request_id].remove(websocket)
            
            # Clean up empty lists
            if not self.active_connections[request_id]:
                del self.active_connections[request_id]
    
    async def send_message(self, message: dict, request_id: str):
        """Send a message to all connections in a chat room"""
        if request_id in self.active_connections:
            # Serialize message for JSON
            serialized_message = {
                "id": str(message["_id"]),
                "request_id": str(message["request_id"]),
                "sender_id": str(message["sender_id"]),
                "sender_name": message["sender_name"],
                "receiver_id": str(message["receiver_id"]),
                "content": message["content"],
                "created_at": message["created_at"].isoformat()
            }
            
            # Send to all connected clients
            for connection in self.active_connections[request_id]:
                try:
                    await connection.send_json(serialized_message)
                except Exception as e:
                    print(f"Error sending message: {e}")
    
    async def broadcast_status(self, request_id: str, status: str):
        """Broadcast status update to all connections in a chat room"""
        if request_id in self.active_connections:
            status_update = {
                "type": "status_update",
                "status": status,
                "timestamp": datetime.utcnow().isoformat()
            }
            
            for connection in self.active_connections[request_id]:
                try:
                    await connection.send_json(status_update)
                except Exception as e:
                    print(f"Error broadcasting status: {e}")


# Global connection manager instance
manager = ConnectionManager()


def save_message(request_id: str, sender_id: str, sender_name: str, receiver_id: str, content: str) -> dict:
    """Save a message to the database"""
    message = {
        "request_id": ObjectId(request_id),
        "sender_id": ObjectId(sender_id),
        "sender_name": sender_name,
        "receiver_id": ObjectId(receiver_id),
        "content": content,
        "created_at": datetime.utcnow()
    }
    
    result = messages_collection.insert_one(message)
    message["_id"] = result.inserted_id
    
    return message
