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
  MapPinIcon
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
    tourismSubtitle: "Une terre de merveilles naturelles et de patrimoine culturel riche",
    
    // News
    newsTitle: "Dernières Nouvelles et Annonces",
    newsSubtitle: "Restez informé des dernières nouvelles de l'ambassade et des annonces importantes",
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
    department: "Department",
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

// Enhanced Home Page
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
      
      // Mock stats for now
      setStats({
        servicesProvided: 2847,
        citizensAssisted: 1256,
        emergencySupport: "24/7",
        yearsOfService: "65+"
      });
    } catch (error) {
      console.error('Error fetching home data:', error);
    }
  };
  
  const ambassadorContent = embassyContent.find(content => content.section === 'ambassador');
  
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
      
      {/* Ambassador Section */}
      {ambassadorContent && (
        <section className="ambassador-section">
          <div className="container mx-auto px-4">
            <div className="ambassador-content">
              <div className="ambassador-text">
                <h2 className="section-title">{ambassadorContent.title}</h2>
                <p className="ambassador-message">{ambassadorContent.content}</p>
                <div className="ambassador-quote">
                  <blockquote>
                    "Nous sommes déterminés à servir notre communauté avec excellence et à renforcer les liens entre nos deux nations."
                  </blockquote>
                </div>
              </div>
              <div className="ambassador-image">
                <img 
                  src={ambassadorContent.images[0] || "https://images.unsplash.com/photo-1736501964857-842b7e226342?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzh8MHwxfHNlYXJjaHwxfHxhbWJhc3NhZG9yJTIwb2ZmaWNpYWx8ZW58MHx8fHwxNzU1NjgxMDk4fDA&ixlib=rb-4.1.0&q=85"}
                  alt="Son Excellence l'Ambassadeur"
                  className="ambassador-photo"
                />
              </div>
            </div>
          </div>
        </section>
      )}
      
      {/* Embassy Activities Section */}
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
                  Rencontres officielles avec les autorités italiennes pour renforcer la coopération bilatérale.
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
                  Organisation d'événements culturels pour la diaspora congolaise en Italie.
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
                  Assistance quotidienne aux citoyens pour tous leurs besoins administratifs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Featured Services */}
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
      
      {/* Latest News */}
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
                    {article.excerpt || article.content.substring(0, 120) + '...'}
                  </CardDescription>
                  <Link to={`/news/${article.slug}`}>
                    <Button variant="ghost" className="read-more-button">
                      {t('readMore')}
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {news.length === 0 && (
            <div className="empty-state">
              <Newspaper className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune Actualité</h3>
              <p className="text-gray-600">Aucune actualité n'est disponible pour le moment.</p>
            </div>
          )}
          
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

// Enhanced Tourism Page
const TourismPage = () => {
  const { t, language } = useLanguage();
  const [attractions, setAttractions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  
  // Default tourism data with enhanced content
  const defaultAttractions = [
    {
      id: "wildlife-virunga",
      title: "Parc National des Virunga",
      description: "L'un des parcs les plus anciens d'Afrique, abritant des gorilles de montagne et une biodiversité exceptionnelle.",
      location: "Province du Nord-Kivu",
      category: "wildlife",
      images: [
        "https://images.unsplash.com/photo-1570053169349-698e2ccc7b1a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHwzfHxjb25nbyUyMHdpbGRsaWZlfGVufDB8fHx8MTc1NTY4MTEzNHww&ixlib=rb-4.1.0&q=85",
        "https://images.unsplash.com/photo-1593377365393-d18217d09b03?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHw0fHxjb25nbyUyMHdpbGRsaWZlfGVufDB8fHx8MTc1NTY4MTEzNHww&ixlib=rb-4.1.0&q=85"
      ],
      featured: true
    },
    {
      id: "landscapes-congo",
      title: "Paysages du Congo",
      description: "Des savanes aux forêts tropicales, découvrez la diversité des paysages congolais.",
      location: "Diverses provinces",
      category: "nature",
      images: [
        "https://images.unsplash.com/photo-1614531341773-3bff8b7cb3fc?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwbmF0dXJlfGVufDB8fHx8MTc1NTY4MTE1NXww&ixlib=rb-4.1.0&q=85",
        "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njd8MHwxfHNlYXJjaHwyfHxhZnJpY2FuJTIwbmF0dXJlfGVufDB8fHx8MTc1NTY4MTE1NXww&ixlib=rb-4.1.0&q=85"
      ],
      featured: true
    },
    {
      id: "safari-congo",
      title: "Safari au Congo",
      description: "Observez les éléphants, girafes et autres animaux sauvages dans leur habitat naturel.",
      location: "Parcs nationaux",
      category: "wildlife",
      images: [
        "https://images.pexels.com/photos/33499306/pexels-photo-33499306.jpeg",
        "https://images.pexels.com/photos/1233286/pexels-photo-1233286.jpeg"
      ],
      featured: false
    },
    {
      id: "markets-congo",
      title: "Marchés Locaux",
      description: "Découvrez la culture congolaise à travers ses marchés colorés et ses produits locaux.",
      location: "Kinshasa, Lubumbashi",
      category: "culture",
      images: [
        "https://images.unsplash.com/photo-1687422809617-a7d97879b3b0?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwbWFya2V0fGVufDB8fHx8MTc1NTY4MTE2Mnww&ixlib=rb-4.1.0&q=85"
      ],
      featured: false
    }
  ];
  
  useEffect(() => {
    fetchAttractions();
  }, [language, selectedCategory]);
  
  const fetchAttractions = async () => {
    try {
      // For now, use default data since API might not have tourism data yet
      const filteredAttractions = selectedCategory === 'all' 
        ? defaultAttractions 
        : defaultAttractions.filter(attr => attr.category === selectedCategory);
      
      setAttractions(filteredAttractions);
    } catch (error) {
      console.error('Error fetching attractions:', error);
      setAttractions(defaultAttractions);
    } finally {
      setIsLoading(false);
    }
  };
  
  const categories = [
    { id: 'all', name: 'Tout', icon: Globe },
    { id: 'wildlife', name: 'Faune', icon: TreePine },
    { id: 'nature', name: 'Nature', icon: Mountain },
    { id: 'culture', name: 'Culture', icon: Users },
    { id: 'adventure', name: 'Aventure', icon: Plane }
  ];
  
  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>{t('loading')}</p>
      </div>
    );
  }
  
  return (
    <div className="tourism-page">
      <div className="tourism-hero">
        <div className="tourism-hero-background">
          <img 
            src="https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njd8MHwxfHNlYXJjaHwzfHxhZnJpY2FuJTIwbmF0dXJlfGVufDB8fHx8MTc1NTY4MTE1NXww&ixlib=rb-4.1.0&q=85"
            alt="Congo Tourism"
            className="tourism-hero-image"
          />
          <div className="tourism-hero-overlay"></div>
        </div>
        
        <div className="tourism-hero-content">
          <div className="container mx-auto px-4">
            <h1 className="tourism-hero-title">{t('tourismTitle')}</h1>
            <p className="tourism-hero-subtitle">{t('tourismSubtitle')}</p>
            <p className="tourism-hero-description">
              Explorez les merveilles de la République Démocratique du Congo : faune extraordinaire, 
              paysages à couper le souffle, patrimoine culturel riche et aventures inoubliables.
            </p>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-12">
        {/* Category Filter */}
        <div className="tourism-filters">
          <div className="filter-categories">
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  className="category-filter-button"
                  onClick={() => setSelectedCategory(category.id)}
                >
                  <IconComponent className="h-4 w-4 mr-2" />
                  {category.name}
                </Button>
              );
            })}
          </div>
        </div>
        
        {/* Tourism Attractions Grid */}
        <div className="attractions-grid">
          {attractions.map((attraction) => (
            <Card key={attraction.id} className="attraction-card">
              <div className="attraction-images">
                <div className="attraction-main-image">
                  <img 
                    src={attraction.images[0]} 
                    alt={attraction.title}
                    className="attraction-img"
                  />
                  {attraction.featured && (
                    <Badge className="featured-badge">
                      <Star className="h-3 w-3 mr-1" />
                      Recommandé
                    </Badge>
                  )}
                </div>
                {attraction.images.length > 1 && (
                  <div className="attraction-gallery">
                    {attraction.images.slice(1, 3).map((image, index) => (
                      <img 
                        key={index}
                        src={image} 
                        alt={`${attraction.title} ${index + 2}`}
                        className="gallery-img"
                      />
                    ))}
                    {attraction.images.length > 3 && (
                      <div className="gallery-more">
                        +{attraction.images.length - 3}
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <CardHeader>
                <div className="attraction-header">
                  <CardTitle className="attraction-title">{attraction.title}</CardTitle>
                  <div className="attraction-location">
                    <MapPinIcon className="h-4 w-4 text-embassy-blue mr-1" />
                    {attraction.location}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <CardDescription className="attraction-description">
                  {attraction.description}
                </CardDescription>
                
                <div className="attraction-actions">
                  <Button className="explore-button">
                    <Eye className="mr-2 h-4 w-4" />
                    Explorer
                  </Button>
                  <Button variant="outline" className="info-button">
                    <MapPin className="mr-2 h-4 w-4" />
                    Localisation
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        {attractions.length === 0 && (
          <div className="empty-state">
            <Mountain className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune Attraction</h3>
            <p className="text-gray-600">Aucune attraction touristique n'est disponible pour cette catégorie.</p>
          </div>
        )}
        
        {/* Tourism Info Section */}
        <section className="tourism-info">
          <div className="tourism-info-grid">
            <Card className="info-card">
              <CardHeader>
                <CardTitle className="info-title">
                  <Plane className="h-6 w-6 mr-2 text-embassy-blue" />
                  Comment Voyager
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="info-list">
                  <li>Vol international vers Kinshasa (N'djili)</li>
                  <li>Visa touristique requis</li>
                  <li>Vaccination contre la fièvre jaune obligatoire</li>
                  <li>Meilleure période : Mai à Septembre</li>
                </ul>
              </CardContent>
            </Card>
            
            <Card className="info-card">
              <CardHeader>
                <CardTitle className="info-title">
                  <Heart className="h-6 w-6 mr-2 text-embassy-red" />
                  Expériences Uniques
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="info-list">
                  <li>Trekking avec les gorilles de montagne</li>
                  <li>Safari dans les parcs nationaux</li>
                  <li>Découverte des chutes d'eau spectaculaires</li>
                  <li>Art et artisanat local</li>
                </ul>
              </CardContent>
            </Card>
            
            <Card className="info-card">
              <CardHeader>
                <CardTitle className="info-title">
                  <Shield className="h-6 w-6 mr-2 text-embassy-gold" />
                  Sécurité & Conseils
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="info-list">
                  <li>Voyager avec un guide local</li>
                  <li>Assurance voyage recommandée</li>
                  <li>Respecter la faune et la flore</li>
                  <li>S'informer sur les conditions locales</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
};

// Continue with other pages and admin portal in the next part...
// Due to length constraints, I'll provide the rest in separate updates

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

// Main App Component - Basic routing for now, will add other pages in next update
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
                <Route path="/tourism" element={<TourismPage />} />
                <Route path="/services" element={<div className="coming-soon">Services Page - Coming Soon</div>} />
                <Route path="/news" element={<div className="coming-soon">News Page - Coming Soon</div>} />
                <Route path="/contact" element={<div className="coming-soon">Contact Page - Coming Soon</div>} />
                <Route path="/admin/*" element={<div className="coming-soon">Admin Portal - Coming Soon</div>} />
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