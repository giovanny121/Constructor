import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './App.css';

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
  Trash2
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Contexts
const AuthContext = createContext();
const LanguageContext = createContext();

// Language translations (expanded)
const translations = {
  en: {
    // Navigation
    home: "Home",
    services: "Services", 
    appointments: "Appointments",
    news: "News",
    contact: "Contact",
    about: "About",
    admin: "Admin Portal",
    
    // Home
    welcomeTitle: "Embassy of the Democratic Republic of Congo",
    welcomeSubtitle: "Official Diplomatic Mission in Italy",
    welcomeDescription: "Serving Congolese citizens and fostering diplomatic relations between the Democratic Republic of Congo and Italy since 1960.",
    
    // Services
    servicesTitle: "Consular Services",
    servicesSubtitle: "Professional diplomatic services for citizens and visitors",
    requestService: "Request Service",
    learnMore: "Learn More",
    
    // News
    newsTitle: "Latest News & Announcements", 
    newsSubtitle: "Stay updated with the latest embassy news and important announcements",
    readMore: "Read More",
    
    // Contact
    contactTitle: "Contact Embassy",
    contactSubtitle: "Get in touch with our consular team",
    
    // Common
    submit: "Submit",
    cancel: "Cancel",
    save: "Save",
    edit: "Edit",
    delete: "Delete",
    loading: "Loading...",
    search: "Search",
    filter: "Filter"
  },
  fr: {
    // Navigation
    home: "Accueil",
    services: "Services",
    appointments: "Rendez-vous", 
    news: "Actualités",
    contact: "Contact",
    about: "À Propos",
    admin: "Portail Admin",
    
    // Home
    welcomeTitle: "Ambassade de la République Démocratique du Congo",
    welcomeSubtitle: "Mission Diplomatique Officielle en Italie",
    welcomeDescription: "Au service des citoyens congolais et favorisant les relations diplomatiques entre la République Démocratique du Congo et l'Italie depuis 1960.",
    
    // Services
    servicesTitle: "Services Consulaires",
    servicesSubtitle: "Services diplomatiques professionnels pour les citoyens et visiteurs",
    requestService: "Demander un Service",
    learnMore: "En Savoir Plus",
    
    // News
    newsTitle: "Dernières Nouvelles et Annonces",
    newsSubtitle: "Restez informé des dernières nouvelles de l'ambassade et des annonces importantes",
    readMore: "Lire Plus",
    
    // Contact
    contactTitle: "Contacter l'Ambassade", 
    contactSubtitle: "Contactez notre équipe consulaire",
    
    // Common
    submit: "Soumettre",
    cancel: "Annuler",
    save: "Sauvegarder",
    edit: "Modifier",
    delete: "Supprimer",
    loading: "Chargement...",
    search: "Rechercher",
    filter: "Filtrer"
  },
  it: {
    // Navigation
    home: "Home",
    services: "Servizi",
    appointments: "Appuntamenti",
    news: "Notizie", 
    contact: "Contatto",
    about: "Chi Siamo",
    admin: "Portale Admin",
    
    // Home
    welcomeTitle: "Ambasciata della Repubblica Democratica del Congo",
    welcomeSubtitle: "Missione Diplomatica Ufficiale in Italia",
    welcomeDescription: "Al servizio dei cittadini congolesi e promuovendo le relazioni diplomatiche tra la Repubblica Democratica del Congo e l'Italia dal 1960.",
    
    // Services
    servicesTitle: "Servizi Consolari",
    servicesSubtitle: "Servizi diplomatici professionali per cittadini e visitatori",
    requestService: "Richiedi Servizio", 
    learnMore: "Scopri di Più",
    
    // News
    newsTitle: "Ultime Notizie e Annunci",
    newsSubtitle: "Rimani aggiornato con le ultime notizie dell'ambasciata e annunci importanti",
    readMore: "Leggi di Più",
    
    // Contact
    contactTitle: "Contatta l'Ambasciata",
    contactSubtitle: "Contatta il nostro team consolare",
    
    // Common
    submit: "Invia",
    cancel: "Annulla", 
    save: "Salva",
    edit: "Modifica",
    delete: "Elimina",
    loading: "Caricamento...",
    search: "Cerca",
    filter: "Filtra"
  }
};

// Providers
const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  
  const t = (key) => {
    return translations[language][key] || key;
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

// Header Component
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
                alt="Congo Flag" 
                className="h-12 w-18 object-cover rounded-md shadow-lg"
              />
            </div>
            <div className="embassy-title">
              <h1 className="text-xl font-bold text-embassy-blue">Embassy of DRC</h1>
              <p className="text-sm text-gray-600">República Democrática del Congo</p>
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
                <SelectItem value="en">🇺🇸 EN</SelectItem>
                <SelectItem value="fr">🇫🇷 FR</SelectItem>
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

// Home Page
const HomePage = () => {
  const { t } = useLanguage();
  const [services, setServices] = useState([]);
  const [news, setNews] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  
  useEffect(() => {
    fetchHomeData();
  }, []);
  
  const fetchHomeData = async () => {
    try {
      const [servicesRes, newsRes, analyticsRes] = await Promise.all([
        axios.get(`${API}/services`),
        axios.get(`${API}/news?limit=3`),
        axios.get(`${API}/analytics/overview`)
      ]);
      
      setServices(servicesRes.data.slice(0, 4));
      setNews(newsRes.data);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error('Error fetching home data:', error);
    }
  };
  
  return (
    <div className="homepage">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background">
          <img 
            src="https://images.unsplash.com/photo-1573181759662-1c146525b21f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwxfHxnb3Zlcm5tZW50JTIwYnVpbGRpbmd8ZW58MHx8fHwxNzU1Njc3ODgwfDA&ixlib=rb-4.1.0&q=85"
            alt="Embassy Building"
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
                    Emergency Contact
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Stats Section */}
      {analytics && (
        <section className="stats-section">
          <div className="container mx-auto px-4">
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">
                  <FileText className="h-8 w-8" />
                </div>
                <div className="stat-content">
                  <div className="stat-number">{analytics.service_requests.total}</div>
                  <div className="stat-label">Services Provided</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <Users className="h-8 w-8" />
                </div>
                <div className="stat-content">
                  <div className="stat-number">{analytics.contacts.total}</div>
                  <div className="stat-label">Citizens Assisted</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <Clock className="h-8 w-8" />
                </div>
                <div className="stat-content">
                  <div className="stat-number">24/7</div>
                  <div className="stat-label">Emergency Support</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <Star className="h-8 w-8" />
                </div>
                <div className="stat-content">
                  <div className="stat-number">65+</div>
                  <div className="stat-label">Years of Service</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
      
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
                  <Link to={`/services/${service.id}`}>
                    <Button className="service-button">
                      {t('learnMore')}
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="section-footer">
            <Link to="/services">
              <Button size="lg" variant="outline" className="view-all-button">
                View All Services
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
                <CardHeader>
                  <div className="news-meta">
                    <Badge variant="outline" className="news-category">
                      {article.category}
                    </Badge>
                    <span className="news-date">
                      {new Date(article.created_at).toLocaleDateString()}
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
          
          <div className="section-footer">
            <Link to="/news">
              <Button size="lg" variant="outline" className="view-all-button">
                View All News
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
      
      {/* Modern Congo Section */}
      <section className="modern-congo">
        <div className="container mx-auto px-4">
          <div className="congo-content">
            <div className="congo-text">
              <h2 className="congo-title">Modern Democratic Republic of Congo</h2>
              <p className="congo-description">
                Experience the vibrant culture, growing economy, and natural beauty of the Democratic Republic of Congo. 
                From bustling business districts to rich cultural heritage, Congo is emerging as a key player in Africa's future.
              </p>
              <div className="congo-highlights">
                <div className="highlight-item">
                  <TrendingUp className="h-5 w-5 text-embassy-gold" />
                  <span>Growing Economy</span>
                </div>
                <div className="highlight-item">
                  <Globe className="h-5 w-5 text-embassy-gold" />
                  <span>International Partnerships</span>
                </div>
                <div className="highlight-item">
                  <Users className="h-5 w-5 text-embassy-gold" />
                  <span>Rich Cultural Heritage</span>
                </div>
              </div>
            </div>
            <div className="congo-images">
              <div className="congo-image-grid">
                <img 
                  src="https://images.unsplash.com/photo-1614075565833-7d31bb969f71?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHwyfHxtb2Rlcm4lMjBhZnJpY2F8ZW58MHx8fHwxNzU1Njc3OTQyfDA&ixlib=rb-4.1.0&q=85"
                  alt="Modern African City"
                  className="congo-img large"
                />
                <img 
                  src="https://images.unsplash.com/photo-1540492070870-891ac4f02e99?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1NzZ8MHwxfHNlYXJjaHwyfHxsdXh1cnklMjBidXNpbmVzc3xlbnwwfHx8fDE3NTU2Nzc5NDh8MA&ixlib=rb-4.1.0&q=85"
                  alt="Business District"
                  className="congo-img small"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

// Services Page
const ServicesPage = () => {
  const { t } = useLanguage();
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    fetchServices();
  }, []);
  
  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API}/services`);
      setServices(response.data);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setIsLoading(false);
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
        <div className="container mx-auto px-4">
          <h1 className="page-title">{t('servicesTitle')}</h1>
          <p className="page-subtitle">{t('servicesSubtitle')}</p>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-12">
        <div className="services-layout">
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
                      <h4 className="detail-title">Processing Time</h4>
                      <Badge variant="secondary" className="processing-badge">
                        <Clock className="h-4 w-4 mr-1" />
                        {service.processing_time}
                      </Badge>
                    </div>
                    
                    <div className="service-detail-section">
                      <h4 className="detail-title">Fees</h4>
                      <div className="fees-list">
                        {Object.entries(service.fees || {}).map(([type, fee]) => (
                          <span key={type} className="fee-item">
                            {type}: {fee}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="service-detail-section full-width">
                      <h4 className="detail-title">Requirements</h4>
                      <ul className="requirements-list">
                        {service.requirements.map((req, index) => (
                          <li key={index} className="requirement-item">
                            <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    {service.documents && service.documents.length > 0 && (
                      <div className="service-detail-section full-width">
                        <h4 className="detail-title">Download Forms</h4>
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
                    <Button className="request-service-button">
                      {t('requestService')}
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                    <Button variant="outline" className="contact-button">
                      <MessageSquare className="mr-2 h-4 w-4" />
                      Ask Questions
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// News Page
const NewsPage = () => {
  const { t, language } = useLanguage();
  const [news, setNews] = useState([]);
  const [categories, setCategories] = useState(['all']);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    fetchNews();
  }, [language, selectedCategory]);
  
  const fetchNews = async () => {
    try {
      const category = selectedCategory === 'all' ? '' : selectedCategory;
      const response = await axios.get(`${API}/news?language=${language}&category=${category}&limit=20`);
      setNews(response.data);
      
      // Extract unique categories
      const uniqueCategories = ['all', ...new Set(response.data.map(article => article.category))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Error fetching news:', error);
    } finally {
      setIsLoading(false);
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
    <div className="news-page">
      <div className="page-header">
        <div className="container mx-auto px-4">
          <h1 className="page-title">{t('newsTitle')}</h1>
          <p className="page-subtitle">{t('newsSubtitle')}</p>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-12">
        {/* Category Filter */}
        <div className="news-filters">
          <div className="filter-tabs">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                className="filter-button"
                onClick={() => setSelectedCategory(category)}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </Button>
            ))}
          </div>
        </div>
        
        {/* News Grid */}
        <div className="news-grid-full">
          {news.map((article) => (
            <Card key={article.id} className="news-card-detailed">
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
                <div className="news-meta-detailed">
                  <Badge variant="outline" className="news-category-badge">
                    {article.category}
                  </Badge>
                  <div className="news-date-views">
                    <span className="news-date">
                      {new Date(article.created_at).toLocaleDateString()}
                    </span>
                    {article.views > 0 && (
                      <span className="news-views">
                        <Eye className="h-4 w-4 mr-1" />
                        {article.views}
                      </span>
                    )}
                  </div>
                </div>
                <CardTitle className="news-title-detailed">{article.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="news-content-preview">
                  {article.excerpt || article.content.substring(0, 200) + '...'}
                </CardDescription>
                <div className="news-tags">
                  {article.tags && article.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="news-tag">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <div className="news-actions">
                  <Link to={`/news/${article.slug || article.id}`}>
                    <Button className="read-article-button">
                      {t('readMore')}
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <span className="article-author">by {article.author}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        {news.length === 0 && (
          <div className="empty-state">
            <Newspaper className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No News Articles</h3>
            <p className="text-gray-600">No news articles are available at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Contact Page
const ContactPage = () => {
  const { t } = useLanguage();
  const [contactForm, setContactForm] = useState({
    type: 'general',
    full_name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    department: 'general',
    priority: 'normal'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await axios.post(`${API}/contact`, contactForm);
      setSubmitMessage(`Message sent successfully! Reference: ${response.data.reference_number}`);
      setContactForm({
        type: 'general',
        full_name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        department: 'general',
        priority: 'normal'
      });
    } catch (error) {
      setSubmitMessage('Error sending message. Please try again.');
    }
    
    setIsSubmitting(false);
  };
  
  return (
    <div className="contact-page">
      <div className="page-header">
        <div className="container mx-auto px-4">
          <h1 className="page-title">{t('contactTitle')}</h1>
          <p className="page-subtitle">{t('contactSubtitle')}</p>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-12">
        <div className="contact-layout">
          {/* Contact Information */}
          <div className="contact-info">
            <Card className="contact-info-card">
              <CardHeader>
                <CardTitle>Embassy Information</CardTitle>
              </CardHeader>
              <CardContent className="contact-details">
                <div className="contact-item">
                  <MapPin className="h-6 w-6 text-embassy-blue" />
                  <div>
                    <h4 className="contact-label">Address</h4>
                    <p className="contact-value">
                      Via di Villa San Filippo, 8<br />
                      00162 Roma, Italy
                    </p>
                  </div>
                </div>
                
                <div className="contact-item">
                  <Phone className="h-6 w-6 text-embassy-blue" />
                  <div>
                    <h4 className="contact-label">Phone</h4>
                    <p className="contact-value">+39 06 8540 2341</p>
                    <p className="emergency-contact">Emergency: +39 342 123 4567</p>
                  </div>
                </div>
                
                <div className="contact-item">
                  <Mail className="h-6 w-6 text-embassy-blue" />
                  <div>
                    <h4 className="contact-label">Email</h4>
                    <p className="contact-value">info@embassy-drc.it</p>
                    <p className="contact-value">consular@embassy-drc.it</p>
                  </div>
                </div>
                
                <div className="contact-item">
                  <Clock className="h-6 w-6 text-embassy-blue" />
                  <div>
                    <h4 className="contact-label">Opening Hours</h4>
                    <p className="contact-value">
                      Monday - Friday: 9:00 AM - 5:00 PM<br />
                      Saturday: 9:00 AM - 1:00 PM<br />
                      Sunday: Closed
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Map Placeholder */}
            <Card className="map-card">
              <CardContent className="p-0">
                <div className="map-placeholder">
                  <MapPin className="h-12 w-12 text-embassy-blue mb-2" />
                  <p className="text-sm text-gray-600">Interactive Map</p>
                  <p className="text-xs text-gray-500">Embassy Location in Rome</p>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Contact Form */}
          <div className="contact-form-section">
            <Card className="contact-form-card">
              <CardHeader>
                <CardTitle>Send us a Message</CardTitle>
                <CardDescription>
                  Fill out the form below and we'll respond within 24-48 hours
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="contact-form">
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Message Type</label>
                      <Select 
                        value={contactForm.type} 
                        onValueChange={(value) => setContactForm(prev => ({...prev, type: value}))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">General Inquiry</SelectItem>
                          <SelectItem value="complaint">Complaint</SelectItem>
                          <SelectItem value="suggestion">Suggestion</SelectItem>
                          <SelectItem value="business">Business Inquiry</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label">Priority</label>
                      <Select 
                        value={contactForm.priority} 
                        onValueChange={(value) => setContactForm(prev => ({...prev, priority: value}))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="urgent">Urgent</SelectItem>
                          <SelectItem value="high">High Priority</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <Input
                        required
                        value={contactForm.full_name}
                        onChange={(e) => setContactForm(prev => ({...prev, full_name: e.target.value}))}
                        placeholder="Enter your full name"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label">Email *</label>
                      <Input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm(prev => ({...prev, email: e.target.value}))}
                        placeholder="Enter your email"
                      />
                    </div>
                  </div>
                  
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Phone</label>
                      <Input
                        value={contactForm.phone}
                        onChange={(e) => setContactForm(prev => ({...prev, phone: e.target.value}))}
                        placeholder="Enter your phone number"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label">Department</label>
                      <Select 
                        value={contactForm.department} 
                        onValueChange={(value) => setContactForm(prev => ({...prev, department: value}))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">General</SelectItem>
                          <SelectItem value="consular">Consular Services</SelectItem>
                          <SelectItem value="visa">Visa Department</SelectItem>
                          <SelectItem value="business">Business Affairs</SelectItem>
                          <SelectItem value="cultural">Cultural Affairs</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Subject *</label>
                    <Input
                      required
                      value={contactForm.subject}
                      onChange={(e) => setContactForm(prev => ({...prev, subject: e.target.value}))}
                      placeholder="Enter message subject"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Message *</label>
                    <Textarea
                      required
                      rows={6}
                      value={contactForm.message}
                      onChange={(e) => setContactForm(prev => ({...prev, message: e.target.value}))}
                      placeholder="Enter your message..."
                    />
                  </div>
                  
                  <Button
                    type="submit"
                    className="submit-button"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="loading-spinner-small"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <Mail className="mr-2 h-4 w-4" />
                        {t('submit')}
                      </>
                    )}
                  </Button>
                  
                  {submitMessage && (
                    <div className={`form-message ${submitMessage.includes('successfully') ? 'success' : 'error'}`}>
                      {submitMessage}
                    </div>
                  )}
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

// Admin Components will be added in next part due to length...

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
                alt="Congo Flag" 
                className="h-10 w-15 object-cover rounded"
              />
              <div>
                <h3 className="footer-title">Embassy of DRC</h3>
                <p className="footer-subtitle">Italy</p>
              </div>
            </div>
            <p className="footer-description">
              Official diplomatic mission of the Democratic Republic of Congo in Italy, 
              serving our citizens and fostering international relations since 1960.
            </p>
          </div>
          
          <div className="footer-section">
            <h4 className="footer-heading">Contact Information</h4>
            <div className="footer-contact">
              <p>Via di Villa San Filippo, 8</p>
              <p>00162 Roma, Italy</p>
              <p>Phone: +39 06 8540 2341</p>
              <p>Email: info@embassy-drc.it</p>
              <p className="emergency">Emergency: +39 342 123 4567</p>
            </div>
          </div>
          
          <div className="footer-section">
            <h4 className="footer-heading">Quick Links</h4>
            <div className="footer-links">
              <Link to="/services">Services</Link>
              <Link to="/news">News</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/admin">Admin Portal</Link>
            </div>
          </div>
          
          <div className="footer-section">
            <h4 className="footer-heading">Office Hours</h4>
            <div className="footer-hours">
              <p>Monday - Friday: 9:00 AM - 5:00 PM</p>
              <p>Saturday: 9:00 AM - 1:00 PM</p>
              <p>Sunday: Closed</p>
              <p className="emergency-hours">Emergency Services: 24/7</p>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p className="footer-copyright">
            © {new Date().getFullYear()} Embassy of the Democratic Republic of Congo in Italy. All rights reserved.
          </p>
          <div className="footer-badges">
            <span className="footer-badge">Official Government Website</span>
            <span className="footer-badge">Secure Connection</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

// Main App Component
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
                <Route path="/news" element={<NewsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/admin/*" element={<div>Admin Panel - Coming in next update</div>} />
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