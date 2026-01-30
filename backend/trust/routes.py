from fastapi import APIRouter, HTTPException, status, Depends
from auth.routes import get_current_user
from trust.calculator import calculate_trust_score, get_trust_rank
from bson import ObjectId

router = APIRouter(prefix="/api/trust", tags=["Trust Score"])


@router.get("/{user_id}")
async def get_user_trust_score(user_id: str):
    """Get user's trust score and breakdown"""
    if not ObjectId.is_valid(user_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID"
        )
    
    trust_data = calculate_trust_score(user_id)
    rank = get_trust_rank(user_id)
    
    return {
        **trust_data,
        "rank": rank
    }


@router.post("/recalculate")
async def recalculate_my_trust_score(current_user: dict = Depends(get_current_user)):
    """Recalculate current user's trust score"""
    trust_data = calculate_trust_score(current_user["id"])
    rank = get_trust_rank(current_user["id"])
    
    return {
        **trust_data,
        "rank": rank
    }
