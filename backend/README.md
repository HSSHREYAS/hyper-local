# Hyperlocal Skill Exchange Platform - Backend

A FastAPI-based backend for a trust-based skill bartering platform with real-time chat, location discovery, and dynamic reputation scoring.

## Features

- 🔐 **JWT Authentication** - Secure user registration and login
- 🎯 **Skill Management** - CRUD operations for skill listings
- 🤝 **Exchange Requests** - Complete barter workflow (pending/accepted/completed/cancelled)
- ⭐ **Trust Score System** - Algorithmic reputation scoring based on exchanges, feedback, and completion rate
- 💬 **Real-Time Chat** - WebSocket-based messaging for negotiations
- 📍 **Location Discovery** - MongoDB geospatial queries for finding nearby users
- 📊 **Feedback System** - User reviews and ratings
- 👨‍💼 **Admin Panel** - User moderation and reporting system

## Tech Stack

- **Framework**: FastAPI
- **Database**: MongoDB
- **Authentication**: JWT (python-jose)
- **Password Hashing**: bcrypt (passlib)
- **Real-Time**: WebSockets
- **Validation**: Pydantic

## Installation

### Prerequisites

- Python 3.8+
- MongoDB (local or MongoDB Atlas)

### Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Update MongoDB connection string and JWT secret

```bash
cp .env.example .env
```

Edit `.env`:
```
MONGODB_URL=mongodb://localhost:27017  # or your MongoDB Atlas URL
DATABASE_NAME=hyperlocal_exchange
JWT_SECRET=your-very-secure-secret-key-here
JWT_ALGORITHM=HS256
JWT_EXPIRATION_MINUTES=1440
```

## Running the Server

### Development Mode

```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The server will start on `http://localhost:8000`

### API Documentation

Once running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/me` - Update user profile

### Skills
- `POST /api/skills` - Create skill listing
- `GET /api/skills` - Get all skills (with filters)
- `GET /api/skills/search` - Search skills
- `GET /api/skills/my-skills` - Get current user's skills
- `GET /api/skills/{id}` - Get skill by ID
- `PUT /api/skills/{id}` - Update skill
- `DELETE /api/skills/{id}` - Delete skill

### Exchange Requests
- `POST /api/requests` - Create exchange request
- `GET /api/requests` - Get user's requests
- `PUT /api/requests/{id}/accept` - Accept request
- `PUT /api/requests/{id}/reject` - Reject request
- `PUT /api/requests/{id}/complete` - Mark as completed
- `PUT /api/requests/{id}/cancel` - Cancel request

### Trust Score
- `GET /api/trust/{user_id}` - Get user's trust score
- `POST /api/trust/recalculate` - Recalculate current user's score

### Feedback
- `POST /api/feedback` - Submit feedback
- `GET /api/feedback/{user_id}` - Get user's feedback
- `GET /api/feedback/my/received` - Get current user's feedback

### Chat
- `WS /api/chat/ws/{request_id}` - WebSocket endpoint
- `GET /api/chat/history/{request_id}` - Get chat history

### Location
- `GET /api/location/nearby` - Find nearby users
- `PUT /api/location/update-location` - Update user location

### Admin
- `POST /api/admin/reports` - Create report
- `GET /api/admin/reports` - Get all reports (admin only)
- `POST /api/admin/users/{id}/deactivate` - Deactivate user
- `DELETE /api/admin/skills/{id}` - Delete skill
- `GET /api/admin/stats` - Get platform statistics

## Database Schema

### Collections

- **users** - User profiles with trust scores
- **skills** - Skill listings
- **requests** - Exchange requests
- **messages** - Chat messages
- **feedback** - User reviews
- **reports** - User/content reports

### Indexes

The database automatically creates indexes on:
- User email (unique)
- User location (2dsphere for geospatial queries)
- Skill categories and tags
- Request status

## Trust Score Algorithm

The trust score (0-100) is calculated using:

```
Trust Score = (
  0.4 × Completion Rate +
  0.3 × Successful Exchanges (normalized) +
  0.2 × Average Feedback Score +
  0.1 × Response Time Score
) × 100
```

## WebSocket Chat

Connect to WebSocket endpoint with JWT token:
```javascript
ws://localhost:8000/api/chat/ws/{request_id}?token={jwt_token}
```

Send messages:
```json
{
  "content": "Hello!"
}
```

## Testing

Create test user:
```bash
curl -X POST "http://localhost:8000/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "location": {"type": "Point", "coordinates": [-74.006, 40.7128]},
    "skills_offered": ["Python", "Web Development"],
    "skills_requested": ["Design"]
  }'
```

## Project Structure

```
backend/
├── main.py                 # FastAPI app entry point
├── config.py               # Configuration management
├── database.py             # MongoDB connection
├── requirements.txt        # Python dependencies
├── auth/                   # Authentication module
│   ├── models.py
│   ├── routes.py
│   ├── jwt_handler.py
│   └── utils.py
├── skills/                 # Skills module
├── requests/               # Exchange requests module
├── trust/                  # Trust score module
├── feedback/               # Feedback module
├── chat/                   # Real-time chat module
├── location/               # Location-based discovery
└── admin/                  # Admin module
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| MONGODB_URL | MongoDB connection string | mongodb://localhost:27017 |
| DATABASE_NAME | Database name | hyperlocal_exchange |
| JWT_SECRET | Secret key for JWT signing | (required) |
| JWT_ALGORITHM | JWT algorithm | HS256 |
| JWT_EXPIRATION_MINUTES | Token expiration time | 1440 (24 hours) |

## Deployment

For production deployment:

1. Set secure JWT secret
2. Use MongoDB Atlas for production database
3. Enable HTTPS
4. Update CORS origins to your frontend domain
5. Use environment-specific configuration

## License

MIT License
