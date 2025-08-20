from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import hashlib
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()
SECRET_KEY = os.environ.get('SECRET_KEY', 'embassy-secret-key-change-in-production')

# Models
class AdminLogin(BaseModel):
    username: str
    password: str

class AdminUser(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    password_hash: str
    role: str = "admin"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AppointmentCreate(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    service_type: str
    preferred_date: str
    preferred_time: str
    message: Optional[str] = None
    language: str = "en"

class Appointment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    full_name: str
    email: str
    phone: str
    service_type: str
    preferred_date: str
    preferred_time: str
    message: Optional[str] = None
    language: str = "en"
    status: str = "pending"  # pending, approved, rejected
    admin_notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AppointmentUpdate(BaseModel):
    status: str
    admin_notes: Optional[str] = None

class NewsCreate(BaseModel):
    title: str
    content: str
    language: str = "en"
    category: str = "general"

class News(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    language: str = "en"
    category: str = "general"
    published: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ContactForm(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str
    language: str = "en"

# Utility functions
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(password: str, hashed: str) -> bool:
    return hash_password(password) == hashed

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=24)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm="HS256")

async def get_current_admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=["HS256"])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return username
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def send_email_notification(to_email: str, subject: str, body: str):
    """Placeholder email function - configure with actual SMTP settings"""
    try:
        # This is a placeholder - replace with actual Gmail SMTP configuration
        print(f"Email notification (placeholder):")
        print(f"To: {to_email}")
        print(f"Subject: {subject}")
        print(f"Body: {body}")
        # In production, implement actual SMTP sending here
        return True
    except Exception as e:
        print(f"Email sending error: {e}")
        return False

async def send_sms_notification(phone: str, message: str):
    """Placeholder SMS function - configure with actual SMS service"""
    try:
        print(f"SMS notification (placeholder):")
        print(f"To: {phone}")
        print(f"Message: {message}")
        # In production, implement actual SMS sending here
        return True
    except Exception as e:
        print(f"SMS sending error: {e}")
        return False

# Initialize admin user
@app.on_event("startup")
async def create_admin():
    existing_admin = await db.admins.find_one({"username": "admin"})
    if not existing_admin:
        admin_user = AdminUser(
            username="admin",
            password_hash=hash_password("embassy2024"),
            role="admin"
        )
        await db.admins.insert_one(admin_user.dict())
        print("Default admin created - username: admin, password: embassy2024")

# Auth endpoints
@api_router.post("/auth/login")
async def login(credentials: AdminLogin):
    admin = await db.admins.find_one({"username": credentials.username})
    if not admin or not verify_password(credentials.password, admin["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": credentials.username})
    return {"access_token": access_token, "token_type": "bearer"}

# Public endpoints
@api_router.get("/")
async def root():
    return {"message": "Embassy of Democratic Republic of Congo in Italy API"}

@api_router.post("/appointments")
async def create_appointment(appointment: AppointmentCreate):
    appointment_dict = appointment.dict()
    appointment_obj = Appointment(**appointment_dict)
    
    await db.appointments.insert_one(appointment_obj.dict())
    
    # Send confirmation email (placeholder)
    await send_email_notification(
        appointment.email,
        "Appointment Request Received - Embassy of DRC",
        f"Dear {appointment.full_name},\n\nYour appointment request has been received and is pending approval.\n\nService: {appointment.service_type}\nPreferred Date: {appointment.preferred_date}\nPreferred Time: {appointment.preferred_time}\n\nYou will be notified once your appointment is approved.\n\nBest regards,\nEmbassy of Democratic Republic of Congo"
    )
    
    return {"message": "Appointment request submitted successfully", "appointment_id": appointment_obj.id}

@api_router.post("/contact")
async def submit_contact_form(contact: ContactForm):
    contact_dict = contact.dict()
    contact_dict["id"] = str(uuid.uuid4())
    contact_dict["created_at"] = datetime.now(timezone.utc)
    
    await db.contacts.insert_one(contact_dict)
    
    # Send confirmation email (placeholder)
    await send_email_notification(
        contact.email,
        "Contact Form Received - Embassy of DRC",
        f"Dear {contact.name},\n\nThank you for contacting the Embassy of Democratic Republic of Congo. We have received your message and will respond within 48 hours.\n\nBest regards,\nEmbassy of Democratic Republic of Congo"
    )
    
    return {"message": "Contact form submitted successfully"}

@api_router.get("/news", response_model=List[News])
async def get_news(language: str = "en", limit: int = 10):
    news_items = await db.news.find(
        {"language": language, "published": True}
    ).sort("created_at", -1).limit(limit).to_list(length=None)
    return [News(**news) for news in news_items]

@api_router.get("/services")
async def get_embassy_services():
    services = [
        {
            "id": "visa",
            "title": "Visa Services",
            "description": "Tourist, business, and transit visa applications",
            "requirements": ["Valid passport", "Completed application form", "Passport photos", "Supporting documents"],
            "processing_time": "5-10 business days"
        },
        {
            "id": "passport",
            "title": "Passport Services",
            "description": "New passport applications and renewals",
            "requirements": ["Birth certificate", "Identity documents", "Passport photos", "Application form"],
            "processing_time": "15-20 business days"
        },
        {
            "id": "consular",
            "title": "Consular Services",
            "description": "Document authentication and notary services",
            "requirements": ["Original documents", "Valid ID", "Service fee"],
            "processing_time": "1-3 business days"
        },
        {
            "id": "emergency",
            "title": "Emergency Services",
            "description": "Emergency assistance for Congolese citizens",
            "requirements": ["Valid identification", "Emergency documentation"],
            "processing_time": "Immediate"
        }
    ]
    return services

# Admin endpoints
@api_router.get("/admin/appointments", response_model=List[Appointment])
async def get_appointments(admin: str = Depends(get_current_admin)):
    appointments = await db.appointments.find().sort("created_at", -1).to_list(length=None)
    return [Appointment(**appointment) for appointment in appointments]

@api_router.put("/admin/appointments/{appointment_id}")
async def update_appointment(appointment_id: str, update: AppointmentUpdate, admin: str = Depends(get_current_admin)):
    appointment = await db.appointments.find_one({"id": appointment_id})
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    update_data = update.dict()
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    await db.appointments.update_one(
        {"id": appointment_id},
        {"$set": update_data}
    )
    
    # Send notification email and SMS
    if update.status == "approved":
        subject = "Appointment Approved - Embassy of DRC"
        message = f"Dear {appointment['full_name']},\n\nYour appointment has been approved!\n\nService: {appointment['service_type']}\nDate: {appointment['preferred_date']}\nTime: {appointment['preferred_time']}\n\nPlease arrive 15 minutes early with all required documents.\n\nBest regards,\nEmbassy of Democratic Republic of Congo"
    else:
        subject = "Appointment Update - Embassy of DRC"
        message = f"Dear {appointment['full_name']},\n\nYour appointment status has been updated to: {update.status}\n\nAdmin Notes: {update.admin_notes or 'None'}\n\nPlease contact us if you have any questions.\n\nBest regards,\nEmbassy of Democratic Republic of Congo"
    
    await send_email_notification(appointment["email"], subject, message)
    await send_sms_notification(appointment["phone"], f"Embassy DRC: Your appointment status: {update.status}")
    
    return {"message": "Appointment updated successfully"}

@api_router.post("/admin/news", response_model=News)
async def create_news(news: NewsCreate, admin: str = Depends(get_current_admin)):
    news_dict = news.dict()
    news_obj = News(**news_dict)
    await db.news.insert_one(news_obj.dict())
    return news_obj

class Contact(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    subject: str
    message: str
    language: str = "en"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

@api_router.get("/admin/contacts", response_model=List[Contact])
async def get_contacts(admin: str = Depends(get_current_admin)):
    contacts = await db.contacts.find().sort("created_at", -1).to_list(length=None)
    return [Contact(**contact) for contact in contacts]

@api_router.delete("/admin/news/{news_id}")
async def delete_news(news_id: str, admin: str = Depends(get_current_admin)):
    result = await db.news.delete_one({"id": news_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="News item not found")
    return {"message": "News item deleted successfully"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()