from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File, Form, Body
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any, Union
import uuid
from datetime import datetime, timezone, timedelta, date
import jwt
import hashlib
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import json
import shutil
import aiofiles
from urllib.parse import urljoin

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create uploads directory
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="Embassy of Democratic Republic of Congo", version="3.0.0")
api_router = APIRouter(prefix="/api")

# Mount static files
app.mount("/static", StaticFiles(directory=str(UPLOAD_DIR)), name="static")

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
    permissions: List[str] = ["appointments", "news", "contacts", "documents", "analytics", "services", "media"]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    last_login: Optional[datetime] = None
    avatar: Optional[str] = None

class EmbassyService(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: Dict[str, str]  # {"fr": "Services de Visa", "en": "Visa Services", "it": "Servizi Visto"}
    description: Dict[str, str]
    icon: str = "file-text"
    requirements: Dict[str, List[str]]
    processing_time: Dict[str, str]
    fees: Dict[str, Dict[str, str]]  # {"fr": {"tourist": "65€"}, "en": {"tourist": "€65"}}
    documents: List[str] = []
    appointment_duration_minutes: int = 30
    category: str = "consular"
    active: bool = True
    order: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ServiceRequest(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    service_id: str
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
    reference_number: Optional[str] = None
    language: str = "fr"

class Appointment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: str
    time: str
    service_id: str
    client_name: str
    client_email: str
    client_phone: str
    status: str = "scheduled"  # scheduled, confirmed, completed, cancelled, no_show
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class NewsArticle(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: Dict[str, str]  # Multi-language titles
    slug: str
    excerpt: Dict[str, str]
    content: Dict[str, str]
    author: str
    category: str
    tags: List[str] = []
    featured_image: Optional[str] = None
    gallery: List[str] = []  # Additional images
    status: str = "draft"  # draft, published, archived
    featured: bool = False
    publish_date: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    views: int = 0

class MediaFile(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    filename: str
    original_filename: str
    file_path: str
    file_url: str
    file_type: str  # image, document, video
    mime_type: str
    file_size: int
    category: str = "general"  # embassy_activities, tourism, documents, ambassador, news
    album: str = "general"  # e.g., home_hero, home_activities, ambassador, tourism_nature, documents
    featured: bool = False
    order: int = 0
    sections: List[str] = []  # sections/pages assigned to
    alt_text: Dict[str, str] = {"fr": "", "en": "", "it": ""}
    caption: Dict[str, str] = {"fr": "", "en": "", "it": ""}
    uploaded_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TourismAttraction(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: Dict[str, str]
    description: Dict[str, str]
    location: str
    category: str  # wildlife, nature, culture, adventure, city
    images: List[str] = []
    videos: List[str] = []
    featured: bool = False
    active: bool = True
    order: int = 0

class CalendarBlock(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: str  # YYYY-MM-DD
    reason: Optional[str] = None
    service_id: Optional[str] = None  # if None, blocks all services
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    videos: List[str] = []
    featured: bool = False
    active: bool = True
    order: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EmbassyContent(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    section: str  # hero, about, ambassador, activities
    title: Dict[str, str]
    content: Dict[str, str]
    images: List[str] = []
    link_url: Optional[str] = None
    link_external: bool = False
    active: bool = True
    order: int = 0
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Contact(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: Optional[str] = "general"  # general, complaint, suggestion, business, appointment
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
    appointment_requested: bool = False
    preferred_date: Optional[str] = None
    preferred_time: Optional[str] = None
    language: str = "fr"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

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

async def save_uploaded_file(file: UploadFile, category: str = "general") -> MediaFile:
    """Save uploaded file and create media record"""
    # Generate unique filename
    file_extension = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    file_path = UPLOAD_DIR / category
    file_path.mkdir(exist_ok=True)
    full_path = file_path / unique_filename
    
    # Save the file
    async with aiofiles.open(full_path, 'wb') as f:
        content = await file.read()
        await f.write(content)
    
    # Determine file type
    if file.content_type.startswith('image/'):
        file_type = 'image'
    elif file.content_type.startswith('video/'):
        file_type = 'video'
    else:
        file_type = 'document'
    
    # Create media record
    media_file = MediaFile(
        filename=unique_filename,
        original_filename=file.filename,
        file_path=str(full_path),
        file_url=f"/static/{category}/{unique_filename}",
        file_type=file_type,
        mime_type=file.content_type,
        file_size=len(content),
        category=category,
        uploaded_by="admin"
    )
    
    await db.media_files.insert_one(media_file.dict())
    return media_file

# Initialize system
@app.on_event("startup")
async def initialize_system():
    # Create default admin user
    existing_admin = await db.admins.find_one({"username": "admin"})
    if not existing_admin:
        admin_user = AdminUser(
            username="admin",
            password_hash=hash_password("DRC2024Embassy!"),
            full_name="Administrateur de l'Ambassade",
            email="admin@ambassade-rdc.it",
            role="super_admin"
        )
        await db.admins.insert_one(admin_user.dict())
        print("✅ Super Admin créé - username: admin, password: DRC2024Embassy!")
    
    # Initialize default services
    existing_services = await db.embassy_services.count_documents({})
    if existing_services == 0:
        default_services = [
            {
                "id": "visa",
                "title": {
                    "fr": "Services de Visa",
                    "en": "Visa Services", 
                    "it": "Servizi Visto"
                },
                "description": {
                    "fr": "Demandes de visa touristique, d'affaires, de transit et diplomatique",
                    "en": "Tourist, business, transit, and diplomatic visa applications",
                    "it": "Domande per visti turistici, d'affari, di transito e diplomatici"
                },
                "icon": "passport",
                "requirements": {
                    "fr": ["Passeport valide", "Formulaire de demande rempli", "Photos de passeport", "Documents justificatifs", "Frais de visa"],
                    "en": ["Valid passport", "Completed application form", "Passport photos", "Supporting documents", "Visa fee"],
                    "it": ["Passaporto valido", "Modulo di domanda compilato", "Foto tessera", "Documenti di supporto", "Tassa per il visto"]
                },
                "processing_time": {
                    "fr": "5-15 jours ouvrables",
                    "en": "5-15 business days",
                    "it": "5-15 giorni lavorativi"
                },
                "fees": {
                    "fr": {"touristique": "65€", "affaires": "85€", "transit": "35€"},
                    "en": {"tourist": "€65", "business": "€85", "transit": "€35"},
                    "it": {"turistico": "€65", "affari": "€85", "transito": "€35"}
                },
                "category": "consular",
                "active": True,
                "order": 1
            },
            {
                "id": "passport",
                "title": {
                    "fr": "Services de Passeport",
                    "en": "Passport Services",
                    "it": "Servizi Passaporto"
                },
                "description": {
                    "fr": "Nouvelles demandes de passeport, renouvellements et remplacements",
                    "en": "New passport applications, renewals, and replacements",
                    "it": "Nuove domande di passaporto, rinnovi e sostituzioni"
                },
                "icon": "id-card",
                "requirements": {
                    "fr": ["Acte de naissance", "Documents d'identité", "Photos de passeport", "Formulaire de demande", "Ancien passeport (si renouvellement)"],
                    "en": ["Birth certificate", "Identity documents", "Passport photos", "Application form", "Previous passport (if renewal)"],
                    "it": ["Certificato di nascita", "Documenti di identità", "Foto tessera", "Modulo di domanda", "Passaporto precedente (se rinnovo)"]
                },
                "processing_time": {
                    "fr": "15-30 jours ouvrables",
                    "en": "15-30 business days",
                    "it": "15-30 giorni lavorativi"
                },
                "fees": {
                    "fr": {"nouveau": "120€", "renouvellement": "100€", "remplacement": "150€"},
                    "en": {"new": "€120", "renewal": "€100", "replacement": "€150"},
                    "it": {"nuovo": "€120", "rinnovo": "€100", "sostituzione": "€150"}
                },
                "category": "consular",
                "active": True,
                "order": 2
            }
        ]
        
        for service_data in default_services:
            service = EmbassyService(**service_data)
            await db.embassy_services.insert_one(service.dict())
        
        print(f"✅ {len(default_services)} services par défaut créés")

    # Initialize default content
    existing_content = await db.embassy_content.count_documents({})
    if existing_content == 0:
        default_content = [
            {
                "section": "ambassador",
                "title": {
                    "fr": "Son Excellence l'Ambassadeur",
                    "en": "His Excellency the Ambassador",
                    "it": "Sua Eccellenza l'Ambasciatore"
                },
                "content": {
                    "fr": "L'Ambassadeur de la République Démocratique du Congo en Italie travaille sans relâche pour renforcer les relations diplomatiques et servir la communauté congolaise.",
                    "en": "The Ambassador of the Democratic Republic of Congo to Italy works tirelessly to strengthen diplomatic relations and serve the Congolese community.",
                    "it": "L'Ambasciatore della Repubblica Democratica del Congo in Italia lavora instancabilmente per rafforzare le relazioni diplomatiche e servire la comunità congolese."
                },
                "images": ["https://images.unsplash.com/photo-1736501964857-842b7e226342?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzh8MHwxfHNlYXJjaHwxfHxhbWJhc3NhZG9yJTIwb2ZmaWNpYWx8ZW58MHx8fHwxNzU1NjgxMDk4fDA&ixlib=rb-4.1.0&q=85"],
                "active": True,
                "order": 1
            }
        ]
        
        for content_data in default_content:
            content = EmbassyContent(**content_data)
            await db.embassy_content.insert_one(content.dict())
        
        print("✅ Contenu par défaut créé")

    # Initialize sample news and tourism content if empty
    if await db.news.count_documents({}) == 0:
        sample_news = [
            NewsArticle(
                title={"fr": "Amélioration des Services Consulaires 2025", "en": "Consular Services Improvements 2025", "it": "Miglioramenti dei Servizi Consolari 2025"},
                slug="amelioration-services-consulaires-2025",
                excerpt={"fr": "L'Ambassade annonce des améliorations significatives de ses services.", "en": "The Embassy announces significant enhancements.", "it": "L'Ambasciata annuncia miglioramenti significativi."},
                content={"fr": "Détails complets des améliorations des services...", "en": "Full details of service enhancements...", "it": "Dettagli completi dei miglioramenti..."},
                author="Ambassade RDC",
                category="annonce",
                status="published",
                featured=True,
                publish_date=datetime.now(timezone.utc),
                featured_image="https://images.unsplash.com/photo-1573181759662-1c146525b21f?w=800"
            ).dict(),
            NewsArticle(
                title={"fr": "Sommet Économique Congo-Italie 2025", "en": "Congo-Italy Economic Summit 2025", "it": "Vertice Economico Congo-Italia 2025"},
                slug="sommet-economique-congo-italie-2025",
                excerpt={"fr": "Participation de l'Ambassadeur au sommet.", "en": "Ambassador's participation in the summit.", "it": "Partecipazione dell'Ambasciatore al vertice."},
                content={"fr": "Le sommet vise à renforcer les relations...", "en": "The summit aims to strengthen relations...", "it": "Il vertice mira a rafforzare le relazioni..."},
                author="Ambassade RDC",
                category="diplomatique",
                status="published",
                featured=False,
                publish_date=datetime.now(timezone.utc),
                featured_image="https://images.unsplash.com/photo-1713930517076-18a9fd284cfb?w=800"
            ).dict(),
        ]
        await db.news.insert_many(sample_news)
        print("✅ Actualités d'exemple créées")

    if await db.tourism_attractions.count_documents({}) == 0:
        sample_attractions = [
            TourismAttraction(
                title={"fr": "Parc National des Virunga", "en": "Virunga National Park", "it": "Parco Nazionale dei Virunga"},
                description={"fr": "Un site du patrimoine mondial connu pour ses gorilles de montagne.", "en": "A UNESCO World Heritage Site known for mountain gorillas.", "it": "Sito del patrimonio mondiale famoso per i gorilla di montagna."},
                location="Nord-Kivu, RDC",
                category="wildlife",
                images=["https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?w=1000"],
                featured=True
            ).dict(),
            TourismAttraction(
                title={"fr": "Chutes de la Lofoi", "en": "Lofoi Falls", "it": "Cascate Lofoi"},
                description={"fr": "Parmi les plus hautes chutes d'Afrique centrale.", "en": "Among the highest waterfalls in Central Africa.", "it": "Tra le cascate più alte dell'Africa centrale."},
                location="Katanga, RDC",
                category="nature",
                images=["https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1000"],
                featured=False
            ).dict(),
        ]
        await db.tourism_attractions.insert_many(sample_attractions)
        print("✅ Tourisme d'exemple créé")

    # Seed media albums for homepage and tourism if empty
    if await db.media_files.count_documents({}) == 0:
        seed_media = [
            MediaFile(
                filename="remote",
                original_filename="home-hero-1.jpg",
                file_path="remote",
                file_url="https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=1600",
                file_type="image",
                mime_type="image/jpeg",
                file_size=0,
                category="homepage",
                album="home_hero",
                featured=True,
                order=1,
                alt_text={"fr":"Ambassade RDC en Italie - Accueil","en":"DRC Embassy Italy - Home","it":"Ambasciata RDC Italia - Home"},
                caption={"fr":"Bienvenue sur le site officiel","en":"Welcome to the official website","it":"Benvenuti sul sito ufficiale"},
                uploaded_by="system"
            ).dict(),
            MediaFile(
                filename="remote",
                original_filename="ambassador.jpg",
                file_path="remote",
                file_url="https://images.unsplash.com/photo-1736501964857-842b7e226342?w=1200",
                file_type="image",
                mime_type="image/jpeg",
                file_size=0,
                category="ambassador",
                album="ambassador",
                featured=True,
                order=1,
                alt_text={"fr":"Son Excellence l'Ambassadeur","en":"His Excellency the Ambassador","it":"Sua Eccellenza l'Ambasciatore"},
                caption={"fr":"Représentation officielle en Italie","en":"Official representation in Italy","it":"Rappresentanza ufficiale in Italia"},
                uploaded_by="system"
            ).dict(),
            MediaFile(
                filename="remote",
                original_filename="tourism-nature-1.jpg",
                file_path="remote",
                file_url="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1400",
                file_type="image",
                mime_type="image/jpeg",
                file_size=0,
                category="tourism",
                album="tourism_nature",
                featured=True,
                order=1,
                alt_text={"fr":"Beauté naturelle de la RDC","en":"DRC Natural Beauty","it":"Bellezza naturale della RDC"},
                caption={"fr":"Chutes et paysages","en":"Falls and landscapes","it":"Cascate e paesaggi"},
                uploaded_by="system"
            ).dict()
        ]
        await db.media_files.insert_many(seed_media)
        print("✅ Médias d'exemple (albums) créés")


# Authentication endpoints
@api_router.post("/auth/login")
async def login(credentials: AdminLogin):
    admin = await db.admins.find_one({"username": credentials.username})
    if not admin or not verify_password(credentials.password, admin["password_hash"]):
        raise HTTPException(status_code=401, detail="Identifiants invalides")
    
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
            "full_name": admin.get("full_name", "Administrateur"),
            "role": admin.get("role", "admin"),
            "permissions": admin.get("permissions", [])
        }
    }

# Public endpoints
@api_router.get("/")
async def root():
    return {"message": "Ambassade de la République Démocratique du Congo - API Officielle v3.0"}

@api_router.get("/services")
async def get_embassy_services(language: str = "fr"):
    services = await db.embassy_services.find({"active": True}).sort("order", 1).to_list(50)
    
    # Transform services for the requested language
    transformed_services = []
    for service in services:
        transformed_service = {
            "id": service["id"],
            "title": service["title"].get(language, service["title"].get("fr", "")),
            "description": service["description"].get(language, service["description"].get("fr", "")),
            "icon": service.get("icon", "file-text"),
            "requirements": service["requirements"].get(language, service["requirements"].get("fr", [])),
            "processing_time": service["processing_time"].get(language, service["processing_time"].get("fr", "")),
            "fees": service["fees"].get(language, service["fees"].get("fr", {})),
            "documents": service.get("documents", []),
            "category": service.get("category", "consular")
        }
        transformed_services.append(transformed_service)
    
    return transformed_services

@api_router.post("/service-requests")
async def create_service_request(request: ServiceRequest):
    # Generate reference number
    ref_number = f"RDC-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"
    
    request_dict = request.dict()
    request_dict["reference_number"] = ref_number
    request_dict["status"] = "submitted"
    request_dict["submission_date"] = datetime.now(timezone.utc)
    
    service_request_obj = ServiceRequest(**request_dict)
    await db.service_requests.insert_one(service_request_obj.dict())
    
    return {
        "message": "Demande de service soumise avec succès",
        "reference_number": ref_number,
        "request_id": service_request_obj.id,
        "estimated_processing": "5-15 jours ouvrables"
    }

@api_router.get("/news")
async def get_news(language: str = "fr", category: Optional[str] = None, featured: Optional[bool] = None, limit: int = 20):
    query = {"status": "published"}
    if category:
        query["category"] = category
    if featured is not None:
        query["featured"] = featured
    
    news_items = await db.news.find(query).sort("publish_date", -1).limit(limit).to_list(length=None)
    
    # Transform for requested language
    transformed_news = []
    for article in news_items:
        if "_id" in article:
            del article["_id"]
        
        # Backward-compatible extraction for multilingual fields
        def pick_text(val: Union[str, Dict[str, str]]) -> str:
            if isinstance(val, dict):
                return val.get(language, val.get("fr", ""))
            return str(val)
        
        transformed_article = {
            "id": article.get("id", str(uuid.uuid4())),
            "title": pick_text(article.get("title", "")),
            "slug": article.get("slug", ""),
            "excerpt": pick_text(article.get("excerpt", "")),
            "content": pick_text(article.get("content", "")),
            "author": article.get("author", ""),
            "category": article.get("category", ""),
            "tags": article.get("tags", []),
            "featured_image": article.get("featured_image"),
            "gallery": article.get("gallery", []),
            "status": article.get("status", "draft"),
            "featured": article.get("featured", False),
            "publish_date": article.get("publish_date"),
            "created_at": article.get("created_at"),
            "views": article.get("views", 0)
        }
        transformed_news.append(transformed_article)
    
    return transformed_news

@api_router.get("/tourism-attractions")
async def get_tourism_attractions(language: str = "fr", category: Optional[str] = None, featured: Optional[bool] = None):
    query = {"active": True}
    if category:
        query["category"] = category
    if featured is not None:
        query["featured"] = featured
    
    attractions = await db.tourism_attractions.find(query).sort("order", 1).to_list(50)
    
    transformed_attractions = []
    for attraction in attractions:
        if "_id" in attraction:
            del attraction["_id"]
        
        transformed_attraction = {
            "id": attraction["id"],
            "title": attraction["title"].get(language, attraction["title"].get("fr", "")),
            "description": attraction["description"].get(language, attraction["description"].get("fr", "")),
            "location": attraction["location"],
            "category": attraction["category"],
            "images": attraction.get("images", []),
            "videos": attraction.get("videos", []),
            "featured": attraction.get("featured", False)
        }
        transformed_attractions.append(transformed_attraction)
    
    return transformed_attractions

@api_router.get("/embassy-content")
async def get_embassy_content(language: str = "fr", section: Optional[str] = None):
    query = {"active": True}
    if section:
        query["section"] = section
    
    content_items = await db.embassy_content.find(query).sort("order", 1).to_list(50)
    
    transformed_content = []
    for content in content_items:
        if "_id" in content:
            del content["_id"]
        
        transformed_item = {
            "id": content["id"],
            "section": content["section"],
            "title": content["title"].get(language, content["title"].get("fr", "")),
            "content": content["content"].get(language, content["content"].get("fr", "")),
            "images": content.get("images", []),
            "order": content.get("order", 0)
        }
        transformed_content.append(transformed_item)
    
    return transformed_content

@api_router.post("/contact")
async def submit_contact_form(contact: Contact):
    contact_dict = contact.dict()
    # Honeypot handling: if hidden field present in message content pattern, mark as spam
    # (frontend will send an empty honeypot field; if bots fill it, we drop or mark spam)
    if isinstance(contact_dict.get("subject"), str) and "http" in contact_dict.get("subject", ""):
        contact_dict["status"] = "spam"
    else:
        contact_dict["status"] = "new"
    contact_dict["created_at"] = datetime.now(timezone.utc)
    contact_dict["updated_at"] = datetime.now(timezone.utc)
    
    contact_obj = Contact(**contact_dict)
    await db.contacts.insert_one(contact_obj.dict())

    # Log notification instead of sending email for now
    await log_notification("contact_received", {
        "contact_id": contact_obj.id,
        "email": contact_obj.email,
        "subject": contact_obj.subject,
        "language": contact_obj.language
    })
    
    return {
        "message": "Formulaire de contact soumis avec succès",
        "reference_number": f"RDC-CNT-{contact_obj.id[:8].upper()}",
        "expected_response": "24-48 heures"
    }

@api_router.post("/appointments")
async def book_appointment(appointment: Appointment):
    appointment_dict = appointment.dict()
    appointment_dict["status"] = appointment_dict.get("status") or "scheduled"
    appointment_dict["created_at"] = datetime.now(timezone.utc)
    appointment_dict["updated_at"] = datetime.now(timezone.utc)
    
    appointment_obj = Appointment(**appointment_dict)
    await db.appointments.insert_one(appointment_obj.dict())

    await log_notification("appointment_booked", {
        "appointment_id": appointment_obj.id,
        "date": appointment_obj.date,
        "time": appointment_obj.time,
        "service_id": appointment_obj.service_id,
        "client_email": appointment_obj.client_email
    })
    
    return {
        "message": "Rendez-vous programmé avec succès",
        "appointment_id": appointment_obj.id,
        "status": appointment_obj.status
    }

# Utility: logging notifications instead of sending
async def log_notification(event: str, payload: dict):
    try:
        await db.notifications.insert_one({
            "id": str(uuid.uuid4()),
            "event": event,
            "payload": payload,
            "created_at": datetime.now(timezone.utc)
        })
        logging.info(f"[NOTIFY] {event}: {json.dumps(payload, default=str)[:500]}")
    except Exception as e:
        logging.error(f"Failed to log notification: {e}")

# Admin endpoints
@api_router.get("/admin/dashboard")
async def get_admin_dashboard(admin: str = Depends(get_current_admin)):
    # Get comprehensive stats
    today = datetime.now().date()
    week_ago = today - timedelta(days=7)
    month_ago = today - timedelta(days=30)
    
    stats = {
        "service_requests": {
            "total": await db.service_requests.count_documents({}),
            "pending": await db.service_requests.count_documents({"status": {"$in": ["submitted", "processing"]}}),
            "this_week": await db.service_requests.count_documents({
                "submission_date": {"$gte": datetime.combine(week_ago, datetime.min.time())}
            }),
            "this_month": await db.service_requests.count_documents({
                "submission_date": {"$gte": datetime.combine(month_ago, datetime.min.time())}
            })
        },
        "appointments": {
            "total": await db.appointments.count_documents({}),
            "upcoming": await db.appointments.count_documents({
                "date": {"$gte": today.strftime("%Y-%m-%d")},
                "status": {"$in": ["scheduled", "confirmed"]}
            }),
            "today": await db.appointments.count_documents({
                "date": today.strftime("%Y-%m-%d"),
                "status": {"$in": ["scheduled", "confirmed"]}
            })
        },
        "contacts": {
            "total": await db.contacts.count_documents({}),
            "unread": await db.contacts.count_documents({"status": "new"}),
            "this_week": await db.contacts.count_documents({
                "created_at": {"$gte": datetime.combine(week_ago, datetime.min.time())}
            })
        },
        "news": {
            "total": await db.news.count_documents({}),
            "published": await db.news.count_documents({"status": "published"}),
            "drafts": await db.news.count_documents({"status": "draft"})
        },
        "media": {
            "total": await db.media_files.count_documents({}),
            "images": await db.media_files.count_documents({"file_type": "image"}),
            "documents": await db.media_files.count_documents({"file_type": "document"})
        }
    }
    
    return {
        "stats": stats,
        "admin_info": {
            "username": admin,
            "last_login": datetime.now(timezone.utc).isoformat(),
            "permissions": ["all"]
        }
    }

# Service Management
@api_router.get("/admin/services")
async def get_admin_services(admin: str = Depends(get_current_admin)):
    services = await db.embassy_services.find().sort("order", 1).to_list(50)
    for service in services:
        if "_id" in service:
            del service["_id"]
    return services

@api_router.post("/admin/services")
async def create_service(service: EmbassyService, admin: str = Depends(get_current_admin)):
    service_dict = service.dict()
    service_dict["created_at"] = datetime.now(timezone.utc)
    service_dict["updated_at"] = datetime.now(timezone.utc)
    
    await db.embassy_services.insert_one(service_dict)
    return {"message": "Service créé avec succès", "service_id": service.id}

@api_router.put("/admin/services/{service_id}")
async def update_service(service_id: str, service: EmbassyService, admin: str = Depends(get_current_admin)):
    service_dict = service.dict()
    service_dict["updated_at"] = datetime.now(timezone.utc)
    
    result = await db.embassy_services.update_one(
        {"id": service_id},
        {"$set": service_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Service non trouvé")
    
    return {"message": "Service mis à jour avec succès"}

# Contacts Management (Admin)
@api_router.get("/admin/contacts")
async def list_contacts(status: Optional[str] = None, admin: str = Depends(get_current_admin)):
    query = {}
    if status:
        query["status"] = status
    items = await db.contacts.find(query).sort("created_at", -1).to_list(200)
    for it in items:
        if "_id" in it:
            del it["_id"]
    return items

@api_router.put("/admin/contacts/{contact_id}")
async def update_contact(contact_id: str, update: Dict[str, Any], admin: str = Depends(get_current_admin)):
    update["updated_at"] = datetime.now(timezone.utc)
    result = await db.contacts.update_one({"id": contact_id}, {"$set": update})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Message non trouvé")
    await log_notification("contact_updated", {"contact_id": contact_id, "update": update, "by": admin})
    return {"message": "Message mis à jour"}

# Content Management (Admin)
@api_router.get("/admin/content")
async def admin_list_content(section: Optional[str] = None, admin: str = Depends(get_current_admin)):
    query = {}
    if section:
        query["section"] = section
    items = await db.embassy_content.find(query).sort("order", 1).to_list(200)
    for it in items:
        if "_id" in it:
            del it["_id"]
    return items

@api_router.post("/admin/content")
async def admin_create_content(item: EmbassyContent, admin: str = Depends(get_current_admin)):
    item_dict = item.dict()
    await db.embassy_content.insert_one(item_dict)
    return {"message": "Contenu créé", "id": item.id}

@api_router.put("/admin/content/{content_id}")
async def admin_update_content(content_id: str, update: Dict[str, Any], admin: str = Depends(get_current_admin)):
    update["updated_at"] = datetime.now(timezone.utc)
    result = await db.embassy_content.update_one({"id": content_id}, {"$set": update})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Contenu non trouvé")
    return {"message": "Contenu mis à jour"}

# Tourism Management (Admin)
@api_router.get("/admin/tourism")
async def admin_list_tourism(admin: str = Depends(get_current_admin)):
    items = await db.tourism_attractions.find().sort("order", 1).to_list(200)
    for it in items:
        if "_id" in it:
            del it["_id"]
    return items

@api_router.post("/admin/tourism")
async def admin_create_tourism(item: TourismAttraction, admin: str = Depends(get_current_admin)):
    await db.tourism_attractions.insert_one(item.dict())
    return {"message": "Attraction créée", "id": item.id}

@api_router.put("/admin/tourism/{attraction_id}")
async def admin_update_tourism(attraction_id: str, item: TourismAttraction, admin: str = Depends(get_current_admin)):
    result = await db.tourism_attractions.update_one({"id": attraction_id}, {"$set": item.dict()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Attraction non trouvée")
    return {"message": "Attraction mise à jour"}

@api_router.delete("/admin/tourism/{attraction_id}")
async def admin_delete_tourism(attraction_id: str, admin: str = Depends(get_current_admin)):
    result = await db.tourism_attractions.delete_one({"id": attraction_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Attraction non trouvée")
    return {"message": "Attraction supprimée"}

# Calendar blocks (Admin)
@api_router.get("/admin/calendar/blocks")
async def list_calendar_blocks(month: Optional[str] = None, admin: str = Depends(get_current_admin)):
    query = {}
    if month:
        query["date"] = {"$regex": f"^{month}"}
    items = await db.calendar_blocks.find(query).to_list(200)
    for it in items:
        if "_id" in it:
            del it["_id"]
    return items

@api_router.post("/admin/calendar/blocks")
async def create_calendar_block(block: CalendarBlock, admin: str = Depends(get_current_admin)):
    await db.calendar_blocks.insert_one(block.dict())
    return {"message": "Jour bloqué", "id": block.id}

@api_router.delete("/admin/calendar/blocks/{block_id}")
async def delete_calendar_block(block_id: str, admin: str = Depends(get_current_admin)):
    result = await db.calendar_blocks.delete_one({"id": block_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Bloc non trouvé")
    return {"message": "Bloc supprimé"}

# Media Management
@api_router.post("/admin/media/upload")
async def upload_media(
    file: UploadFile = File(...),
    category: str = Form("general"),
    album: str = Form("general"),
    alt_text_fr: str = Form(""),
    alt_text_en: str = Form(""),
    alt_text_it: str = Form(""),
    admin: str = Depends(get_current_admin)
):
    try:
        media_file = await save_uploaded_file(file, category)
        
        # Update alt text and album
        await db.media_files.update_one(
            {"id": media_file.id},
            {"$set": {
                "album": album,
                "alt_text": {
                    "fr": alt_text_fr,
                    "en": alt_text_en,
                    "it": alt_text_it
                }
            }}
        )
        
        return {
            "message": "Fichier téléchargé avec succès",
            "media_id": media_file.id,
            "file_url": media_file.file_url
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors du téléchargement: {str(e)}")

@api_router.get("/admin/media")
async def get_media_files(
    category: Optional[str] = None,
    file_type: Optional[str] = None,
    album: Optional[str] = None,
    admin: str = Depends(get_current_admin)
):
    query = {}
    if category:
        query["category"] = category
    if file_type:
        query["file_type"] = file_type
    if album:
        query["album"] = album
    
    media_files = await db.media_files.find(query).sort("order", 1).sort("created_at", -1).to_list(100)
    for media in media_files:
        if "_id" in media:
            del media["_id"]
    
    return media_files

@api_router.put("/admin/media/{media_id}")
async def update_media(media_id: str, update: Dict[str, Any], admin: str = Depends(get_current_admin)):
    update["updated_at"] = datetime.now(timezone.utc)
    result = await db.media_files.update_one({"id": media_id}, {"$set": update})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Média non trouvé")
    return {"message": "Média mis à jour"}

@api_router.delete("/admin/media/{media_id}")
async def delete_media(media_id: str, admin: str = Depends(get_current_admin)):
    result = await db.media_files.delete_one({"id": media_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Média non trouvé")
    return {"message": "Média supprimé"}

# Public media listing
@api_router.get("/media")
async def list_media(category: Optional[str] = None, file_type: Optional[str] = None, album: Optional[str] = None):
    query = {}
    if category:
        query["category"] = category
    if file_type:
        query["file_type"] = file_type
    if album:
        query["album"] = album
    media_files = await db.media_files.find(query).sort("order", 1).sort("created_at", -1).to_list(100)
    for media in media_files:
        if "_id" in media:
            del media["_id"]
    return media_files

# News Management
@api_router.get("/admin/news")
async def get_admin_news(admin: str = Depends(get_current_admin)):
    news_items = await db.news.find().sort("created_at", -1).to_list(100)
    for article in news_items:
        if "_id" in article:
            del article["_id"]
    return news_items

@api_router.get("/news/{slug_or_id}")
async def get_news_detail(slug_or_id: str, language: str = "fr"):
    article = await db.news.find_one({"$or": [{"slug": slug_or_id}, {"id": slug_or_id}]})
    if not article:
        raise HTTPException(status_code=404, detail="Article non trouvé")
    if "_id" in article:
        del article["_id"]
    
    def pick_text(val: Union[str, Dict[str, str]]) -> str:
        if isinstance(val, dict):
            return val.get(language, val.get("fr", ""))
        return str(val)
    
    return {
        "id": article.get("id", str(uuid.uuid4())),
        "title": pick_text(article.get("title", "")),
        "slug": article.get("slug", ""),
        "excerpt": pick_text(article.get("excerpt", "")),
        "content": pick_text(article.get("content", "")),
        "author": article.get("author", ""),
        "category": article.get("category", ""),
        "tags": article.get("tags", []),
        "featured_image": article.get("featured_image"),
        "gallery": article.get("gallery", []),
        "status": article.get("status", "draft"),
        "featured": article.get("featured", False),
        "publish_date": article.get("publish_date"),
        "created_at": article.get("created_at"),
        "views": article.get("views", 0)
    }

@api_router.post("/admin/news")
async def create_news_article(article: NewsArticle, admin: str = Depends(get_current_admin)):
    article_dict = article.dict()
    article_dict["author"] = admin
    article_dict["created_at"] = datetime.now(timezone.utc)
    article_dict["updated_at"] = datetime.now(timezone.utc)
    
    if article.status == "published" and not article.publish_date:
        article_dict["publish_date"] = datetime.now(timezone.utc)
    
    await db.news.insert_one(article_dict)
    return {"message": "Article créé avec succès", "article_id": article.id}

@api_router.put("/admin/news/{article_id}")
async def update_news_article(article_id: str, article: NewsArticle, admin: str = Depends(get_current_admin)):
    article_dict = article.dict()
    article_dict["updated_at"] = datetime.now(timezone.utc)
    
    if article.status == "published" and not article.publish_date:
        article_dict["publish_date"] = datetime.now(timezone.utc)
    
    result = await db.news.update_one(
        {"id": article_id},
        {"$set": article_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Article non trouvé")
    
    return {"message": "Article mis à jour avec succès"}

# Appointment Management
@api_router.get("/admin/appointments")
async def get_admin_appointments(
    date: Optional[str] = None,
    status: Optional[str] = None,
    admin: str = Depends(get_current_admin)
):
    query = {}
    if date:
        query["date"] = date
    if status:
        query["status"] = status
    
    appointments = await db.appointments.find(query).sort("date", 1).sort("time", 1).to_list(100)
    for appointment in appointments:
        if "_id" in appointment:
            del appointment["_id"]
    
    return appointments

@api_router.put("/admin/appointments/{appointment_id}/status")
async def update_appointment_status(
    appointment_id: str,
    action: str = "confirm",  # confirm, complete, cancel, no_show, reject
    notes: Optional[str] = None,
    admin: str = Depends(get_current_admin)
):
    valid_actions = {
        "confirm": "confirmed",
        "complete": "completed",
        "cancel": "cancelled",
        "no_show": "no_show",
        "reject": "rejected"
    }
    if action not in valid_actions:
        raise HTTPException(status_code=400, detail="Action invalide")

    new_status = valid_actions[action]
    result = await db.appointments.update_one(
        {"id": appointment_id},
        {"$set": {"status": new_status, "notes": notes, "updated_at": datetime.now(timezone.utc)}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Rendez-vous non trouvé")

    await log_notification("appointment_status_changed", {
        "appointment_id": appointment_id,
        "status": new_status,
        "by": admin
    })
    return {"message": "Statut mis à jour", "status": new_status}

@api_router.put("/admin/appointments/{appointment_id}/reschedule")
async def reschedule_appointment(
    appointment_id: str,
    new_date: str,
    new_time: str,
    reason: Optional[str] = None,
    admin: str = Depends(get_current_admin)
):
    result = await db.appointments.update_one(
        {"id": appointment_id},
        {"$set": {"date": new_date, "time": new_time, "notes": reason, "status": "scheduled", "updated_at": datetime.now(timezone.utc)}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Rendez-vous non trouvé")

    await log_notification("appointment_rescheduled", {
        "appointment_id": appointment_id,
        "new_date": new_date,
        "new_time": new_time,
        "by": admin
    })
    return {"message": "Rendez-vous reprogrammé"}

@api_router.get("/availability")
async def get_availability(date: str, service_id: str):
    # Compute available times for the given date and service
    svc = await db.embassy_services.find_one({"id": service_id})
    if not svc:
        raise HTTPException(status_code=404, detail="Service non trouvé")
    duration = int(svc.get("appointment_duration_minutes", 30))

    # Working hours 09:00-16:00
    start_minutes = 9 * 60
    end_minutes = 16 * 60

    # Blocks for date and service (or global)
    blocks = await db.calendar_blocks.find({"date": date, "$or": [{"service_id": None}, {"service_id": service_id}]}).to_list(100)
    if blocks:
        return {"date": date, "service_id": service_id, "slots": []}

    # Existing appointments for that date
    appts = await db.appointments.find({"date": date, "service_id": service_id, "status": {"$in": ["scheduled", "confirmed"]}}).to_list(100)
    taken = set([a["time"] for a in appts])

    slots = []
    t = start_minutes
    while t + duration <= end_minutes:
        hh = t // 60
        mm = t % 60
        time_str = f"{hh:02d}:{mm:02d}"
        if time_str not in taken:
            slots.append(time_str)
        t += duration
    return {"date": date, "service_id": service_id, "slots": slots}

@api_router.get("/admin/calendar/{year}/{month}")
async def get_calendar_data(year: int, month: int, admin: str = Depends(get_current_admin)):
    # Get appointments for the month
    start_date = datetime(year, month, 1).strftime("%Y-%m-%d")
    if month == 12:
        end_date = datetime(year + 1, 1, 1).strftime("%Y-%m-%d")
    else:
        end_date = datetime(year, month + 1, 1).strftime("%Y-%m-%d")
    
    appointments = await db.appointments.find({
        "date": {"$gte": start_date, "$lt": end_date}
    }).to_list(1000)
    
    # Group by date
    calendar_data = {}
    for appointment in appointments:
        date_key = appointment["date"]
        if date_key not in calendar_data:
            calendar_data[date_key] = []
        calendar_data[date_key].append({
            "id": appointment["id"],
            "time": appointment["time"],
            "client_name": appointment["client_name"],
            "status": appointment["status"],
            "service_id": appointment["service_id"]
        })
    
    return calendar_data

# Include router
app.include_router(api_router)

# Health check
@app.get("/api/health")
async def health():
    try:
        await db.embassy_services.count_documents({})
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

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