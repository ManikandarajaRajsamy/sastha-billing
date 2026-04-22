from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import List, Optional
from jose import jwt
from datetime import datetime, timedelta
import os
from sqlalchemy import Column, Integer, String, Float, Boolean, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
import databases

# Configuration
SECRET_KEY = "your-secret-key-here"  # In production, use environment variable
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Database configuration
DATABASE_URL = "sqlite:///./billing.db"
database = databases.Database(DATABASE_URL)
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

app = FastAPI(
    title="Sri Sastha Paruthipaal Billing API",
    version="1.0.0",
    description="Mobile web billing system for beverage shop"
)

# CORS middleware for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
import hashlib
import secrets

def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    hashed = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 100000)
    return f"{salt}:{hashed.hex()}"

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        salt, hash_value = hashed_password.split(':')
        hashed = hashlib.pbkdf2_hmac('sha256', plain_password.encode(), salt.encode(), 100000)
        return secrets.compare_digest(hash_value, hashed.hex())
    except:
        return False

security = HTTPBearer()
class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class Product(BaseModel):
    id: int
    name: str
    price: float
    is_active: bool = True

class ProductCreate(BaseModel):
    name: str
    price: float

# Database models
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String)  # e.g., "admin" or "staff"

class DBProduct(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    price = Column(Float)
    is_active = Column(Boolean, default=True)

# Create tables on startup
Base.metadata.create_all(bind=engine)

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Helper functions (updated for DB)
def get_user(db: Session, username: str):
    return db.query(User).filter(User.username == username).first()

def authenticate_user(db: Session, username: str, password: str):
    user = get_user(db, username)
    if not user or not verify_password(password, user.hashed_password):
        return False
    return user

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = TokenData(username=username)
    except jwt.PyJWTError:
        raise credentials_exception
    user = get_user(db, username=token_data.username)
    if user is None:
        raise credentials_exception
    return {"username": user.username, "role": user.role}

# Startup/shutdown events
@app.on_event("startup")
async def startup():
    await database.connect()
    # Seed initial data (remove after first run)
    db = SessionLocal()
    if not db.query(User).first():
        admin = User(username="admin", hashed_password=hash_password("admin123"), role="admin")
        staff = User(username="staff", hashed_password=hash_password("staff123"), role="staff")
        db.add(admin)
        db.add(staff)
    if not db.query(DBProduct).first():
        products = [
            DBProduct(name="Rose Milk", price=25.0),
            DBProduct(name="Badam Milk", price=30.0),
            DBProduct(name="Water Bottle", price=20.0),
            DBProduct(name="Paruthipaal", price=15.0),
            DBProduct(name="Sugar Cane Juice", price=35.0)
        ]
        db.add_all(products)
    db.commit()
    db.close()

@app.on_event("shutdown")
async def shutdown():
    await database.disconnect()

# Routes
@app.get("/")
async def root():
    return {"message": "Sri Sastha Paruthipaal Billing API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/auth/login", response_model=Token)
async def login(user_credentials: UserLogin, db: Session = Depends(get_db)):
    user = authenticate_user(db, user_credentials.username, user_credentials.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/auth/me")
async def read_users_me(current_user: dict = Depends(get_current_user)):
    return {"username": current_user["username"], "role": current_user["role"]}

@app.get("/products", response_model=List[Product])
async def get_products(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    # In production, check role permissions
    products = db.query(DBProduct).all()
    return [{"id": p.id, "name": p.name, "price": p.price, "is_active": p.is_active} for p in products]

@app.post("/products", response_model=Product)
async def create_product(product: ProductCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    new_product = DBProduct(name=product.name, price=product.price)
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return {"id": new_product.id, "name": new_product.name, "price": new_product.price, "is_active": new_product.is_active}

@app.get("/dashboard/summary")
async def get_dashboard_summary(current_user: dict = Depends(get_current_user)):
    # Mock dashboard data
    return {
        "total_sales_today": 1250.50,
        "bills_count": 45,
        "top_products": [
            {"name": "Rose Milk", "quantity": 25},
            {"name": "Badam Milk", "quantity": 18},
            {"name": "Sugar Cane Juice", "quantity": 12}
        ],
        "average_bill": 27.79
    }