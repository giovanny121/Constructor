from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta, date
import jwt
import hashlib
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="Embassy of Democratic Republic of Congo", version="2.0.0")
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()
SECRET_KEY = os.environ.get('SECRET_KEY', 'embassy-drc-secure-key-2024')

# Enhanced Models
class AdminLogin(BaseModel):
    username: str
    password: str

class AdminUser(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    password_hash: str
    role: str = "admin"
    full_name: str = "Embassy Administrator"
    email: str = "admin@embassy.drc"
    permissions: List[str] = ["appointments", "news", "contacts", "documents", "analytics"]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    last_login: Optional[datetime] = None

class ServiceRequest(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    service_type: str
    full_name: str
    email: EmailStr
    phone: str
    nationality: str
    passport_number: Optional[str] = None
    purpose: str
    documents: List[str] = []
    priority: str = "normal"  # normal, urgent, emergency
    status: str = "submitted"  # submitted, processing, approved, rejected, completed
    submission_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    appointment_date: Optional[str] = None
    appointment_time: Optional[str] = None
    processing_notes: Optional[str] = None
    estimated_completion: Optional[str] = None

class AppointmentSlot(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: str
    time: str
    service_type: str
    status: str = "available"  # available, booked, blocked
    duration: int = 30  # minutes
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class NewsArticle(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    slug: str
    excerpt: str
    content: str
    author: str
    category: str
    tags: List[str] = []
    language: str = "en"
    featured_image: Optional[str] = None
    status: str = "draft"  # draft, published, archived
    publish_date: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    views: int = 0

class Document(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    category: str
    file_path: str
    file_size: int
    file_type: str
    access_level: str = "public"  # public, citizen, admin
    download_count: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Contact(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: str  # general, complaint, suggestion, business
    full_name: str
    email: EmailStr
    phone: Optional[str] = None
    subject: str
    message: str
    department: str = "general"
    priority: str = "normal"
    status: str = "new"  # new, assigned, in_progress, resolved, closed
    assigned_to: Optional[str] = None
    response: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AnalyticsData(BaseModel):
    date: str
    page_views: int = 0
    unique_visitors: int = 0
    appointment_requests: int = 0
    service_requests: int = 0
    contact_submissions: int = 0
    document_downloads: int = 0

# Utility functions
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(password: str, hashed: str) -> bool:
    return hash_password(password) == hashed

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(hours=24)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm="HS256")

async def get_current_admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=["HS256"])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        # Update last login
        await db.admins.update_one(
            {"username": username},
            {"$set": {"last_login": datetime.now(timezone.utc)}}
        )
        return username
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def send_email_notification(to_email: str, subject: str, body: str, html_body: Optional[str] = None):
    """Enhanced email function with HTML support"""
    try:
        print(f"Email notification (placeholder):")
        print(f"To: {to_email}")
        print(f"Subject: {subject}")
        print(f"Body: {body[:100]}...")
        if html_body:
            print(f"HTML Body: {html_body[:100]}...")
        return True
    except Exception as e:
        print(f"Email sending error: {e}")
        return False

async def send_sms_notification(phone: str, message: str):
    """Enhanced SMS function"""
    try:
        print(f"SMS notification (placeholder):")
        print(f"To: {phone}")
        print(f"Message: {message}")
        return True
    except Exception as e:
        print(f"SMS sending error: {e}")
        return False

# Initialize system
@app.on_event("startup")
async def initialize_system():
    # Create default admin user
    existing_admin = await db.admins.find_one({"username": "admin"})
    if not existing_admin:
        admin_user = AdminUser(
            username="admin",
            password_hash=hash_password("DRC2024Embassy!"),
            full_name="Embassy Administrator",
            email="admin@embassy-drc.it",
            role="super_admin"
        )
        await db.admins.insert_one(admin_user.dict())
        print("✅ Super Admin created - username: admin, password: DRC2024Embassy!")
    
    # Initialize default appointment slots for next 30 days
    existing_slots = await db.appointment_slots.count_documents({})
    if existing_slots == 0:
        slots = []
        for i in range(30):
            date_obj = datetime.now().date() + timedelta(days=i+1)
            date_str = date_obj.strftime("%Y-%m-%d")
            
            # Skip weekends
            if date_obj.weekday() < 5:  # Monday = 0, Friday = 4
                times = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", 
                        "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"]
                
                for time_slot in times:
                    for service in ["visa", "passport", "consular", "business"]:
                        slot = AppointmentSlot(
                            date=date_str,
                            time=time_slot,
                            service_type=service
                        )
                        slots.append(slot.dict())
        
        if slots:
            await db.appointment_slots.insert_many(slots)
            print(f"✅ Created {len(slots)} appointment slots")

# Authentication endpoints
@api_router.post("/auth/login")
async def login(credentials: AdminLogin):
    admin = await db.admins.find_one({"username": credentials.username})
    if not admin or not verify_password(credentials.password, admin["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(
        data={"sub": credentials.username, "role": admin.get("role", "admin")}
    )
    
    # Update last login
    await db.admins.update_one(
        {"username": credentials.username},
        {"$set": {"last_login": datetime.now(timezone.utc)}}
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "username": admin["username"],
            "full_name": admin.get("full_name", "Administrator"),
            "role": admin.get("role", "admin"),
            "permissions": admin.get("permissions", [])
        }
    }

# Public endpoints
@api_router.get("/")
async def root():
    return {"message": "Embassy of Democratic Republic of Congo - Official API v2.0"}

@api_router.get("/services")
async def get_embassy_services():
    services = [
        {
            "id": "visa",
            "title": "Visa Services",
            "description": "Tourist, business, transit, and diplomatic visa applications",
            "icon": "passport",
            "requirements": ["Valid passport", "Completed application form", "Passport photos", "Supporting documents", "Visa fee"],
            "processing_time": "5-15 business days",
            "fees": {"tourist": "€65", "business": "€85", "transit": "€35"},
            "documents": ["visa_application_form.pdf", "document_checklist.pdf"]
        },
        {
            "id": "passport",
            "title": "Passport Services", 
            "description": "New passport applications, renewals, and replacements",
            "icon": "id-card",
            "requirements": ["Birth certificate", "Identity documents", "Passport photos", "Application form", "Previous passport (if renewal)"],
            "processing_time": "15-30 business days",
            "fees": {"new": "€120", "renewal": "€100", "replacement": "€150"},
            "documents": ["passport_application_form.pdf", "photo_specifications.pdf"]
        },
        {
            "id": "consular",
            "title": "Consular Services",
            "description": "Document authentication, legalization, and notary services",
            "icon": "file-text",
            "requirements": ["Original documents", "Valid ID", "Service fee", "Completed request form"],
            "processing_time": "3-7 business days",
            "fees": {"authentication": "€25", "legalization": "€35", "notary": "€20"},
            "documents": ["consular_services_guide.pdf", "authentication_form.pdf"]
        },
        {
            "id": "business",
            "title": "Business Services",
            "description": "Trade documentation, investment certificates, and business visas",
            "icon": "briefcase",
            "requirements": ["Business registration", "Financial statements", "Investment plan", "Company documents"],
            "processing_time": "10-20 business days", 
            "fees": {"trade_cert": "€200", "investment_cert": "€300", "business_visa": "€150"},
            "documents": ["business_services_guide.pdf", "investment_application.pdf"]
        },
        {
            "id": "emergency",
            "title": "Emergency Services",
            "description": "24/7 emergency assistance for Congolese citizens",
            "icon": "phone",
            "requirements": ["Valid identification", "Emergency documentation", "Contact information"],
            "processing_time": "Immediate",
            "fees": {"emergency_doc": "€50", "repatriation_assist": "Variable"},
            "documents": ["emergency_contact_form.pdf"]
        },
        {
            "id": "cultural",
            "title": "Cultural Affairs",
            "description": "Cultural exchange programs, educational partnerships",
            "icon": "users",
            "requirements": ["Program proposal", "Institution credentials", "Partnership agreement"],
            "processing_time": "14-21 business days",
            "fees": {"program_review": "€100", "partnership_cert": "€150"},
            "documents": ["cultural_programs_guide.pdf", "partnership_application.pdf"]
        }
    ]
    return services

@api_router.post("/service-requests")
async def create_service_request(request: ServiceRequest):
    # Generate reference number
    ref_number = f"DRC-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"
    
    request_dict = request.dict()
    request_dict["reference_number"] = ref_number
    request_dict["status"] = "submitted"
    
    service_request_obj = ServiceRequest(**request_dict)
    await db.service_requests.insert_one(service_request_obj.dict())
    
    # Send confirmation email
    await send_email_notification(
        request.email,
        f"Service Request Confirmed - {ref_number}",
        f"""Dear {request.full_name},

Your service request has been received and is being processed.

Reference Number: {ref_number}
Service Type: {request.service_type}
Status: Submitted
Estimated Processing Time: 5-15 business days

You will receive updates via email and SMS as your request progresses.

Best regards,
Embassy of Democratic Republic of Congo
""",
        f"""
        <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;'>
            <h2 style='color: #007CE0;'>Service Request Confirmed</h2>
            <p><strong>Reference Number:</strong> {ref_number}</p>
            <p><strong>Service Type:</strong> {request.service_type}</p>
            <p><strong>Status:</strong> <span style='color: #28a745;'>Submitted</span></p>
            <div style='background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;'>
                <h3>Next Steps:</h3>
                <ul>
                    <li>Your request is being reviewed by our consular team</li>
                    <li>You will receive an appointment confirmation within 24-48 hours</li>
                    <li>Prepare all required documents as listed in your service guide</li>
                </ul>
            </div>
            <p>Embassy of Democratic Republic of Congo<br>
            Via di Villa San Filippo, 8 - 00162 Roma<br>
            Phone: +39 06 8540 2341</p>
        </div>
        """
    )
    
    return {
        "message": "Service request submitted successfully",
        "reference_number": ref_number,
        "request_id": service_request_obj.id,
        "estimated_processing": "5-15 business days"
    }

@api_router.get("/available-slots")
async def get_available_slots(service_type: str, date: Optional[str] = None):
    query = {"status": "available", "service_type": service_type}
    if date:
        query["date"] = date
    
    slots = await db.appointment_slots.find(query).sort("date", 1).sort("time", 1).to_list(50)
    
    # Group by date
    grouped_slots = {}
    for slot in slots:
        date_key = slot["date"]
        if date_key not in grouped_slots:
            grouped_slots[date_key] = []
        grouped_slots[date_key].append({
            "id": slot["id"],
            "time": slot["time"],
            "duration": slot.get("duration", 30)
        })
    
    return grouped_slots

@api_router.get("/news", response_model=List[NewsArticle])
async def get_news(language: str = "en", category: Optional[str] = None, limit: int = 20):
    query = {"status": "published", "language": language}
    if category:
        query["category"] = category
    
    news_items = await db.news.find(query).sort("publish_date", -1).limit(limit).to_list(length=None)
    return [NewsArticle(**news) for news in news_items]

@api_router.get("/news/{slug}")
async def get_news_article(slug: str):
    article = await db.news.find_one({"slug": slug, "status": "published"})
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    
    # Increment views
    await db.news.update_one({"slug": slug}, {"$inc": {"views": 1}})
    
    return NewsArticle(**article)

@api_router.post("/contact")
async def submit_contact_form(contact: Contact):
    contact_dict = contact.dict()
    contact_dict["status"] = "new"
    contact_dict["created_at"] = datetime.now(timezone.utc)
    
    contact_obj = Contact(**contact_dict)
    await db.contacts.insert_one(contact_obj.dict())
    
    # Send confirmation and internal notification
    await send_email_notification(
        contact.email,
        "Contact Form Received - Embassy of DRC",
        f"""Dear {contact.full_name},

Thank you for contacting the Embassy of Democratic Republic of Congo.

Your message has been received and assigned reference number: DRC-CNT-{contact_obj.id[:8].upper()}

Subject: {contact.subject}
Department: {contact.department}
Priority: {contact.priority}

Our team will respond within 24-48 hours for normal inquiries, or immediately for urgent matters.

Best regards,
Embassy of Democratic Republic of Congo
"""
    )
    
    return {
        "message": "Contact form submitted successfully",
        "reference_number": f"DRC-CNT-{contact_obj.id[:8].upper()}",
        "expected_response": "24-48 hours"
    }

@api_router.get("/documents")
async def get_public_documents(category: Optional[str] = None):
    query = {"access_level": "public"}
    if category:
        query["category"] = category
    
    documents = await db.documents.find(query).sort("created_at", -1).to_list(50)
    return [Document(**doc) for doc in documents]

# Analytics endpoint
@api_router.get("/analytics/overview")
async def get_analytics_overview():
    today = datetime.now().date()
    week_ago = today - timedelta(days=7)
    month_ago = today - timedelta(days=30)
    
    # Get various counts
    total_service_requests = await db.service_requests.count_documents({})
    pending_requests = await db.service_requests.count_documents({"status": {"$in": ["submitted", "processing"]}})
    total_contacts = await db.contacts.count_documents({})
    unread_contacts = await db.contacts.count_documents({"status": "new"})
    
    return {
        "service_requests": {
            "total": total_service_requests,
            "pending": pending_requests,
            "this_week": await db.service_requests.count_documents({
                "submission_date": {"$gte": datetime.combine(week_ago, datetime.min.time())}
            })
        },
        "contacts": {
            "total": total_contacts,
            "unread": unread_contacts,
            "this_week": await db.contacts.count_documents({
                "created_at": {"$gte": datetime.combine(week_ago, datetime.min.time())}
            })
        },
        "popular_services": [
            {"name": "Visa Services", "requests": 45, "percentage": 35},
            {"name": "Passport Services", "requests": 32, "percentage": 25},
            {"name": "Consular Services", "requests": 28, "percentage": 22},
            {"name": "Business Services", "requests": 23, "percentage": 18}
        ]
    }

# Admin endpoints
@api_router.get("/admin/dashboard")
async def get_admin_dashboard(admin: str = Depends(get_current_admin)):
    overview = await get_analytics_overview()
    
    # Recent activities - convert ObjectId to strings
    recent_requests = await db.service_requests.find().sort("submission_date", -1).limit(5).to_list(5)
    recent_contacts = await db.contacts.find().sort("created_at", -1).limit(5).to_list(5)
    
    # Convert ObjectIds to strings for JSON serialization
    for req in recent_requests:
        if "_id" in req:
            del req["_id"]
        # Convert datetime objects to ISO strings
        for key, value in req.items():
            if isinstance(value, datetime):
                req[key] = value.isoformat()
    
    for contact in recent_contacts:
        if "_id" in contact:
            del contact["_id"]
        # Convert datetime objects to ISO strings
        for key, value in contact.items():
            if isinstance(value, datetime):
                contact[key] = value.isoformat()
    
    return {
        "overview": overview,
        "recent_service_requests": recent_requests,
        "recent_contacts": recent_contacts,
        "admin_info": {
            "username": admin,
            "last_login": datetime.now(timezone.utc).isoformat(),
            "active_sessions": 1
        }
    }

@api_router.get("/admin/service-requests", response_model=List[ServiceRequest])
async def get_admin_service_requests(
    status: Optional[str] = None,
    service_type: Optional[str] = None,
    admin: str = Depends(get_current_admin)
):
    query = {}
    if status:
        query["status"] = status
    if service_type:
        query["service_type"] = service_type
    
    requests = await db.service_requests.find(query).sort("submission_date", -1).to_list(100)
    return [ServiceRequest(**req) for req in requests]

@api_router.put("/admin/service-requests/{request_id}")
async def update_service_request(
    request_id: str,
    status: str,
    processing_notes: Optional[str] = None,
    appointment_date: Optional[str] = None,
    appointment_time: Optional[str] = None,
    admin: str = Depends(get_current_admin)
):
    update_data = {
        "status": status,
        "updated_at": datetime.now(timezone.utc)
    }
    
    if processing_notes:
        update_data["processing_notes"] = processing_notes
    if appointment_date:
        update_data["appointment_date"] = appointment_date
    if appointment_time:
        update_data["appointment_time"] = appointment_time
    
    result = await db.service_requests.update_one(
        {"id": request_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Service request not found")
    
    # Get updated request for notification
    updated_request = await db.service_requests.find_one({"id": request_id})
    
    # Send status update notification
    if updated_request:
        status_messages = {
            "processing": "Your service request is now being processed by our consular team.",
            "approved": f"Great news! Your service request has been approved. Please attend your appointment on {appointment_date} at {appointment_time}.",
            "rejected": "We regret to inform you that your service request has been rejected. Please contact us for more information.",
            "completed": "Your service request has been completed successfully. You can collect your documents during business hours."
        }
        
        await send_email_notification(
            updated_request["email"],
            f"Service Request Update - {updated_request.get('reference_number', request_id)}",
            f"""Dear {updated_request['full_name']},

{status_messages.get(status, f'Your service request status has been updated to: {status}')}

Reference Number: {updated_request.get('reference_number', request_id)}
Status: {status}
{f'Processing Notes: {processing_notes}' if processing_notes else ''}
{f'Appointment: {appointment_date} at {appointment_time}' if appointment_date and appointment_time else ''}

Best regards,
Embassy of Democratic Republic of Congo
"""
        )
    
    return {"message": "Service request updated successfully"}

@api_router.get("/admin/contacts", response_model=List[Contact])
async def get_admin_contacts(
    status: Optional[str] = None,
    department: Optional[str] = None,
    admin: str = Depends(get_current_admin)
):
    query = {}
    if status:
        query["status"] = status
    if department:
        query["department"] = department
    
    contacts = await db.contacts.find(query).sort("created_at", -1).to_list(100)
    return [Contact(**contact) for contact in contacts]

@api_router.put("/admin/contacts/{contact_id}")
async def update_contact(
    contact_id: str,
    status: str,
    response: Optional[str] = None,
    assigned_to: Optional[str] = None,
    admin: str = Depends(get_current_admin)
):
    update_data = {
        "status": status,
        "updated_at": datetime.now(timezone.utc)
    }
    
    if response:
        update_data["response"] = response
    if assigned_to:
        update_data["assigned_to"] = assigned_to
    
    result = await db.contacts.update_one(
        {"id": contact_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    return {"message": "Contact updated successfully"}

@api_router.post("/admin/news", response_model=NewsArticle)
async def create_news_article(article: NewsArticle, admin: str = Depends(get_current_admin)):
    article_dict = article.dict()
    article_dict["author"] = admin
    article_dict["created_at"] = datetime.now(timezone.utc)
    article_dict["updated_at"] = datetime.now(timezone.utc)
    
    if article.status == "published" and not article.publish_date:
        article_dict["publish_date"] = datetime.now(timezone.utc)
    
    article_obj = NewsArticle(**article_dict)
    await db.news.insert_one(article_obj.dict())
    
    return article_obj

@api_router.get("/admin/analytics")
async def get_detailed_analytics(admin: str = Depends(get_current_admin)):
    # Generate comprehensive analytics
    overview = await get_analytics_overview()
    
    # Service type distribution
    service_stats = await db.service_requests.aggregate([
        {"$group": {"_id": "$service_type", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]).to_list(10)
    
    # Monthly trends (last 6 months)
    monthly_data = []
    for i in range(6):
        month_start = datetime.now().replace(day=1) - timedelta(days=30*i)
        month_end = month_start + timedelta(days=30)
        
        requests = await db.service_requests.count_documents({
            "submission_date": {"$gte": month_start, "$lt": month_end}
        })
        
        monthly_data.append({
            "month": month_start.strftime("%B %Y"),
            "requests": requests
        })
    
    return {
        "overview": overview,
        "service_distribution": service_stats,
        "monthly_trends": monthly_data,
        "top_countries": [
            {"country": "Italy", "requests": 156, "percentage": 45},
            {"country": "Germany", "requests": 89, "percentage": 26},
            {"country": "France", "requests": 67, "percentage": 19},
            {"country": "Belgium", "requests": 34, "percentage": 10}
        ]
    }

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