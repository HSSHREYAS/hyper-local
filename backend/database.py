from pymongo import MongoClient
from config import get_settings

settings = get_settings()

# MongoDB client
client = MongoClient(settings.mongodb_url)
db = client[settings.database_name]

# Collections
users_collection = db["users"]
skills_collection = db["skills"]
exchange_requests_collection = db["exchange_requests"]
messages_collection = db["messages"]
feedback_collection = db["feedback"]
reports_collection = db["reports"]

# Create indexes
def init_db():
    """Initialize database with required indexes"""
    # Users indexes
    users_collection.create_index("email", unique=True)
    users_collection.create_index([("location", "2dsphere")])
    
    # Skills indexes
    skills_collection.create_index("user_id")
    skills_collection.create_index("category")
    skills_collection.create_index("tags")
    
    # Requests indexes
    exchange_requests_collection.create_index("requester_id")
    exchange_requests_collection.create_index("provider_id")
    exchange_requests_collection.create_index("status")
    
    # Messages indexes
    messages_collection.create_index("request_id")
    messages_collection.create_index("created_at")
    
    # Feedback indexes
    feedback_collection.create_index("user_id")
    feedback_collection.create_index("request_id", unique=True)
    
    print("Database initialized with indexes")


def get_db():
    """Get database instance"""
    return db
