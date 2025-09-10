# Authentication Dashboard

A full-stack authentication system with a modern dashboard interface built with FastAPI backend and React frontend.

## Tech Stack

### Backend
- **FastAPI** - Modern, fast web framework for building APIs
- **SQLite** - Lightweight database
- **SQLAlchemy** - SQL toolkit and ORM
- **JWT** - JSON Web Tokens for authentication
- **Bcrypt** - Password hashing

### Frontend
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Lucide React** - Icon library

## Features

- ✅ User registration and login
- ✅ JWT-based authentication
- ✅ Protected routes
- ✅ Responsive dashboard with sidebar navigation
- ✅ User profile management
- ✅ User management interface
- ✅ Modern, clean UI with Tailwind CSS
- ✅ TypeScript for type safety
- ✅ CORS enabled for frontend-backend communication

## Quick Start

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
```

3. Activate the virtual environment:
```bash
# On Windows
venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate
```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Run the backend server:
```bash
python main.py
```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /signup` - User registration
- `POST /login` - User login
- `GET /me` - Get current user info

### Users
- `GET /users` - Get all users (requires authentication)

## Usage

1. **Sign Up**: Visit `/signup` to create a new account
2. **Login**: Visit `/login` to sign in with your credentials
3. **Dashboard**: After login, you'll be redirected to the dashboard with:
   - Overview statistics
   - Recent activity
   - Quick actions
4. **Profile**: Manage your account settings and profile information
5. **Users**: View and manage all registered users

## Project Structure

```
├── backend/
│   ├── main.py              # FastAPI application
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── contexts/        # React contexts
│   │   ├── api/            # API client
│   │   └── App.tsx         # Main app component
│   └── package.json        # Node.js dependencies
└── README.md
```

## Development

### Backend Development
- The backend uses SQLite for simplicity
- Database file will be created automatically as `app.db`
- JWT tokens expire after 30 minutes
- CORS is configured for `http://localhost:5173`

### Frontend Development
- Built with Vite for fast development
- Hot reload enabled
- TypeScript strict mode
- Tailwind CSS for styling

## Security Notes

- Passwords are hashed using bcrypt
- JWT tokens are used for authentication
- CORS is properly configured
- Input validation on both frontend and backend

## License

MIT License
