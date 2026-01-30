from fastapi import APIRouter, HTTPException, status, Depends
from auth.routes import get_current_user
from database import users_collection, reports_collection, skills_collection, exchange_requests_collection
from bson import ObjectId
from datetime import datetime
from typing import List

router = APIRouter(prefix="/api/admin", tags=["Admin"])


async def verify_admin(current_user: dict = Depends(get_current_user)):
    """Verify user has admin privileges"""
    if not current_user.get("is_admin", False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return current_user


@router.post("/reports")
async def create_report(
    reported_user_id: str,
    reason: str,
    description: str = "",
    current_user: dict = Depends(get_current_user)
):
    """Report a user or content"""
    if not ObjectId.is_valid(reported_user_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID"
        )
    
    report = {
        "reporter_id": ObjectId(current_user["id"]),
        "reporter_name": current_user["name"],
        "reported_user_id": ObjectId(reported_user_id),
        "reason": reason,
        "description": description,
        "status": "pending",
        "created_at": datetime.utcnow()
    }
    
    result = reports_collection.insert_one(report)
    
    return {"message": "Report submitted successfully", "report_id": str(result.inserted_id)}


@router.get("/reports")
async def get_reports(
    status_filter: str = "pending",
    admin_user: dict = Depends(verify_admin)
):
    """Get all reports (admin only)"""
    query = {}
    if status_filter:
        query["status"] = status_filter
    
    reports = list(reports_collection.find(query).sort("created_at", -1))
    
    serialized_reports = []
    for report in reports:
        serialized_reports.append({
            "id": str(report["_id"]),
            "reporter_id": str(report["reporter_id"]),
            "reporter_name": report["reporter_name"],
            "reported_user_id": str(report["reported_user_id"]),
            "reason": report["reason"],
            "description": report.get("description", ""),
            "status": report["status"],
            "created_at": report["created_at"]
        })
    
    return serialized_reports


@router.post("/users/{user_id}/deactivate")
async def deactivate_user(user_id: str, admin_user: dict = Depends(verify_admin)):
    """Deactivate a user account (admin only)"""
    if not ObjectId.is_valid(user_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID"
        )
    
    # Can't deactivate yourself
    if user_id == admin_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot deactivate your own account"
        )
    
    result = users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"is_active": False}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return {"message": "User deactivated successfully"}


@router.post("/users/{user_id}/activate")
async def activate_user(user_id: str, admin_user: dict = Depends(verify_admin)):
    """Activate a user account (admin only)"""
    if not ObjectId.is_valid(user_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID"
        )
    
    result = users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"is_active": True}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return {"message": "User activated successfully"}


@router.delete("/skills/{skill_id}")
async def delete_skill(skill_id: str, admin_user: dict = Depends(verify_admin)):
    """Delete inappropriate skill content (admin only)"""
    if not ObjectId.is_valid(skill_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid skill ID"
        )
    
    result = skills_collection.delete_one({"_id": ObjectId(skill_id)})
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill not found"
        )
    
    return {"message": "Skill deleted successfully"}


@router.get("/stats")
async def get_platform_stats(admin_user: dict = Depends(verify_admin)):
    """Get platform statistics (admin only)"""
    total_users = users_collection.count_documents({"is_active": True})
    total_skills = skills_collection.count_documents({"is_active": True})
    total_requests = exchange_requests_collection.count_documents({})
    completed_exchanges = exchange_requests_collection.count_documents({"status": "completed"})
    
    return {
        "total_users": total_users,
        "total_skills": total_skills,
        "total_requests": total_requests,
        "completed_exchanges": completed_exchanges,
        "completion_rate": (completed_exchanges / total_requests * 100) if total_requests > 0 else 0
    }
