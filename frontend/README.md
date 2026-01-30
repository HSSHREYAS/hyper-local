# Hyperlocal Skill Exchange Platform - Frontend

A React-based frontend with crypto-wallet-inspired dark glassmorphic design for skill exchange platform.

## Features

- 🎨 **Crypto-Wallet Aesthetic** - Dark mode with glassmorphism and neon accents
- 🔐 **Authentication** - Login and registration with JWT
- 📊 **Trust Score Dashboard** - Animated hero section displaying trust score
- 🎯 **Skill Management** - Add, edit, and manage skill listings
- 💬 **Real-Time Chat** - WebSocket-based messaging (ready for implementation)
- 🗺️ **Map Integration** - Location-based discovery (ready for Leaflet integration)
- 📱 **Responsive Design** - Mobile-first approach

## Tech Stack

- **Framework**: React 18+ with Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router v6
- **Animations**: Framer Motion
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Maps**: React Leaflet (for map features)

## Installation

### Prerequisites

- Node.js 16+
- npm or yarn

### Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Configure API endpoint:
   - The API base URL is set to `http://localhost:8000` in `src/services/api.js`
   - Update if your backend runs on a different URL

## Running the App

### Development Mode

```bash
npm run dev
```

The app will start on `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
frontend/
├── public/                 # Static assets
├── src/
│   ├── components/         # React components
│   │   ├── core/          # Reusable UI components
│   │   │   ├── GlassCard.jsx
│   │   │   ├── NeonButton.jsx
│   │   │   ├── Avatar.jsx
│   │   │   ├── TrustGauge.jsx
│   │   │   └── Navbar.jsx
│   │   ├── dashboard/     # Dashboard components
│   │   │   ├── TrustHero.jsx
│   │   │   ├── SkillCard.jsx
│   │   │   └── ActionBar.jsx
│   │   ├── map/           # Map components (expandable)
│   │   └── chat/          # Chat components (expandable)
│   ├── pages/             # Page components
│   │   ├── Auth/
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   └── Home.jsx
│   ├── services/          # API and WebSocket services
│   │   ├── api.js
│   │   └── websocket.js
│   ├── stores/            # Zustand state stores
│   │   ├── authStore.js
│   │   └── requestStore.js
│   ├── App.jsx            # Main app component
│   ├── main.jsx           # React DOM entry
│   └── index.css          # Global styles
├── index.html             # HTML entry point
├── tailwind.config.js     # Tailwind configuration
├── postcss.config.js      # PostCSS configuration
├── vite.config.js         # Vite configuration
└── package.json           # Dependencies
```

## Design System

### Colors

Based on crypto-wallet aesthetic:

- **Canvas** (`#020617`) - Deep blue/black background
- **Glass** (`#1E293B`) - Translucent card background
- **Primary** (`#10B981`) - Emerald green for trust/success
- **Secondary** (`#6366F1`) - Indigo for actions
- **Accent** (`#F43F5E`) - Rose for alerts/urgent

### Typography

- **Font**: Inter (Google Fonts)
- **Trust Score**: ExtraBold, 48px+
- **Headings**: Bold, tight tracking
- **Body**: Medium, high legibility

### Components

#### Core Components

- **GlassCard** - Translucent container with backdrop blur
- **NeonButton** - Glowing action buttons with variants
- **Avatar** - Profile image with trust ring border
- **TrustGauge** - Animated circular progress indicator
- **Navbar** - Top navigation with user menu

#### Dashboard Components

- **TrustHero** - Hero section with large trust score display
- **SkillCard** - Skill listing card with actions
- **ActionBar** - Floating bottom navigation

## Key Features

### Authentication

- JWT-based authentication
- Persistent login with localStorage
- Auto-redirect on token expiration
- Protected routes

### Trust Score Display

The trust score is the hero element, displayed prominently:
- Animated entrance with Framer Motion
- Real-time updates
- Breakdown showing:
  - Rank
  - Total exchanges
  - Completion rate
  - Feedback score

### Skill Management

- Add skills with tags
- Edit/delete own skills
- Visual status indicators
- Category-based icons

### State Management

Using Zustand for lightweight state:
- `authStore` - User authentication state
- `requestStore` - Exchange requests state

### API Integration

Axios instance with:
- Base URL configuration
- JWT token interceptor
- Automatic token refresh handling
- Error handling

## Usage

### Register

1. Navigate to `/register`
2. Fill in name, email, password
3. Add skills you can offer
4. Submit to create account

### Login

1. Navigate to `/login`
2. Enter email and password
3. Auto-redirect to dashboard

### Dashboard

- View trust score and rank
- See your skill listings
- Access trust score breakdown
- Use action bar for quick navigation

## Customization

### Changing Colors

Edit `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      primary: '#your-color',
      // ...
    }
  }
}
```

### Adding New Pages

1. Create page component in `src/pages/`
2. Add route in `App.jsx`
3. Add navigation in `ActionBar` or `Navbar`

## Planned Features

- 🗺️ **Map View** - Leaflet integration for nearby users
- 💬 **Chat Interface** - Real-time messaging UI
- 🔍 **Skill Discovery** - Browse and search all skills
- 📋 **Request Management** - View and manage exchange requests
- 👤 **Profile Page** - Edit profile and view feedback
- 📊 **Analytics** - Personal exchange statistics

## Performance

- Code splitting with React.lazy
- Optimized bundle size
- Smooth 60fps animations
- Efficient re-renders with Zustand

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Environment Variables

Create `.env` file for custom configuration:
```
VITE_API_URL=http://localhost:8000
```

Access in code:
```javascript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
```

## Troubleshooting

### Module not found errors

```bash
rm -rf node_modules package-lock.json
npm install
```

### Tailwind styles not applying

Ensure `index.css` is imported in `main.jsx` and contains Tailwind directives.

### API connection issues

- Check backend is running on port 8000
- Verify CORS is enabled in backend
- Check JWT token in localStorage

## Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## License

MIT License
