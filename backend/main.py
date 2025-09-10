from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
import sqlite3
import os
from typing import Optional

# Database setup
DATABASE_URL = "app.db"

# Security
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-here")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Pydantic models
class UserCreate(BaseModel):
    email: str
    username: str
    password: str
    role: Optional[str] = 'citizen'

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    role: str
    created_at: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# FastAPI app
app = FastAPI(title="Authentication API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database functions
def init_db():
    conn = sqlite3.connect(DATABASE_URL)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            username TEXT UNIQUE NOT NULL,
            hashed_password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'citizen',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    # Ensure role column exists if DB was created earlier
    cursor.execute("PRAGMA table_info(users)")
    cols = [row[1] for row in cursor.fetchall()]
    if 'role' not in cols:
        try:
            cursor.execute("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'citizen'")
        except Exception:
            pass
    conn.commit()
    # Additional feature tables
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS announcements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            body TEXT,
            priority TEXT,
            audience TEXT DEFAULT 'all', -- all|citizen|doctor|admin
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS hospitals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT,
            lat REAL,
            lng REAL,
            address TEXT
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS awareness (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            summary TEXT,
            image_url TEXT,
            video_url TEXT,
            language TEXT DEFAULT 'en'
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS health_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_email TEXT NOT NULL,
            condition TEXT,
            last_visit TEXT,
            notes TEXT
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reporter_email TEXT,
            type TEXT,
            description TEXT,
            image_url TEXT,
            status TEXT DEFAULT 'open',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS rewards (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_email TEXT,
            points INTEGER DEFAULT 0,
            reason TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    # Seed if empty
    cursor.execute("SELECT COUNT(*) FROM announcements")
    if cursor.fetchone()[0] == 0:
        cursor.executemany(
            "INSERT INTO announcements (title, body, priority, audience) VALUES (?, ?, ?, ?)",
            [
                ("Boil-water advisory", "Boil water for 10 minutes before use.", "high", "all"),
                ("Free ORS at PHC", "Collect between 9am-5pm.", "medium", "citizen"),
                ("Contamination alert - Ward 4", "Avoid Handpump #12 until further notice.", "high", "doctor"),
                ("Immunization drive", "Anganwadi center on Sunday.", "low", "all"),
            ]
        )
    cursor.execute("SELECT COUNT(*) FROM hospitals")
    if cursor.fetchone()[0] == 0:
        cursor.executemany(
            "INSERT INTO hospitals (name, phone, lat, lng, address) VALUES (?, ?, ?, ?, ?)",
            [
                ("PHC Center", "+91-1800-111", 19.12, 72.85, "Main Rd, Village"),
                ("District Hospital", "+91-1800-222", 19.15, 72.88, "District HQ"),
                ("Water Testing Lab", "+91-1800-333", 19.10, 72.82, "Block Office"),
            ]
        )
    cursor.execute("SELECT COUNT(*) FROM awareness")
    if cursor.fetchone()[0] == 0:
        cursor.executemany(
            "INSERT INTO awareness (title, summary, image_url, video_url, language) VALUES (?, ?, ?, ?, ?)",
            [
                ("How to prepare ORS", "Mix ORS sachet in clean water.", "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800", "https://www.youtube.com/watch?v=dummy1", "en"),
                ("Boil water correctly", "Bring water to rolling boil for 10 minutes.", "https://images.unsplash.com/photo-1528825871115-3581a5387919?w=800", "https://www.youtube.com/watch?v=dummy2", "en"),
                ("हाथ धोना", "खाने से पहले और शौच के बाद साबुन से हाथ धोएँ।", "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800", "https://www.youtube.com/watch?v=dummy3", "hi"),
            ]
        )
    conn.commit()
    conn.close()

def get_db_connection():
    return sqlite3.connect(DATABASE_URL)

# Password utilities
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

# JWT utilities
def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = TokenData(email=email)
    except JWTError:
        raise credentials_exception
    return token_data

def get_current_user(token_data: TokenData = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email = ?", (token_data.email,))
    user = cursor.fetchone()
    conn.close()
    
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    
    return {
        "id": user[0],
        "email": user[1],
        "username": user[2],
        "role": user[4] if len(user) > 4 else 'citizen',
        "created_at": user[5] if len(user) > 5 else ''
    }

# Initialize database
init_db()

# Routes
@app.get("/")
async def root():
    return {"message": "Authentication API is running"}

@app.post("/signup", response_model=UserResponse)
async def signup(user: UserCreate):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Check if user already exists
    cursor.execute("SELECT * FROM users WHERE email = ? OR username = ?", (user.email, user.username))
    existing_user = cursor.fetchone()
    
    if existing_user:
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email or username already registered"
        )
    
    # Create new user
    hashed_password = get_password_hash(user.password)
    cursor.execute(
        "INSERT INTO users (email, username, hashed_password, role) VALUES (?, ?, ?, ?)",
        (user.email, user.username, hashed_password, user.role or 'citizen')
    )
    conn.commit()
    
    # Get the created user
    cursor.execute("SELECT * FROM users WHERE email = ?", (user.email,))
    created_user = cursor.fetchone()
    conn.close()
    
    return {
        "id": created_user[0],
        "email": created_user[1],
        "username": created_user[2],
        "role": created_user[4],
        "created_at": created_user[5]
    }

@app.post("/login", response_model=Token)
async def login(user: UserLogin):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Authenticate user
    cursor.execute("SELECT * FROM users WHERE email = ?", (user.email,))
    db_user = cursor.fetchone()
    conn.close()
    
    if not db_user or not verify_password(user.password, db_user[3]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": db_user[1]}, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/me", response_model=UserResponse)
async def read_users_me(current_user: dict = Depends(get_current_user)):
    return current_user

@app.get("/users", response_model=list[UserResponse])
async def read_users(skip: int = 0, limit: int = 100, current_user: dict = Depends(get_current_user)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users LIMIT ? OFFSET ?", (limit, skip))
    users = cursor.fetchall()
    conn.close()
    
    return [
        {
            "id": user[0],
            "email": user[1],
            "username": user[2],
            "role": user[4],
            "created_at": user[5]
        }
        for user in users
    ]

# Aadhaar/DigiLocker dummy login: accepts identifier, returns token for a demo user
class AadhaarLogin(BaseModel):
    identifier: str
    role: Optional[str] = 'citizen'

@app.post("/login/aadhaar", response_model=Token)
async def aadhaar_login(payload: AadhaarLogin):
    # Create or get a demo user based on identifier
    conn = get_db_connection()
    cursor = conn.cursor()
    email = f"{payload.identifier}@example.local"
    username = f"user_{payload.identifier[:6]}"
    cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
    row = cursor.fetchone()
    if not row:
        hashed = get_password_hash("demo1234")
        cursor.execute(
            "INSERT INTO users (email, username, hashed_password, role) VALUES (?, ?, ?, ?)",
            (email, username, hashed, payload.role or 'citizen')
        )
        conn.commit()
    conn.close()
    access_token = create_access_token(data={"sub": email}, expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    return {"access_token": access_token, "token_type": "bearer"}

# Minimal feature endpoints returning mock data
@app.get("/weather")
async def get_weather():
    return {
        "location": "Your Village",
        "temp_c": 31,
        "condition": "Sunny",
        "alerts": ["Heat advisory"],
    }

@app.get("/announcements")
async def get_announcements(current_user: dict = Depends(get_current_user)):
    conn = get_db_connection()
    cursor = conn.cursor()
    audience = ('all', current_user['role'])
    cursor.execute("SELECT id, title, priority FROM announcements WHERE audience IN (?, ?) ORDER BY created_at DESC", audience)
    rows = cursor.fetchall()
    conn.close()
    return [{"id": r[0], "title": r[1], "priority": r[2]} for r in rows]

@app.get("/hospitals")
async def get_hospitals():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, phone, lat, lng, address FROM hospitals")
    rows = cursor.fetchall()
    conn.close()
    return [{"id": r[0], "name": r[1], "phone": r[2], "lat": r[3], "lng": r[4], "address": r[5]} for r in rows]

@app.get("/rewards")
async def get_rewards(current_user: dict = Depends(get_current_user)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT COALESCE(SUM(points),0) FROM rewards WHERE user_email = ?", (current_user['email'],))
    total = cursor.fetchone()[0]
    cursor.execute("SELECT reason, points, created_at FROM rewards WHERE user_email = ? ORDER BY created_at DESC LIMIT 20", (current_user['email'],))
    hist = cursor.fetchall()
    conn.close()
    return {"points": total, "history": [{"reason": h[0], "points": h[1], "created_at": h[2]} for h in hist]}

@app.post("/reports")
async def post_report(payload: dict, current_user: dict = Depends(get_current_user)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO reports (reporter_email, type, description, image_url) VALUES (?, ?, ?, ?)", (
        current_user['email'], payload.get('type'), payload.get('description'), payload.get('image_url')
    ))
    conn.commit()
    report_id = cursor.lastrowid
    conn.close()
    return {"status": "received", "id": report_id}

@app.post("/water_safety_index")
async def water_safety_index(payload: dict):
    return {"source_id": payload.get("source_id", "unknown"), "index": 78, "label": "Moderate"}

@app.get("/analytics")
async def analytics():
    return {
        "riskHeatmap": [
            {"lat": 19.12, "lng": 72.85, "risk": 0.8},
            {"lat": 19.10, "lng": 72.82, "risk": 0.4}
        ],
        "predictedOutbreaks": [
            {"village": "Ward 4", "risk": 0.72},
            {"village": "Ward 2", "risk": 0.51}
        ]
    }

@app.get("/awareness")
async def awareness():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, title, summary, image_url, video_url, language FROM awareness")
    rows = cursor.fetchall()
    conn.close()
    return [{"id": r[0], "title": r[1], "summary": r[2], "image_url": r[3], "video_url": r[4], "language": r[5]} for r in rows]

@app.get("/health_records")
async def health_records(current_user: dict = Depends(get_current_user)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, condition, last_visit, notes FROM health_records WHERE user_email = ?", (current_user['email'],))
    rows = cursor.fetchall()
    conn.close()
    return [{"id": r[0], "condition": r[1], "last_visit": r[2], "notes": r[3]} for r in rows]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)