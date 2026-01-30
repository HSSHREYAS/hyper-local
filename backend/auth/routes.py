from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from auth.models import UserCreate, UserResponse, UserInDB
from auth.utils import hash_password, verify_password
from auth.jwt_handler import create_access_token, decode_access_token
from database import users_collection
from datetime import datetime
from bson import ObjectId
from typing import Optional

router = APIRouter(prefix="/api/auth", tags=["Authentication"])
security = HTTPBearer()


def serialize_user(user: dict) -> dict:
    """Convert MongoDB document to serializable dict"""
    if user:
        user["id"] = str(user["_id"])
        del user["_id"]
        if "hashed_password" in user:
            del user["hashed_password"]
    return user


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """Get current authenticated user from JWT token"""
    token = credentials.credentials
    payload = decode_access_token(token)
    
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )
    
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload"
        )
    
    user = users_collection.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is deactivated"
        )
    
    return serialize_user(user)


@router.post("/register", response_model=dict, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate):
    """Register a new user"""
    # Check if user already exists
    existing_user = users_collection.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create user document
    user_dict = user_data.model_dump(exclude={"password"})
    user_dict["hashed_password"] = hash_password(user_data.password)
    user_dict["trust_score"] = 0.0
    user_dict["total_exchanges"] = 0
    user_dict["successful_exchanges"] = 0
    user_dict["completion_rate"] = 0.0
    user_dict["created_at"] = datetime.utcnow()
    user_dict["is_active"] = True
    user_dict["is_admin"] = False
    
    # Insert user
    result = users_collection.insert_one(user_dict)
    user_id = str(result.inserted_id)
    
    # Create access token
    access_token = create_access_token(data={"sub": user_id})
    
    # Get created user
    created_user = users_collection.find_one({"_id": result.inserted_id})
    user_response = serialize_user(created_user)
    
    return {
        "user": user_response,
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.post("/login", response_model=dict)
async def login(email: str, password: str):
    """Login with email and password"""
    # Find user
    user = users_collection.find_one({"email": email})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Verify password
    if not verify_password(password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Check if user is active
    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is deactivated"
        )
    
    # Create access token
    user_id = str(user["_id"])
    access_token = create_access_token(data={"sub": user_id})
    
    # Return user and token
    user_response = serialize_user(user)
    
    return {
        "user": user_response,
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    """Get current user profile"""
    return current_user


@router.put("/me", response_model=UserResponse)
async def update_me(
    name: Optional[str] = None,
    location: Optional[dict] = None,
    skills_offered: Optional[list] = None,
    skills_requested: Optional[list] = None,
    current_user: dict = Depends(get_current_user)
):
    """Update current user profile"""
    update_data = {}
    
    if name:
        update_data["name"] = name
    if location:
        update_data["location"] = location
    if skills_offered is not None:
        update_data["skills_offered"] = skills_offered
    if skills_requested is not None:
        update_data["skills_requested"] = skills_requested
    
    if not update_data:
        return current_user
    
    # Update user
    users_collection.update_one(
        {"_id": ObjectId(current_user["id"])},
        {"$set": update_data}
    )
    
    # Get updated user
    updated_user = users_collection.find_one({"_id": ObjectId(current_user["id"])})
    return serialize_user(updated_user)
