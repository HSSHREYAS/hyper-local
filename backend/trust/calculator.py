from database import users_collection, exchange_requests_collection, feedback_collection
from bson import ObjectId
from typing import Dict


def calculate_trust_score(user_id: str) -> Dict[str, float]:
    """
    Calculate trust score for a user based on:
    - Completion Rate (40%)
    - Successful Exchanges Count (30%)
    - Average Feedback Score (20%)
    - Response Time Score (10%)
    
    Returns a dict with trust_score and breakdown
    """
    user_obj_id = ObjectId(user_id)
    
    # Get user data
    user = users_collection.find_one({"_id": user_obj_id})
    if not user:
        return {"trust_score": 0.0, "breakdown": {}}
    
    # 1. Completion Rate (40%)
    total = user.get("total_exchanges", 0)
    successful = user.get("successful_exchanges", 0)
    completion_rate = (successful / total * 100) if total > 0 else 0
    completion_score = completion_rate / 100  # Normalize to 0-1
    
    # 2. Exchange Count Score (30%) - Normalized by sigmoid-like function
    # More exchanges = higher trust, but with diminishing returns
    exchange_score = min(successful / 20, 1.0)  # Caps at 20 exchanges for max score
    
    # 3. Average Feedback Score (20%)
    feedbacks = list(feedback_collection.find({"user_id": user_obj_id}))
    if feedbacks:
        avg_rating = sum(f.get("rating", 0) for f in feedbacks) / len(feedbacks)
        feedback_score = avg_rating / 5.0  # Normalize 5-star rating to 0-1
    else:
        feedback_score = 0.0
    
    # 4. Response Time Score (10%) - For now, use a placeholder
    # In production, track average response time
    response_score = 0.8  # Default good score
    
    # Calculate weighted trust score
    trust_score = (
        completion_score * 0.4 +
        exchange_score * 0.3 +
        feedback_score * 0.2 +
        response_score * 0.1
    ) * 100  # Scale to 0-100
    
    # Update user's trust score in database
    users_collection.update_one(
        {"_id": user_obj_id},
        {
            "$set": {
                "trust_score": round(trust_score, 2),
                "completion_rate": round(completion_rate, 2)
            }
        }
    )
    
    return {
        "trust_score": round(trust_score, 2),
        "breakdown": {
            "completion_rate": round(completion_rate, 2),
            "completion_score": round(completion_score * 100, 2),
            "exchange_count": successful,
            "exchange_score": round(exchange_score * 100, 2),
            "avg_feedback": round(feedback_score * 5, 2) if feedbacks else 0,
            "feedback_score": round(feedback_score * 100, 2),
            "response_score": round(response_score * 100, 2)
        }
    }


def get_trust_rank(user_id: str) -> int:
    """Get user's rank based on trust score"""
    user = users_collection.find_one({"_id": ObjectId(user_id)})
    if not user:
        return 0
    
    user_score = user.get("trust_score", 0)
    
    # Count users with higher trust score
    higher_count = users_collection.count_documents({
        "trust_score": {"$gt": user_score},
        "is_active": True
    })
    
    return higher_count + 1
