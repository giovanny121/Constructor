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
// const AuthContext = createContext();
// const LanguageContext = createContext();
import { LanguageContext } from './contexts/LanguageContext';
const AuthContext = createContext();

// Enhanced French-first translations
const translations = {
  fr: {
    home: "Accueil",
    services: "Services",
    tourism: "Tourisme",
    news: "Actualités",
    contact: "Contact",
    admin: "Administration"
  },
  en: {
    home: "Home",
    services: "Services", 
    tourism: "Tourism",
    news: "News",
    contact: "Contact",
    admin: "Administration"
  },
  it: {
    home: "Home",
    services: "Servizi",
    tourism: "Turismo", 
    news: "Notizie",
    contact: "Contatto",
    admin: "Amministrazione"
  }
};

// Providers
const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => localStorage.getItem('siteLanguage') || 'fr');
  
  useEffect(() => {
    localStorage.setItem('siteLanguage', language);
  }, [language]);

  const t = (key) => {
    return (translations[language] && translations[language][key]) || (translations['fr'] && translations['fr'][key]) || key;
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
  const context = React.useContext(LanguageContext);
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
              className={`nav-link ${location.pathname.startsWith('/news') ? 'active' : ''}`}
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
                Accueil
              </Link>
              <Link to="/services" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
                <Building className="h-4 w-4" />
                Services
              </Link>
              <Link to="/tourism" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
                <Mountain className="h-4 w-4" />
                Tourisme
              </Link>
              <Link to="/news" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
                <Newspaper className="h-4 w-4" />
                Actualités
              </Link>
              <Link to="/contact" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
                <MessageSquare className="h-4 w-4" />
                Contact
              </Link>
              <Link to="/admin" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>
                <Settings className="h-4 w-4" />
                Administration
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

// HomePage Component
const HomePage = () => {
const HomeHeroFromMedia = () => {
  const [heroUrl, setHeroUrl] = React.useState(null);
  React.useEffect(() => {
    const loadHero = async () => {
      try {
        const res = await axios.get(`${API}/media?album=home_hero&file_type=image`);
        const list = res.data || [];
        const featured = list.find(i => i.featured) || list[0];
        setHeroUrl(featured ? (featured.file_url.startsWith('http') ? featured.file_url : `${BACKEND_URL}${featured.file_url}`) : null);
      } catch (e) {
        setHeroUrl(null);
      }
    };
    loadHero();
  }, []);
  if (!heroUrl) return null;
  return (
    <img src={heroUrl} alt="Bannière Accueil" className="hero-image" />
  );
};

  const { language, t } = useLanguage();
  
  return (
    <div className="homepage">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background">
          <HomeHeroFromMedia />
        </div>
        <div className="hero-overlay" />
        <div className="container mx-auto px-4">
          <div className="hero-content">
            <div className="hero-text">
              <h1 className="hero-title">Ambassade de la République Démocratique du Congo</h1>
              <p className="hero-subtitle">Votre partenaire diplomatique en Italie</p>
              <p className="hero-description">
                Nous offrons des services consulaires complets pour les citoyens congolais et facilitons les relations diplomatiques entre la RDC et l'Italie.
              </p>
              <div className="hero-actions">
                <Link to="/services">
                  <Button className="primary-button">
                    <Briefcase className="h-5 w-5 mr-2" />
                    Nos Services
                  </Button>
                </Link>
                <Link to="/contact">
                  <Button className="secondary-button">
                    <MessageSquare className="h-5 w-5 mr-2" />
                    Nous Contacter
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container mx-auto px-4">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <Users className="h-8 w-8" />
              </div>
              <div>
                <div className="stat-number">15,000+</div>
                <div className="stat-label">Citoyens assistés</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FileText className="h-8 w-8" />
              </div>
              <div>
                <div className="stat-number">5,000+</div>
                <div className="stat-label">Documents traités</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <Globe className="h-8 w-8" />
              </div>
              <div>
                <div className="stat-number">50+</div>
                <div className="stat-label">Partenariats</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <Shield className="h-8 w-8" />
              </div>
              <div>
                <div className="stat-number">24/7</div>
                <div className="stat-label">Assistance d'urgence</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Services */}
      <section className="featured-services">
        <div className="container mx-auto px-4">
          <div className="section-header">
            <h2 className="section-title">Services Principaux</h2>
            <p className="section-subtitle">
              Découvrez nos services consulaires et administratifs
            </p>
          </div>
          
          <div className="services-grid">
            <Card className="service-card">
              <CardHeader>
                <div className="service-icon">
                  <IdCard className="h-8 w-8" />
                </div>
                <CardTitle className="service-title">Passeports & Visas</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="service-description">
                  Renouvellement de passeports congolais et demandes de visas pour l'Italie
                </CardDescription>
                <div className="service-details">
                  <Badge className="processing-time">
                    <Clock className="h-4 w-4 mr-1" />
                    5-10 jours
                  </Badge>
                </div>
                <Button className="service-button">
                  Demander un Service
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            <Card className="service-card">
              <CardHeader>
                <div className="service-icon">
                  <FileText className="h-8 w-8" />
                </div>
                <CardTitle className="service-title">Légalisation</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="service-description">
                  Légalisation de documents officiels et certification d'actes
                </CardDescription>
                <div className="service-details">
                  <Badge className="processing-time">
                    <Clock className="h-4 w-4 mr-1" />
                    3-5 jours
                  </Badge>
                </div>
                <Button className="service-button">
                  Demander un Service
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            <Card className="service-card">
              <CardHeader>
                <div className="service-icon">
                  <Users className="h-8 w-8" />
                </div>
                <CardTitle className="service-title">État Civil</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="service-description">
                  Actes de naissance, mariage, décès et autres documents d'état civil
                </CardDescription>
                <div className="service-details">
                  <Badge className="processing-time">
                    <Clock className="h-4 w-4 mr-1" />
                    7-14 jours
                  </Badge>
                </div>
                <Button className="service-button">
                  Demander un Service
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="section-footer">
            <Link to="/services">
              <Button className="view-all-button">
                Voir Tous les Services
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

// ServicesPage Component
const ServicesPage = () => {
  const { language, t } = useLanguage();
  
  const services = [
    {
      id: 1,
      title: "Passeports Congolais",
      description: "Délivrance et renouvellement de passeports pour les citoyens congolais",
      icon: "passport",
      processing_time: "5-10 jours ouvrables",
      requirements: [
        "Ancien passeport (si renouvellement)",
        "Acte de naissance légalisé",
        "2 photos d'identité récentes",
        "Justificatif de domicile"
      ],
      fees: {
        new: "€120",
        renewal: "€100"
      }
    },
    {
      id: 2,
      title: "Légalisation de Documents",
      description: "Légalisation d'actes et documents officiels congolais",
      icon: "document",
      processing_time: "3-5 jours ouvrables",
      requirements: [
        "Document original",
        "Copie certifiée conforme",
        "Pièce d'identité",
        "Formulaire de demande"
      ],
      fees: {
        standard: "€25",
        urgent: "€50"
      }
    },
    {
      id: 3,
      title: "Actes d'État Civil",
      description: "Délivrance d'actes de naissance, mariage, décès",
      icon: "certificate",
      processing_time: "7-14 jours ouvrables",
      requirements: [
        "Demande écrite motivée",
        "Pièce d'identité du demandeur",
        "Justificatif de lien de parenté",
        "Frais de dossier"
      ],
      fees: {
        birth: "€30",
        marriage: "€35",
        death: "€30"
      }
    }
  ];

  return (
    <div className="services-page">
      <div className="page-header">
        <h1 className="page-title">Services Consulaires</h1>
        <p className="page-subtitle">
          Services officiels de l'Ambassade de la RDC en Italie
        </p>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="services-grid-full">
          {services.map((service) => (
            <Card key={service.id} className="service-card-detailed">
              <CardHeader>
                <div className="service-header">
                  <div className="service-icon-large">
                    <FileText className="h-12 w-12" />
                  </div>
                  <div>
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
                    <h4 className="detail-title">Délai de traitement</h4>
                    <Badge className="processing-badge">
                      <Clock className="h-4 w-4 mr-2" />
                      {service.processing_time}
                    </Badge>
                  </div>
                  
                  <div className="service-detail-section">
                    <h4 className="detail-title">Tarifs</h4>
                    <div className="fees-list">
                      {Object.entries(service.fees).map(([type, amount]) => (
                        <div key={type} className="fee-item">
                          {type}: <strong>{amount}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="service-detail-section full-width">
                    <h4 className="detail-title">Documents requis</h4>
                    <ul className="requirements-list">
                      {service.requirements.map((req, index) => (
                        <li key={index} className="requirement-item">
                          <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                
                <div className="service-actions">
                  <Button className="request-service-button">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    Prendre Rendez-vous
                  </Button>
                  <Button className="contact-button">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Plus d'infos
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

// Footer Component
const Footer = () => {
  const { language, t } = useLanguage();
  
  return (
    <footer className="embassy-footer">
      <div className="container mx-auto px-4 py-16">
        <div className="footer-content">
          <div className="footer-section">
            <div className="footer-logo">
              <img 
                src="https://images.unsplash.com/photo-1664331746392-cb3a90a8c1ab?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzd8MHwxfHNlYXJjaHwxfHxjb25nbyUyMGZsYWd8ZW58MHx8fHwxNzU1Njc2MTg3fDA&ixlib=rb-4.1.0&q=85" 
                alt="Drapeau du Congo" 
                className="h-12 w-18 object-cover rounded-md"
              />
              <div>
                <h3 className="footer-title">Ambassade RDC</h3>
                <p className="footer-subtitle">République Démocratique du Congo</p>
              </div>
            </div>
            <p className="footer-description">
              L'Ambassade de la République Démocratique du Congo en Italie est votre 
              partenaire diplomatique pour tous vos besoins consulaires et administratifs.
            </p>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Contact</h4>
            <div className="footer-contact">
              <p>Via di Villa San Filippo, 8</p>
              <p>00162 Roma, Italie</p>
              <p>Tél: +39 06 8540 2341</p>
              <p className="emergency">Urgence: +39 342 123 4567</p>
              <p>Email: info@ambassade-rdc.it</p>
            </div>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Liens Utiles</h4>
            <div className="footer-links">
              <Link to="/services">Services Consulaires</Link>
              <Link to="/tourism">Tourisme RDC</Link>
              <Link to="/news">Actualités</Link>
              <Link to="/contact">Nous Contacter</Link>
              <a href="#" target="_blank">Gouvernement RDC</a>
              <a href="#" target="_blank">Ministère des Affaires Étrangères</a>
            </div>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Horaires</h4>
            <div className="footer-hours">
              <p><strong>Lundi - Vendredi</strong></p>
              <p>9h00 - 17h00</p>
              <p><strong>Samedi</strong></p>
              <p>9h00 - 13h00</p>
              <p><strong>Dimanche</strong></p>
              <p>Fermé</p>
              <p className="emergency-hours">Urgences 24h/7j</p>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-copyright">
            © 2024 Ambassade de la République Démocratique du Congo en Italie. 
            Tous droits réservés.
          </div>
          <div className="footer-badges">
            <Badge className="footer-badge">Officiel</Badge>
            <Badge className="footer-badge">Sécurisé</Badge>
            <Badge className="footer-badge">Certifié</Badge>
          </div>
        </div>
      </div>
    </footer>
  );
};

// Import completed pages
import { NewsPage, NewsDetailPage, TourismPage, ContactPage } from './components/CompletePages';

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
                <Route path="/news/:slug" element={<NewsDetailPage />} />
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