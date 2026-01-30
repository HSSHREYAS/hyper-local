# 🌟 Hyperlocal Skill Exchange Platform

A trust-based skill bartering platform that enables students and residents within limited geographic areas to exchange skills and services without monetary transactions. The platform features a crypto-wallet-inspired dark glassmorphic design, real-time chat, dynamic trust scoring, and location-based discovery.

![Platform Type](https://img.shields.io/badge/Platform-Web-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![Python](https://img.shields.io/badge/Python-3.8+-blue)
![React](https://img.shields.io/badge/React-18+-61DAFB)

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Design Philosophy](#design-philosophy)
- [Trust Score Algorithm](#trust-score-algorithm)
- [Screenshots](#screenshots)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### Core Functionality
- 🔐 **Secure Authentication** - JWT-based user registration and login
- 🎯 **Skill Management** - Create, edit, and manage skill listings
- 🤝 **Barter Workflow** - Complete exchange request system (pending/accepted/completed/cancelled)
- ⭐ **Dynamic Trust Scoring** - Algorithmic reputation system based on exchanges, feedback, and completion rate
- 💬 **Real-Time Chat** - WebSocket-based messaging for negotiations
- 📍 **Location Discovery** - MongoDB geospatial queries for finding nearby users
- 📊 **Feedback System** - User reviews and ratings after exchanges
- 👨‍💼 **Admin Panel** - User moderation and reporting system

### Design Highlights
- 🎨 **Crypto-Wallet Aesthetic** - Dark mode with glassmorphism and neon accents
- ✨ **Smooth Animations** - Framer Motion for enterprise-grade transitions
- 📱 **Responsive Design** - Mobile-first approach
- 🌙 **Trust as Currency** - Trust score displayed like wallet balance

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: MongoDB with geospatial indexing
- **Authentication**: JWT (python-jose)
- **Password Hashing**: bcrypt
- **Real-Time**: WebSockets
- **Validation**: Pydantic

### Frontend
- **Framework**: React 18+ with Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router v6
- **Animations**: Framer Motion
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Maps**: React Leaflet (for map features)

## 📁 Project Structure

```
Hyper Local/
├── backend/                    # FastAPI backend
│   ├── main.py                # App entry point
│   ├── config.py              # Configuration
│   ├── database.py            # MongoDB setup
│   ├── requirements.txt       # Python dependencies
│   ├── .env                   # Environment variables
│   ├── auth/                  # Authentication module
│   ├── skills/                # Skills management
│   ├── requests/              # Exchange requests
│   ├── trust/                 # Trust score calculation
│   ├── feedback/              # Reviews and ratings
│   ├── chat/                  # Real-time messaging
│   ├── location/              # Geospatial discovery
│   └── admin/                 # Admin panel
├── frontend/                   # React frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── core/         # Reusable UI components
│   │   │   ├── dashboard/    # Dashboard components
│   │   │   ├── map/          # Map components
│   │   │   └── chat/         # Chat components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API & WebSocket clients
│   │   ├── stores/           # Zustand state stores
│   │   └── App.jsx           # Main app component
│   ├── public/               # Static assets
│   ├── tailwind.config.js    # Tailwind configuration
│   └── package.json          # Dependencies
├── Design Doc.txt             # Design specifications
├── PRD.txt                    # Product requirements
└── Tech Stack.txt             # Technology decisions
```

## 📦 Prerequisites

- **Python** 3.8 or higher
- **Node.js** 16 or higher
- **MongoDB** (local installation or MongoDB Atlas account)
- **npm** or **yarn**

## 🚀 Installation

### 1. Clone or Navigate to Project

```bash
cd "e:\Hyper Local"
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
# Edit .env file with your MongoDB URL and JWT secret
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install
```

## ▶️ Running the Application

### Start MongoDB

If using local MongoDB:
```bash
mongod
```

Or use MongoDB Atlas (cloud-hosted).

### Start Backend

```bash
cd backend
python main.py
```

Backend runs on: `http://localhost:8000`

API Documentation: `http://localhost:8000/docs`

### Start Frontend

```bash
cd frontend
npm run dev
```

Frontend runs on: `http://localhost:5173`

## 📚 API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Key Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/skills` - Browse skills
- `POST /api/requests` - Create exchange request
- `WS /api/chat/ws/{request_id}` - WebSocket chat
- `GET /api/trust/{user_id}` - Get trust score

See [backend/README.md](backend/README.md) for complete API reference.

## 🎨 Design Philosophy

### Visual Identity

The platform adopts a **crypto-wallet-inspired aesthetic** to make trust feel like currency:

- **Dark Theme**: Deep slate backgrounds (#020617)
- **Glassmorphism**: Translucent cards with backdrop blur
- **Neon Accents**: 
  - Emerald green (#10B981) for trust/growth
  - Indigo (#6366F1) for actions
  - Rose (#F43F5E) for alerts
- **Typography**: Inter font family for modern, tech-savvy feel

### Trust Score as Hero Element

Instead of displaying financial balance, the dashboard prominently shows:
- **Trust Score** (0-100) - Like a wallet balance
- **Rank** - Community standing
- **Exchange Count** - Transaction history

## ⚖️ Trust Score Algorithm

The trust score (0-100) is dynamically calculated after each exchange:

```
Trust Score = (
  0.4 × Completion Rate +
  0.3 × Successful Exchanges (normalized to max 20) +
  0.2 × Average Feedback Score (5-star converted to 0-1) +
  0.1 × Response Time Score
) × 100
```

### Components

1. **Completion Rate** (40%) - Percentage of accepted requests completed
2. **Exchange Count** (30%) - Number of successful exchanges (capped at 20 for max score)
3. **Feedback Score** (20%) - Average rating from peer reviews
4. **Response Score** (10%) - Timeliness of responses

Trust scores automatically update when:
- An exchange is completed
- Feedback is submitted
- Manually recalculated via API

## 📸 Screenshots

*Note: Add screenshots here after running the application*

### Login Page
- Glassmorphic login form
- Gradient logo

### Dashboard
- Large trust score display
- Skill cards with neon accents
- Floating action bar

### Trust Breakdown
- Visual representation of trust components
- Rank and statistics

## 🔮 Future Enhancements

As outlined in the PRD:

- 🤖 **AI-Driven Fraud Detection** - Machine learning for suspicious behavior
- 🔍 **Recommendation Engine** - ML-based skill matching
- 📱 **Mobile Application** - Native iOS/Android apps
- 📊 **Community Analytics** - Platform-wide statistics dashboard
- 🌐 **Multi-Language Support** - Internationalization
- 🎓 **Skill Verification** - Badge system for verified skills
- 💰 **Optional Monetary Tips** - Small gratuities for exceptional service

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Design inspiration from crypto wallet UIs
- MongoDB for geospatial capabilities
- FastAPI for modern Python backend development
- React and Tailwind CSS for beautiful, responsive UI

## 📞 Support

For issues or questions:
- Check [backend/README.md](backend/README.md) for backend setup
- Check [frontend/README.md](frontend/README.md) for frontend setup
- Review API documentation at `/docs`

---

**Built with ❤️ for communities that believe in skill sharing over monetary transactions**
