from fastapi import APIRouter, HTTPException, status, Depends, Query
from skills.models import SkillCreate, SkillUpdate, SkillResponse
from auth.routes import get_current_user
from database import skills_collection, users_collection
from datetime import datetime
from bson import ObjectId
from typing import List, Optional

router = APIRouter(prefix="/api/skills", tags=["Skills"])


def serialize_skill(skill: dict) -> dict:
    """Convert MongoDB document to serializable dict"""
    if skill:
        skill["id"] = str(skill["_id"])
        del skill["_id"]
        if "user_id" in skill and isinstance(skill["user_id"], ObjectId):
            skill["user_id"] = str(skill["user_id"])
    return skill


@router.post("", response_model=SkillResponse, status_code=status.HTTP_201_CREATED)
async def create_skill(skill_data: SkillCreate, current_user: dict = Depends(get_current_user)):
    """Create a new skill listing"""
    skill_dict = skill_data.model_dump()
    skill_dict["user_id"] = ObjectId(current_user["id"])
    skill_dict["user_name"] = current_user["name"]
    skill_dict["user_trust_score"] = current_user["trust_score"]
    skill_dict["is_active"] = True
    skill_dict["created_at"] = datetime.utcnow()
    
    result = skills_collection.insert_one(skill_dict)
    created_skill = skills_collection.find_one({"_id": result.inserted_id})
    
    return serialize_skill(created_skill)


@router.get("", response_model=List[SkillResponse])
async def get_skills(
    category: Optional[str] = None,
    tag: Optional[str] = None,
    min_trust_score: Optional[float] = None,
    skip: int = 0,
    limit: int = 50
):
    """Get all skill listings with optional filtering"""
    query = {"is_active": True}
    
    if category:
        query["category"] = category
    if tag:
        query["tags"] = tag
    if min_trust_score is not None:
        query["user_trust_score"] = {"$gte": min_trust_score}
    
    skills = list(skills_collection.find(query).skip(skip).limit(limit).sort("created_at", -1))
    return [serialize_skill(skill) for skill in skills]


@router.get("/search", response_model=List[SkillResponse])
async def search_skills(
    q: str = Query(..., min_length=2),
    skip: int = 0,
    limit: int = 50
):
    """Search skills by keyword"""
    query = {
        "is_active": True,
        "$or": [
            {"title": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
            {"tags": {"$regex": q, "$options": "i"}}
        ]
    }
    
    skills = list(skills_collection.find(query).skip(skip).limit(limit).sort("created_at", -1))
    return [serialize_skill(skill) for skill in skills]


@router.get("/my-skills", response_model=List[SkillResponse])
async def get_my_skills(current_user: dict = Depends(get_current_user)):
    """Get current user's skill listings"""
    skills = list(skills_collection.find({"user_id": ObjectId(current_user["id"])}).sort("created_at", -1))
    return [serialize_skill(skill) for skill in skills]


@router.get("/{skill_id}", response_model=SkillResponse)
async def get_skill(skill_id: str):
    """Get a specific skill by ID"""
    if not ObjectId.is_valid(skill_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid skill ID"
        )
    
    skill = skills_collection.find_one({"_id": ObjectId(skill_id)})
    if not skill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill not found"
        )
    
    return serialize_skill(skill)


@router.put("/{skill_id}", response_model=SkillResponse)
async def update_skill(
    skill_id: str,
    skill_data: SkillUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update a skill listing"""
    if not ObjectId.is_valid(skill_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid skill ID"
        )
    
    # Check if skill exists and belongs to current user
    skill = skills_collection.find_one({"_id": ObjectId(skill_id)})
    if not skill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill not found"
        )
    
    if str(skill["user_id"]) != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this skill"
        )
    
    # Update skill
    update_data = skill_data.model_dump(exclude_unset=True)
    if update_data:
        skills_collection.update_one(
            {"_id": ObjectId(skill_id)},
            {"$set": update_data}
        )
    
    updated_skill = skills_collection.find_one({"_id": ObjectId(skill_id)})
    return serialize_skill(updated_skill)


@router.delete("/{skill_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_skill(skill_id: str, current_user: dict = Depends(get_current_user)):
    """Delete a skill listing"""
    if not ObjectId.is_valid(skill_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid skill ID"
        )
    
    # Check if skill exists and belongs to current user
    skill = skills_collection.find_one({"_id": ObjectId(skill_id)})
    if not skill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill not found"
        )
    
    if str(skill["user_id"]) != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this skill"
        )
    
    # Soft delete by setting is_active to False
    skills_collection.update_one(
        {"_id": ObjectId(skill_id)},
        {"$set": {"is_active": False}}
    )
    
    return None
