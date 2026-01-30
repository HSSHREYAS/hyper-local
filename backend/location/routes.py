from fastapi import APIRouter, HTTPException, status, Depends, Query
from auth.routes import get_current_user
from database import users_collection
from bson import ObjectId
from typing import List

router = APIRouter(prefix="/api/location", tags=["Location"])


@router.get("/nearby")
async def get_nearby_users(
    longitude: float,
    latitude: float,
    max_distance: int = 5000,  # meters
    limit: int = 50,
    current_user: dict = Depends(get_current_user)
):
    """Get nearby users with their skills"""
    # MongoDB geospatial query
    # Note: Requires 2dsphere index on location field
    users = list(users_collection.find({
        "location": {
            "$near": {
                "$geometry": {
                    "type": "Point",
                    "coordinates": [longitude, latitude]
                },
                "$maxDistance": max_distance
            }
        },
        "is_active": True,
        "_id": {"$ne": ObjectId(current_user["id"])}  # Exclude current user
    }).limit(limit))
    
    # Serialize users
    nearby_users = []
    for user in users:
        nearby_users.append({
            "id": str(user["_id"]),
            "name": user["name"],
            "location": user["location"],
            "skills_offered": user.get("skills_offered", []),
            "trust_score": user.get("trust_score", 0),
            "total_exchanges": user.get("total_exchanges", 0)
        })
    
    return nearby_users


@router.put("/update-location")
async def update_location(
    longitude: float,
    latitude: float,
    current_user: dict = Depends(get_current_user)
):
    """Update user's location"""
    location = {
        "type": "Point",
        "coordinates": [longitude, latitude]
    }
    
    users_collection.update_one(
        {"_id": ObjectId(current_user["id"])},
        {"$set": {"location": location}}
    )
    
    return {"message": "Location updated successfully", "location": location}
