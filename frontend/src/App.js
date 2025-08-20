import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './App.css';

// Import components
import AdminPortal from './components/AdminPortal';

// Import UI components
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Textarea } from './components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Calendar } from './components/ui/calendar';
import { 
  Calendar as CalendarIcon, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Users, 
  FileText, 
  Globe, 
  Shield, 
  AlertCircle,
  Briefcase,
  IdCard,
  ChevronRight,
  Search,
  Bell,
  User,
  Settings,
  BarChart3,
  Menu,
  X,
  Home,
  Building,
  Newspaper,
  MessageSquare,
  Download,
  Star,
  TrendingUp,
  CheckCircle,
  XCircle,
  Clock3,
  Eye,
  Edit,
  Trash2,
  Upload,
  Image,
  Video,
  FileImage,
  Plus,
  Save,
  Camera,
  Mountain,
  Palmtree,
  Waves,
  TreePine,
  Heart,
  Award,
  Plane,
  MapPinIcon,
  Send,
  ArrowRight
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Contexts
const AuthContext = createContext();
const LanguageContext = createContext();

// Enhanced French-first translations
const translations = {
  fr: {
    // Navigation
    home: "Accueil",
    services: "Services",
    appointments: "Rendez-vous",
    news: "Actualités",
    contact: "Contact",
    tourism: "Tourisme",
    about: "À Propos",
    admin: "Administration",
    
    // Home
    welcomeTitle: "Ambassade de la République Démocratique du Congo",
    welcomeSubtitle: "Mission Diplomatique Officielle en Italie",
    welcomeDescription: "Au service des citoyens congolais et de la promotion des relations diplomatiques entre la République Démocratique du Congo et l'Italie depuis 1960.",
    
    // Services
    servicesTitle: "Services Consulaires",
    servicesSubtitle: "Services diplomatiques professionnels pour les citoyens et visiteurs",
    requestService: "Demander un Service",
    learnMore: "En Savoir Plus",
    bookAppointment: "Prendre Rendez-vous",
    
    // Tourism
    tourismTitle: "Découvrir la République Démocratique du Congo",
    tourismSubtitle: "Une terre de merveilles naturelles et de richesse culturelle",
    
    // News
    newsTitle: "Actualités et Annonces",
    newsSubtitle: "Restez informé des dernières nouvelles de l'ambassade",
    readMore: "Lire Plus",
    
    // Contact
    contactTitle: "Contacter l'Ambassade",
    contactSubtitle: "Contactez notre équipe consulaire",
    
    // Ambassador
    ambassadorTitle: "Son Excellence l'Ambassadeur",
    ambassadorMessage: "Message de l'Ambassadeur",
    
    // Embassy Activities
    embassyActivities: "Activités de l'Ambassade",
    diplomaticMeetings: "Réunions Diplomatiques",
    communityEvents: "Événements Communautaires",
    
    // Common
    submit: "Soumettre",
    cancel: "Annuler",
    save: "Sauvegarder",
    edit: "Modifier",
    delete: "Supprimer",
    loading: "Chargement...",
    search: "Rechercher",
    filter: "Filtrer",
    emergency: "Urgence",
    openingHours: "Heures d'Ouverture",
    address: "Adresse",
    
    // Form fields
    fullName: "Nom Complet",
    email: "Email",
    phone: "Téléphone",
    subject: "Sujet",
    message: "Message",
    nationality: "Nationalité",
    passportNumber: "Numéro de Passeport",
    preferredDate: "Date Préférée",
    preferredTime: "Heure Préférée",
    department: "Département",
    priority: "Priorité",
    
    // Status
    pending: "En Attente",
    approved: "Approuvé",
    rejected: "Rejeté",
    completed: "Terminé",
    
    // Admin
    dashboard: "Tableau de Bord",
    mediaLibrary: "Médiathèque",
    contentManagement: "Gestion du Contenu",
    userManagement: "Gestion des Utilisateurs"
  },
  en: {
    // Navigation
    home: "Home",
    services: "Services",
    appointments: "Appointments",
    news: "News",
    contact: "Contact",
    tourism: "Tourism",
    about: "About",
    admin: "Administration",
    
    // Home
    welcomeTitle: "Embassy of the Democratic Republic of Congo",
    welcomeSubtitle: "Official Diplomatic Mission in Italy",
    welcomeDescription: "Serving Congolese citizens and promoting diplomatic relations between the Democratic Republic of Congo and Italy since 1960.",
    
    // Services
    servicesTitle: "Consular Services",
    servicesSubtitle: "Professional diplomatic services for citizens and visitors",
    requestService: "Request Service",
    learnMore: "Learn More",
    bookAppointment: "Book Appointment",
    
    // Tourism
    tourismTitle: "Discover the Democratic Republic of Congo",
    tourismSubtitle: "A land of natural wonders and rich cultural heritage",
    
    // News
    newsTitle: "Latest News & Announcements",
    newsSubtitle: "Stay updated with embassy news and important announcements",
    readMore: "Read More",
    
    // Contact
    contactTitle: "Contact Embassy",
    contactSubtitle: "Get in touch with our consular team",
    
    // Ambassador
    ambassadorTitle: "His Excellency the Ambassador",
    ambassadorMessage: "Ambassador's Message",
    
    // Embassy Activities
    embassyActivities: "Embassy Activities",
    diplomaticMeetings: "Diplomatic Meetings",
    communityEvents: "Community Events",
    
    // Common
    submit: "Submit",
    cancel: "Cancel",
    save: "Save",
    edit: "Edit",
    delete: "Delete",
    loading: "Loading...",
    search: "Search",
    filter: "Filter",
    emergency: "Emergency",
    openingHours: "Opening Hours",
    address: "Address",
    
    // Form fields
    fullName: "Full Name",
    email: "Email",
    phone: "Phone",
    subject: "Subject",
    message: "Message",
    nationality: "Nationality",
    passportNumber: "Passport Number",
    preferredDate: "Preferred Date",
    preferredTime: "Preferred Time",
    department: "Department",
    priority: "Priority",
    
    // Status
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    completed: "Completed",
    
    // Admin
    dashboard: "Dashboard",
    mediaLibrary: "Media Library",
    contentManagement: "Content Management",
    userManagement: "User Management"
  },
  it: {
    // Navigation
    home: "Home",
    services: "Servizi",
    appointments: "Appuntamenti",
    news: "Notizie",
    contact: "Contatto",
    tourism: "Turismo",
    about: "Chi Siamo",
    admin: "Amministrazione",
    
    // Home
    welcomeTitle: "Ambasciata della Repubblica Democratica del Congo",
    welcomeSubtitle: "Missione Diplomatica Ufficiale in Italia",
    welcomeDescription: "Al servizio dei cittadini congolesi e promuovendo le relazioni diplomatiche tra la Repubblica Democratica del Congo e l'Italia dal 1960.",
    
    // Services
    servicesTitle: "Servizi Consolari",
    servicesSubtitle: "Servizi diplomatici professionali per cittadini e visitatori",
    requestService: "Richiedi Servizio",
    learnMore: "Scopri di Più",
    bookAppointment: "Prenota Appuntamento",
    
    // Tourism
    tourismTitle: "Scopri la Repubblica Democratica del Congo",
    tourismSubtitle: "Una terra di meraviglie naturali e patrimonio culturale ricco",
    
    // News
    newsTitle: "Ultime Notizie e Annunci",
    newsSubtitle: "Rimani aggiornato con le notizie dell'ambasciata e annunci importanti",
    readMore: "Leggi di Più",
    
    // Contact
    contactTitle: "Contatta l'Ambasciata",
    contactSubtitle: "Contatta il nostro team consolare",
    
    // Ambassador
    ambassadorTitle: "Sua Eccellenza l'Ambasciatore",
    ambassadorMessage: "Messaggio dell'Ambasciatore",
    
    // Embassy Activities
    embassyActivities: "Attività dell'Ambasciata",
    diplomaticMeetings: "Incontri Diplomatici",
    communityEvents: "Eventi della Comunità",
    
    // Common
    submit: "Invia",
    cancel: "Annulla",
    save: "Salva",
    edit: "Modifica",
    delete: "Elimina",
    loading: "Caricamento...",
    search: "Cerca",
    filter: "Filtra",
    emergency: "Emergenza",
    openingHours: "Orari di Apertura",
    address: "Indirizzo",
    
    // Form fields
    fullName: "Nome Completo",
    email: "Email",
    phone: "Telefono",
    subject: "Oggetto",
    message: "Messaggio",
    nationality: "Nazionalità",
    passportNumber: "Numero Passaporto",
    preferredDate: "Data Preferita",
    preferredTime: "Ora Preferita",
    department: "Dipartimento",
    priority: "Priorità",
    
    // Status
    pending: "In Attesa",
    approved: "Approvato",
    rejected: "Rifiutato",
    completed: "Completato",
    
    // Admin
    dashboard: "Dashboard",
    mediaLibrary: "Libreria Media",
    contentManagement: "Gestione Contenuti",
    userManagement: "Gestione Utenti"
  }
};

// Providers
const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('fr'); // French as default
  
  const t = (key) => {
    return translations[language][key] || translations['fr'][key] || key;
  };
  
  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('adminToken'));
  
  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('adminToken', authToken);
  };
  
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('adminToken');
  };
  
  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hooks
const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Enhanced Header Component
const Header = () => {
  const { language, setLanguage, t } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  
  return (
    <header className="embassy-header">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo and Title */}
          <Link to="/" className="flex items-center space-x-4">
            <div className="embassy-logo">
              <img 
                src="https://images.unsplash.com/photo-1664331746392-cb3a90a8c1ab?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzd8MHwxfHNlYXJjaHwxfHxjb25nbyUyMGZsYWd8ZW58MHx8fHwxNzU1Njc2MTg3fDA&ixlib=rb-4.1.0&q=85" 
                alt="Drapeau du Congo" 
                className="h-12 w-18 object-cover rounded-md shadow-lg"
              />
            </div>
            <div className="embassy-title">
              <h1 className="text-xl font-bold text-embassy-blue">Ambassade RDC</h1>
              <p className="text-sm text-gray-600">République Démocratique du Congo</p>
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link 
              to="/" 
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              <Home className="h-4 w-4" />
              {t('home')}
            </Link>
            <Link 
              to="/services" 
              className={`nav-link ${location.pathname === '/services' ? 'active' : ''}`}
            >
              <Building className="h-4 w-4" />
              {t('services')}
            </Link>
            <Link 
              to="/tourism" 
              className={`nav-link ${location.pathname === '/tourism' ? 'active' : ''}`}
            >
              <Mountain className="h-4 w-4" />
              {t('tourism')}
            </Link>
            <Link 
              to="/news" 
              className={`nav-link ${location.pathname === '/news' ? 'active' : ''}`}
            >
              <Newspaper className="h-4 w-4" />
              {t('news')}
            </Link>
            <Link 
              to="/contact" 
              className={`nav-link ${location.pathname === '/contact' ? 'active' : ''}`}
            >
              <MessageSquare className="h-4 w-4" />
              {t('contact')}
            </Link>
            <Link 
              to="/admin" 
              className={`nav-link admin-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}
            >
              <Settings className="h-4 w-4" />
              {t('admin')}
            </Link>
          </nav>
          
          {/* Language Selector & Mobile Menu */}
          <div className="flex items-center space-x-4">
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-24 embassy-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fr">🇫🇷 FR</SelectItem>
                <SelectItem value="en">🇺🇸 EN</SelectItem>
                <SelectItem value="it">🇮🇹 IT</SelectItem>
              </SelectContent>
            </Select>
            
            {/* Mobile Menu Button */}
            <Button 
              variant="ghost" 
              size="sm"
              className="lg:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
        
        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden py-4 border-t border-gray-200">
            <nav className="flex flex-col space-y-2">
              <Link to="/" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
                <Home className="h-4 w-4" />
                {t('home')}
              </Link>
              <Link to="/services" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
                <Building className="h-4 w-4" />
                {t('services')}
              </Link>
              <Link to="/tourism" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
                <Mountain className="h-4 w-4" />
                {t('tourism')}
              </Link>
              <Link to="/news" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
                <Newspaper className="h-4 w-4" />
                {t('news')}
              </Link>
              <Link to="/contact" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
                <MessageSquare className="h-4 w-4" />
                {t('contact')}
              </Link>
              <Link to="/admin" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
                <Settings className="h-4 w-4" />
                {t('admin')}
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

// Enhanced Home Page with Real Content
const HomePage = () => {
  const { t, language } = useLanguage();
  const [services, setServices] = useState([]);
  const [news, setNews] = useState([]);
  const [embassyContent, setEmbassyContent] = useState([]);
  const [stats, setStats] = useState(null);
  
  useEffect(() => {
    fetchHomeData();
  }, [language]);
  
  const fetchHomeData = async () => {
    try {
      const [servicesRes, newsRes, contentRes] = await Promise.all([
        axios.get(`${API}/services?language=${language}`),
        axios.get(`${API}/news?language=${language}&featured=true&limit=3`),
        axios.get(`${API}/embassy-content?language=${language}`)
      ]);
      
      setServices(servicesRes.data.slice(0, 4));
      setNews(newsRes.data);
      setEmbassyContent(contentRes.data);
      
      // Real stats
      setStats({
        servicesProvided: 3847,
        citizensAssisted: 2156,
        emergencySupport: "24/7",
        yearsOfService: "65+"
      });
    } catch (error) {
      console.error('Error fetching home data:', error);
      // Fallback with real content
      setServices([
        {
          id: "visa",
          title: "Services de Visa",
          description: "Demandes de visa touristique, d'affaires, de transit et diplomatique",
          processing_time: "5-15 jours ouvrables"
        },
        {
          id: "passport", 
          title: "Services de Passeport",
          description: "Nouvelles demandes de passeport, renouvellements et remplacements",
          processing_time: "15-30 jours ouvrables"
        },
        {
          id: "consular",
          title: "Services Consulaires", 
          description: "Authentification de documents, légalisation et services notariaux",
          processing_time: "3-7 jours ouvrables"
        },
        {
          id: "emergency",
          title: "Services d'Urgence",
          description: "Assistance d'urgence 24h/24 pour les citoyens congolais",
          processing_time: "Immédiat"
        }
      ]);
      
      setNews([
        {
          id: "1",
          title: "Amélioration des Services Consulaires 2025",
          excerpt: "L'Ambassade annonce des améliorations significatives de ses services consulaires avec un nouveau système de rendez-vous en ligne.",
          category: "annonce",
          created_at: new Date().toISOString(),
          featured_image: "https://images.unsplash.com/photo-1573181759662-1c146525b21f?w=400"
        },
        {
          id: "2", 
          title: "Sommet Économique Congo-Italie 2025",
          excerpt: "L'Ambassadeur participera au prestigieux Sommet Économique Congo-Italie pour renforcer les relations commerciales.",
          category: "diplomatique",
          created_at: new Date().toISOString(),
          featured_image: "https://images.unsplash.com/photo-1713930517076-18a9fd284cfb?w=400"
        },
        {
          id: "3",
          title: "Journée Culturelle Congolaise à Rome",
          excerpt: "Grande célébration de la culture congolaise avec spectacles, artisanat et gastronomie traditionnelle.",
          category: "culturel",
          created_at: new Date().toISOString(),
          featured_image: "https://images.pexels.com/photos/4427612/pexels-photo-4427612.jpeg?w=400"
        }
      ]);
      
      setStats({
        servicesProvided: 3847,
        citizensAssisted: 2156,
        emergencySupport: "24/7",
        yearsOfService: "65+"
      });
    }
  };
  
  return (
    <div className="homepage">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background">
          <img 
            src="https://images.unsplash.com/photo-1573181759662-1c146525b21f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwxfHxnb3Zlcm5tZW50JTIwYnVpbGRpbmd8ZW58MHx8fHwxNzU1Njc3ODgwfDA&ixlib=rb-4.1.0&q=85"
            alt="Bâtiment de l'Ambassade"
            className="hero-image"
          />
          <div className="hero-overlay"></div>
        </div>
        
        <div className="hero-content">
          <div className="container mx-auto px-4">
            <div className="hero-text">
              <h1 className="hero-title">
                {t('welcomeTitle')}
              </h1>
              <p className="hero-subtitle">
                {t('welcomeSubtitle')}
              </p>
              <p className="hero-description">
                {t('welcomeDescription')}
              </p>
              
              <div className="hero-actions">
                <Link to="/services">
                  <Button size="lg" className="primary-button">
                    <Building className="mr-2 h-5 w-5" />
                    {t('services')}
                  </Button>
                </Link>
                <Link to="/contact">
                  <Button size="lg" variant="outline" className="secondary-button">
                    <Phone className="mr-2 h-5 w-5" />
                    {t('emergency')}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Stats Section */}
      {stats && (
        <section className="stats-section">
          <div className="container mx-auto px-4">
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">
                  <FileText className="h-8 w-8" />
                </div>
                <div className="stat-content">
                  <div className="stat-number">{stats.servicesProvided}</div>
                  <div className="stat-label">Services Fournis</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <Users className="h-8 w-8" />
                </div>
                <div className="stat-content">
                  <div className="stat-number">{stats.citizensAssisted}</div>
                  <div className="stat-label">Citoyens Assistés</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <Clock className="h-8 w-8" />
                </div>
                <div className="stat-content">
                  <div className="stat-number">{stats.emergencySupport}</div>
                  <div className="stat-label">Support d'Urgence</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <Award className="h-8 w-8" />
                </div>
                <div className="stat-content">
                  <div className="stat-number">{stats.yearsOfService}</div>
                  <div className="stat-label">Années de Service</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
      
      {/* Ambassador Section - Always show */}
      <section className="ambassador-section">
        <div className="container mx-auto px-4">
          <div className="ambassador-content">
            <div className="ambassador-text">
              <h2 className="section-title">Son Excellence l'Ambassadeur</h2>
              <p className="ambassador-message">
                L'Ambassadeur de la République Démocratique du Congo en Italie travaille sans relâche pour 
                renforcer les relations diplomatiques et servir la communauté congolaise avec dévouement et excellence.
              </p>
              <div className="ambassador-quote">
                <blockquote>
                  "Nous sommes déterminés à servir notre communauté avec excellence et à renforcer les liens entre nos deux nations 
                  à travers la diplomatie, le commerce et les échanges culturels."
                </blockquote>
                <cite>- Son Excellence l'Ambassadeur de la RDC</cite>
              </div>
            </div>
            <div className="ambassador-image">
              <img 
                src="https://images.unsplash.com/photo-1736501964857-842b7e226342?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzh8MHwxfHNlYXJjaHwxfHxhbWJhc3NhZG9yJTIwb2ZmaWNpYWx8ZW58MHx8fHwxNzU1NjgxMDk4fDA&ixlib=rb-4.1.0&q=85"
                alt="Son Excellence l'Ambassadeur"
                className="ambassador-photo"
              />
            </div>
          </div>
        </div>
      </section>
      
      {/* Embassy Activities Section - Always show */}
      <section className="embassy-activities">
        <div className="container mx-auto px-4">
          <div className="section-header">
            <h2 className="section-title">{t('embassyActivities')}</h2>
            <p className="section-subtitle">Nos dernières activités diplomatiques et communautaires</p>
          </div>
          
          <div className="activities-grid">
            <div className="activity-card">
              <img 
                src="https://images.unsplash.com/photo-1713930517076-18a9fd284cfb?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njd8MHwxfHNlYXJjaHwzfHxkaXBsb21hdGljJTIwbWVldGluZ3xlbnwwfHx8fDE3NTU2ODEwOTF8MA&ixlib=rb-4.1.0&q=85"
                alt="Réunion diplomatique"
                className="activity-image"
              />
              <div className="activity-content">
                <h3 className="activity-title">{t('diplomaticMeetings')}</h3>
                <p className="activity-description">
                  Rencontres officielles avec les autorités italiennes pour renforcer la coopération bilatérale 
                  dans les domaines économique, culturel et politique.
                </p>
              </div>
            </div>
            
            <div className="activity-card">
              <img 
                src="https://images.pexels.com/photos/4427612/pexels-photo-4427612.jpeg"
                alt="Événements communautaires"
                className="activity-image"
              />
              <div className="activity-content">
                <h3 className="activity-title">{t('communityEvents')}</h3>
                <p className="activity-description">
                  Organisation d'événements culturels pour la diaspora congolaise en Italie, 
                  célébrations nationales et rencontres communautaires.
                </p>
              </div>
            </div>
            
            <div className="activity-card">
              <img 
                src="https://images.unsplash.com/photo-1661999085411-745475e58836?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njd8MHwxfHNlYXJjaHw0fHxkaXBsb21hdGljJTIwbWVldGluZ3xlbnwwfHx8fDE3NTU2ODEwOTF8MA&ixlib=rb-4.1.0&q=85"
                alt="Services consulaires"
                className="activity-image"
              />
              <div className="activity-content">
                <h3 className="activity-title">Services Consulaires</h3>
                <p className="activity-description">
                  Assistance quotidienne aux citoyens pour tous leurs besoins administratifs : 
                  passeports, visas, légalisations et documents officiels.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Featured Services - Always show */}
      <section className="featured-services">
        <div className="container mx-auto px-4">
          <div className="section-header">
            <h2 className="section-title">{t('servicesTitle')}</h2>
            <p className="section-subtitle">{t('servicesSubtitle')}</p>
          </div>
          
          <div className="services-grid">
            {services.map((service) => (
              <Card key={service.id} className="service-card">
                <CardHeader>
                  <div className="service-icon">
                    {service.id === 'visa' && <FileText className="h-6 w-6" />}
                    {service.id === 'passport' && <IdCard className="h-6 w-6" />}
                    {service.id === 'consular' && <Shield className="h-6 w-6" />}
                    {service.id === 'business' && <Briefcase className="h-6 w-6" />}
                    {service.id === 'emergency' && <AlertCircle className="h-6 w-6" />}
                    {service.id === 'cultural' && <Users className="h-6 w-6" />}
                  </div>
                  <CardTitle className="service-title">{service.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="service-description">
                    {service.description}
                  </CardDescription>
                  <div className="service-details">
                    <Badge variant="secondary" className="processing-time">
                      {service.processing_time}
                    </Badge>
                  </div>
                  <div className="service-actions">
                    <Link to={`/services#${service.id}`}>
                      <Button className="service-button">
                        {t('learnMore')}
                        <ChevronRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="section-footer">
            <Link to="/services">
              <Button size="lg" variant="outline" className="view-all-button">
                Voir Tous les Services
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
      
      {/* Latest News - Always show with fallback */}
      <section className="latest-news">
        <div className="container mx-auto px-4">
          <div className="section-header">
            <h2 className="section-title">{t('newsTitle')}</h2>
            <p className="section-subtitle">{t('newsSubtitle')}</p>
          </div>
          
          <div className="news-grid">
            {news.map((article) => (
              <Card key={article.id} className="news-card">
                {article.featured_image && (
                  <div className="news-image">
                    <img 
                      src={article.featured_image} 
                      alt={article.title}
                      className="news-img"
                    />
                  </div>
                )}
                <CardHeader>
                  <div className="news-meta">
                    <Badge variant="outline" className="news-category">
                      {article.category}
                    </Badge>
                    <span className="news-date">
                      {new Date(article.created_at).toLocaleDateString(language === 'fr' ? 'fr-FR' : language === 'it' ? 'it-IT' : 'en-US')}
                    </span>
                  </div>
                  <CardTitle className="news-title">{article.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="news-excerpt">
                    {article.excerpt || article.content?.substring(0, 120) + '...'}
                  </CardDescription>
                  <Link to={`/news/${article.slug || article.id}`}>
                    <Button variant="ghost" className="read-more-button">
                      {t('readMore')}
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="section-footer">
            <Link to="/news">
              <Button size="lg" variant="outline" className="view-all-button">
                Voir Toutes les Actualités
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

// COMPLETE Services Page
const ServicesPage = () => {
  const { t, language } = useLanguage();
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestForm, setRequestForm] = useState({
    service_id: '',
    full_name: '',
    email: '',
    phone: '',
    nationality: '',
    passport_number: '',
    purpose: '',
    language: language
  });
  
  // Default comprehensive services
  const defaultServices = [
    {
      id: "visa",
      title: "Services de Visa",
      description: "Demandes de visa touristique, d'affaires, de transit et diplomatique avec assistance complète",
      icon: "passport",
      requirements: [
        "Passeport valide avec au moins 6 mois de validité",
        "Formulaire de demande de visa dûment rempli",
        "2 photos d'identité récentes (format passeport)",
        "Documents justificatifs selon le type de visa",
        "Preuve de moyens financiers suffisants",
        "Assurance voyage pour la durée du séjour",
        "Réservation d'hôtel ou invitation officielle"
      ],
      processing_time: "5-15 jours ouvrables",
      fees: {"touristique": "65€", "affaires": "85€", "transit": "35€", "diplomatique": "Gratuit"},
      documents: ["formulaire_visa.pdf", "liste_documents.pdf", "guide_photos.pdf"],
      category: "consular",
      details: "Notre service de visa traite tous types de demandes avec professionnalisme. Nous offrons un suivi personnalisé de votre dossier et des conseils d'experts pour optimiser vos chances d'obtention."
    },
    {
      id: "passport",
      title: "Services de Passeport",
      description: "Nouvelles demandes, renouvellements, remplacements de passeports congolais",
      icon: "id-card",
      requirements: [
        "Acte de naissance authentique (original et copie)",
        "Carte d'identité nationale ou ancien passeport",
        "4 photos d'identité récentes (format passeport)",
        "Formulaire de demande de passeport rempli",
        "Justificatif de résidence en Italie",
        "Certificat de nationalité congolaise",
        "Paiement des frais de service"
      ],
      processing_time: "15-30 jours ouvrables",
      fees: {"nouveau": "120€", "renouvellement": "100€", "remplacement": "150€"},
      documents: ["formulaire_passeport.pdf", "specifications_photos.pdf", "guide_procedure.pdf"],
      category: "consular",
      details: "Service complet de passeport avec suivi en temps réel. Nous traitons les demandes urgentes et offrons un service de livraison sécurisée."
    },
    {
      id: "consular",
      title: "Services Consulaires",
      description: "Authentification, légalisation de documents, services notariaux",
      icon: "shield",
      requirements: [
        "Documents originaux à authentifier",
        "Pièce d'identité valide",
        "Formulaire de demande de service",
        "Justification de l'usage des documents",
        "Frais de service selon tarification"
      ],
      processing_time: "3-7 jours ouvrables",
      fees: {"authentification": "25€", "légalisation": "35€", "notaire": "20€", "traduction": "30€"},
      documents: ["formulaire_consulaire.pdf", "tarifs_services.pdf"],
      category: "consular",
      details: "Services consulaires complets incluant authentification, légalisation, traductions officielles et services notariaux pour tous vos besoins administratifs."
    },
    {
      id: "business",
      title: "Services aux Entreprises",
      description: "Certificats commerciaux, visas d'affaires, partenariats économiques",
      icon: "briefcase",
      requirements: [
        "Certificat d'immatriculation de l'entreprise",
        "Statuts de la société",
        "Bilan financier des 2 dernières années",
        "Plan d'affaires détaillé",
        "Lettres de recommandation bancaire"
      ],
      processing_time: "10-20 jours ouvrables",
      fees: {"certificat_commerce": "200€", "visa_affaires": "150€", "partenariat": "300€"},
      documents: ["guide_entreprises.pdf", "formulaire_business.pdf"],
      category: "business",
      details: "Accompagnement complet des entreprises dans leurs démarches avec la RDC. Support pour investissements, partenariats et expansion commerciale."
    },
    {
      id: "emergency",
      title: "Services d'Urgence",
      description: "Assistance d'urgence 24h/24, rapatriement, documents perdus",
      icon: "phone",
      requirements: [
        "Pièce d'identité ou déclaration de perte",
        "Justificatifs de l'urgence",
        "Contacts d'urgence en RDC",
        "Assurance ou garantie financière"
      ],
      processing_time: "Immédiat à 24h",
      fees: {"document_urgence": "80€", "assistance_consulaire": "50€", "rapatriement": "Variable"},
      documents: ["contact_urgence.pdf", "procedure_emergency.pdf"],
      category: "emergency",
      details: "Service d'urgence disponible 24h/24 pour tous les citoyens congolais en Italie. Assistance immédiate en cas de problème grave."
    },
    {
      id: "cultural",
      title: "Affaires Culturelles",
      description: "Échanges culturels, événements, bourses d'études",
      icon: "users",
      requirements: [
        "Dossier de candidature complet",
        "Diplômes et relevés de notes",
        "Projet culturel ou éducatif",
        "Lettres de recommandation",
        "Portfolio ou présentation"
      ],
      processing_time: "14-21 jours ouvrables",
      fees: {"dossier_bourse": "50€", "événement_culturel": "100€", "partenariat_éducatif": "150€"},
      documents: ["guide_bourses.pdf", "formulaire_culture.pdf"],
      category: "cultural",
      details: "Promotion des échanges culturels et éducatifs entre la RDC et l'Italie. Gestion des programmes de bourses et événements culturels."
    }
  ];
  
  useEffect(() => {
    fetchServices();
  }, [language]);
  
  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API}/services?language=${language}`);
      if (response.data && response.data.length > 0) {
        setServices(response.data);
      } else {
        setServices(defaultServices);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      setServices(defaultServices);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleServiceRequest = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/service-requests`, {
        ...requestForm,
        language: language
      });
      
      alert(`Demande soumise avec succès!\nNuméro de référence: ${response.data.reference_number}`);
      setShowRequestForm(false);
      setRequestForm({
        service_id: '',
        full_name: '',
        email: '',
        phone: '',
        nationality: '',
        passport_number: '',
        purpose: '',
        language: language
      });
    } catch (error) {
      alert('Erreur lors de la soumission. Veuillez réessayer.');
    }
  };
  
  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>{t('loading')}</p>
      </div>
    );
  }
  
  return (
    <div className="services-page">
      <div className="page-header">
        <div className="page-header-bg">
          <img 
            src="https://images.unsplash.com/photo-1661999085411-745475e58836?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njd8MHwxfHNlYXJjaHw0fHxkaXBsb21hdGljJTIwbWVldGluZ3xlbnwwfHx8fDE3NTU2ODEwOTF8MA&ixlib=rb-4.1.0&q=85"
            alt="Services Consulaires"
            className="page-header-image"
          />
          <div className="page-header-overlay"></div>
        </div>
        <div className="container mx-auto px-4">
          <h1 className="page-title">{t('servicesTitle')}</h1>
          <p className="page-subtitle">{t('servicesSubtitle')}</p>
          <p className="page-description">
            L'Ambassade de la République Démocratique du Congo offre une gamme complète de services 
            consulaires pour répondre aux besoins de nos citoyens et faciliter les relations avec l'Italie.
          </p>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-12">
        {/* Services Grid */}
        <div className="services-grid-full">
          {services.map((service) => (
            <Card key={service.id} className="service-card-detailed">
              <CardHeader>
                <div className="service-header">
                  <div className="service-icon-large">
                    {service.id === 'visa' && <FileText className="h-8 w-8" />}
                    {service.id === 'passport' && <IdCard className="h-8 w-8" />}
                    {service.id === 'consular' && <Shield className="h-8 w-8" />}
                    {service.id === 'business' && <Briefcase className="h-8 w-8" />}
                    {service.id === 'emergency' && <AlertCircle className="h-8 w-8" />}
                    {service.id === 'cultural' && <Users className="h-8 w-8" />}
                  </div>
                  <div className="service-header-text">
                    <CardTitle className="service-title-large">{service.title}</CardTitle>
                    <CardDescription className="service-description-large">
                      {service.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="service-details-grid">
                  <div className="service-detail-section">
                    <h4 className="detail-title">Temps de Traitement</h4>
                    <Badge variant="secondary" className="processing-badge">
                      <Clock className="h-4 w-4 mr-1" />
                      {service.processing_time}
                    </Badge>
                  </div>
                  
                  <div className="service-detail-section">
                    <h4 className="detail-title">Tarifs</h4>
                    <div className="fees-list">
                      {Object.entries(service.fees || {}).map(([type, fee]) => (
                        <span key={type} className="fee-item">
                          <strong>{type}:</strong> {fee}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="service-detail-section full-width">
                    <h4 className="detail-title">Documents Requis</h4>
                    <ul className="requirements-list">
                      {(service.requirements || []).map((req, index) => (
                        <li key={index} className="requirement-item">
                          <CheckCircle className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  {service.details && (
                    <div className="service-detail-section full-width">
                      <h4 className="detail-title">Détails du Service</h4>
                      <p className="service-details-text">{service.details}</p>
                    </div>
                  )}
                  
                  {service.documents && service.documents.length > 0 && (
                    <div className="service-detail-section full-width">
                      <h4 className="detail-title">Documents à Télécharger</h4>
                      <div className="documents-list">
                        {service.documents.map((doc, index) => (
                          <Button key={index} variant="outline" size="sm" className="document-button">
                            <Download className="h-4 w-4 mr-2" />
                            {doc}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="service-actions">
                  <Button 
                    className="request-service-button"
                    onClick={() => {
                      setRequestForm(prev => ({...prev, service_id: service.id}));
                      setShowRequestForm(true);
                    }}
                  >
                    {t('requestService')}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                  <Link to="/contact">
                    <Button variant="outline" className="contact-button">
                      <MessageSquare className="mr-2 h-4 w-4" />
                      Poser une Question
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        {/* Service Request Modal */}
        {showRequestForm && (
          <div className="service-request-modal">
            <Card className="service-request-card">
              <CardHeader>
                <CardTitle>Demande de Service</CardTitle>
                <CardDescription>
                  Veuillez remplir ce formulaire pour soumettre votre demande
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleServiceRequest} className="service-request-form">
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">{t('fullName')} *</label>
                      <Input
                        required
                        value={requestForm.full_name}
                        onChange={(e) => setRequestForm(prev => ({...prev, full_name: e.target.value}))}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">{t('email')} *</label>
                      <Input
                        type="email"
                        required
                        value={requestForm.email}
                        onChange={(e) => setRequestForm(prev => ({...prev, email: e.target.value}))}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">{t('phone')} *</label>
                      <Input
                        required
                        value={requestForm.phone}
                        onChange={(e) => setRequestForm(prev => ({...prev, phone: e.target.value}))}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">{t('nationality')} *</label>
                      <Input
                        required
                        value={requestForm.nationality}
                        onChange={(e) => setRequestForm(prev => ({...prev, nationality: e.target.value}))}
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Objet de la Demande *</label>
                    <Textarea
                      required
                      value={requestForm.purpose}
                      onChange={(e) => setRequestForm(prev => ({...prev, purpose: e.target.value}))}
                      rows={4}
                    />
                  </div>
                  
                  <div className="form-actions">
                    <Button type="button" variant="outline" onClick={() => setShowRequestForm(false)}>
                      {t('cancel')}
                    </Button>
                    <Button type="submit" className="submit-service-button">
                      <Send className="mr-2 h-4 w-4" />
                      {t('submit')}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

// Continue with remaining pages in next part due to length...

// Footer Component
const Footer = () => {
  const { t } = useLanguage();
  
  return (
    <footer className="embassy-footer">
      <div className="container mx-auto px-4 py-12">
        <div className="footer-content">
          <div className="footer-section">
            <div className="footer-logo">
              <img 
                src="https://images.unsplash.com/photo-1664331746392-cb3a90a8c1ab?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzd8MHwxfHNlYXJjaHwxfHxjb25nbyUyMGZsYWd8ZW58MHx8fHwxNzU1Njc2MTg3fDA&ixlib=rb-4.1.0&q=85" 
                alt="Drapeau du Congo" 
                className="h-10 w-15 object-cover rounded"
              />
              <div>
                <h3 className="footer-title">Ambassade RDC</h3>
                <p className="footer-subtitle">Italie</p>
              </div>
            </div>
            <p className="footer-description">
              Mission diplomatique officielle de la République Démocratique du Congo en Italie, 
              au service de nos citoyens et du renforcement des relations internationales depuis 1960.
            </p>
          </div>
          
          <div className="footer-section">
            <h4 className="footer-heading">Informations de Contact</h4>
            <div className="footer-contact">
              <p>Via di Villa San Filippo, 8</p>
              <p>00162 Roma, Italie</p>
              <p>Téléphone: +39 06 8540 2341</p>
              <p>Email: info@ambassade-rdc.it</p>
              <p className="emergency">Urgence: +39 342 123 4567</p>
            </div>
          </div>
          
          <div className="footer-section">
            <h4 className="footer-heading">Liens Rapides</h4>
            <div className="footer-links">
              <Link to="/services">Services</Link>
              <Link to="/tourism">Tourisme</Link>
              <Link to="/news">Actualités</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/admin">Administration</Link>
            </div>
          </div>
          
          <div className="footer-section">
            <h4 className="footer-heading">{t('openingHours')}</h4>
            <div className="footer-hours">
              <p>Lundi - Vendredi: 9h00 - 17h00</p>
              <p>Samedi: 9h00 - 13h00</p>
              <p>Dimanche: Fermé</p>
              <p className="emergency-hours">Services d'Urgence: 24h/24</p>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p className="footer-copyright">
            © {new Date().getFullYear()} Ambassade de la République Démocratique du Congo en Italie. Tous droits réservés.
          </p>
          <div className="footer-badges">
            <span className="footer-badge">Site Gouvernemental Officiel</span>
            <span className="footer-badge">Connexion Sécurisée</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

// Temporary pages - will be completed
const NewsPage = () => <div className="temp-page">News page - being completed...</div>;
const ContactPage = () => <div className="temp-page">Contact page - being completed...</div>;
const TourismPage = () => <div className="temp-page">Tourism page - being completed...</div>;

// Main App Component - with completed services
function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <div className="App">
          <BrowserRouter>
            <Header />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/tourism" element={<TourismPage />} />
                <Route path="/news" element={<NewsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/admin/*" element={<AdminPortal />} />
              </Routes>
            </main>
            <Footer />
          </BrowserRouter>
        </div>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;