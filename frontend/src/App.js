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
              Accueil
            </Link>
            <Link 
              to="/services" 
              className={`nav-link ${location.pathname === '/services' ? 'active' : ''}`}
            >
              <Building className="h-4 w-4" />
              Services
            </Link>
            <Link 
              to="/tourism" 
              className={`nav-link ${location.pathname === '/tourism' ? 'active' : ''}`}
            >
              <Mountain className="h-4 w-4" />
              Tourisme
            </Link>
            <Link 
              to="/news" 
              className={`nav-link ${location.pathname.startsWith('/news') ? 'active' : ''}`}
            >
              <Newspaper className="h-4 w-4" />
              Actualités
            </Link>
            <Link 
              to="/contact" 
              className={`nav-link ${location.pathname === '/contact' ? 'active' : ''}`}
            >
              <MessageSquare className="h-4 w-4" />
              Contact
            </Link>
            <Link 
              to="/admin" 
              className={`nav-link admin-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}
            >
              <Settings className="h-4 w-4" />
              Administration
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

// HomePage and ServicesPage code unchanged for brevity (existing content)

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