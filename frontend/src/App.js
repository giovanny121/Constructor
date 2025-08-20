import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
import { Calendar, MapPin, Phone, Mail, Clock, Users, FileText, Globe, Shield, AlertCircle } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Language context
const LanguageContext = React.createContext();

const translations = {
  en: {
    // Navigation
    home: "Home",
    services: "Services",
    appointments: "Appointments",
    community: "Community",
    tourism: "Visit Congo",
    news: "News",
    contact: "Contact",
    admin: "Admin",
    
    // Home page
    welcomeTitle: "Embassy of the Democratic Republic of Congo",
    welcomeSubtitle: "Official diplomatic mission in Italy",
    welcomeDescription: "Welcome to the official website of the Embassy of the Democratic Republic of Congo in Italy. We are here to serve Congolese citizens and promote diplomatic relations between our nations.",
    bookAppointment: "Book Appointment",
    emergencyContact: "Emergency Contact",
    
    // Services
    servicesTitle: "Embassy Services",
    visaServices: "Visa Services",
    passportServices: "Passport Services",
    consularServices: "Consular Services",
    emergencyServices: "Emergency Services",
    
    // Tourism
    tourismTitle: "Discover the Democratic Republic of Congo",
    tourismSubtitle: "A land of natural wonders and rich culture",
    
    // Forms
    fullName: "Full Name",
    email: "Email",
    phone: "Phone",
    selectService: "Select Service",
    preferredDate: "Preferred Date",
    preferredTime: "Preferred Time",
    message: "Message",
    submit: "Submit",
    
    // Footer
    address: "Embassy Address",
    openingHours: "Opening Hours",
    followUs: "Follow Us"
  },
  fr: {
    // Navigation
    home: "Accueil",
    services: "Services",
    appointments: "Rendez-vous",
    community: "Communauté",
    tourism: "Visiter le Congo",
    news: "Actualités",
    contact: "Contact",
    admin: "Admin",
    
    // Home page
    welcomeTitle: "Ambassade de la République Démocratique du Congo",
    welcomeSubtitle: "Mission diplomatique officielle en Italie",
    welcomeDescription: "Bienvenue sur le site officiel de l'Ambassade de la République Démocratique du Congo en Italie. Nous sommes là pour servir les citoyens congolais et promouvoir les relations diplomatiques entre nos nations.",
    bookAppointment: "Prendre Rendez-vous",
    emergencyContact: "Contact d'Urgence",
    
    // Services
    servicesTitle: "Services de l'Ambassade",
    visaServices: "Services de Visa",
    passportServices: "Services de Passeport",
    consularServices: "Services Consulaires",
    emergencyServices: "Services d'Urgence",
    
    // Tourism
    tourismTitle: "Découvrir la République Démocratique du Congo",
    tourismSubtitle: "Une terre de merveilles naturelles et de culture riche",
    
    // Forms
    fullName: "Nom Complet",
    email: "Email",
    phone: "Téléphone",
    selectService: "Sélectionner un Service",
    preferredDate: "Date Préférée",
    preferredTime: "Heure Préférée",
    message: "Message",
    submit: "Soumettre",
    
    // Footer
    address: "Adresse de l'Ambassade",
    openingHours: "Heures d'Ouverture",
    followUs: "Suivez-nous"
  },
  it: {
    // Navigation
    home: "Home",
    services: "Servizi",
    appointments: "Appuntamenti",
    community: "Comunità",
    tourism: "Visita il Congo",
    news: "Notizie",
    contact: "Contatto",
    admin: "Admin",
    
    // Home page
    welcomeTitle: "Ambasciata della Repubblica Democratica del Congo",
    welcomeSubtitle: "Missione diplomatica ufficiale in Italia",
    welcomeDescription: "Benvenuti al sito ufficiale dell'Ambasciata della Repubblica Democratica del Congo in Italia. Siamo qui per servire i cittadini congolesi e promuovere le relazioni diplomatiche tra le nostre nazioni.",
    bookAppointment: "Prenota Appuntamento",
    emergencyContact: "Contatto di Emergenza",
    
    // Services
    servicesTitle: "Servizi dell'Ambasciata",
    visaServices: "Servizi Visto",
    passportServices: "Servizi Passaporto",
    consularServices: "Servizi Consolari",
    emergencyServices: "Servizi di Emergenza",
    
    // Tourism
    tourismTitle: "Scopri la Repubblica Democratica del Congo",
    tourismSubtitle: "Una terra di meraviglie naturali e ricca cultura",
    
    // Forms
    fullName: "Nome Completo",
    email: "Email",
    phone: "Telefono",
    selectService: "Seleziona Servizio",
    preferredDate: "Data Preferita",
    preferredTime: "Ora Preferita",
    message: "Messaggio",
    submit: "Invia",
    
    // Footer
    address: "Indirizzo dell'Ambasciata",
    openingHours: "Orari di Apertura",
    followUs: "Seguici"
  }
};

// Language Provider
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

const useLanguage = () => {
  const context = React.useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Header Component
const Header = () => {
  const { language, setLanguage, t } = useLanguage();
  
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <img 
              src="https://images.unsplash.com/photo-1664331746392-cb3a90a8c1ab?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzd8MHwxfHNlYXJjaHwxfHxjb25nbyUyMGZsYWd8ZW58MHx8fHwxNzU1Njc2MTg3fDA&ixlib=rb-4.1.0&q=85" 
              alt="Congo Flag" 
              className="h-8 w-12 object-cover rounded"
            />
            <div>
              <h1 className="font-bold text-lg text-congo-blue">Embassy of DRC</h1>
              <p className="text-xs text-gray-600">Italy</p>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center space-x-6">
            <a href="#home" className="text-gray-700 hover:text-congo-blue transition-colors">{t('home')}</a>
            <a href="#services" className="text-gray-700 hover:text-congo-blue transition-colors">{t('services')}</a>
            <a href="#appointments" className="text-gray-700 hover:text-congo-blue transition-colors">{t('appointments')}</a>
            <a href="#tourism" className="text-gray-700 hover:text-congo-blue transition-colors">{t('tourism')}</a>
            <a href="#news" className="text-gray-700 hover:text-congo-blue transition-colors">{t('news')}</a>
            <a href="#contact" className="text-gray-700 hover:text-congo-blue transition-colors">{t('contact')}</a>
          </nav>
          
          <div className="flex items-center space-x-2">
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">🇺🇸 EN</SelectItem>
                <SelectItem value="fr">🇫🇷 FR</SelectItem>
                <SelectItem value="it">🇮🇹 IT</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </header>
  );
};

// Home Section
const HomeSection = () => {
  const { t } = useLanguage();
  
  return (
    <section id="home" className="min-h-screen bg-gradient-to-br from-congo-blue via-blue-600 to-congo-red">
      <div className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="text-white">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              {t('welcomeTitle')}
            </h1>
            <p className="text-xl mb-4 text-blue-100">{t('welcomeSubtitle')}</p>
            <p className="text-lg mb-8 text-blue-50 leading-relaxed">
              {t('welcomeDescription')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                size="lg" 
                className="bg-congo-yellow text-congo-blue hover:bg-yellow-400 font-semibold"
                onClick={() => document.getElementById('appointments').scrollIntoView({ behavior: 'smooth' })}
              >
                <Calendar className="mr-2 h-5 w-5" />
                {t('bookAppointment')}
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-white text-white hover:bg-white hover:text-congo-blue"
                onClick={() => document.getElementById('contact').scrollIntoView({ behavior: 'smooth' })}
              >
                <Phone className="mr-2 h-5 w-5" />
                {t('emergencyContact')}
              </Button>
            </div>
          </div>
          
          <div className="relative">
            <img 
              src="https://images.unsplash.com/photo-1740677584615-6428e5ec970a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwxfHxlbWJhc3N5JTIwZGlwbG9tYXRpY3xlbnwwfHx8fDE3NTU2NzYxOTN8MA&ixlib=rb-4.1.0&q=85" 
              alt="Embassy Building" 
              className="rounded-2xl shadow-2xl w-full h-96 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent rounded-2xl"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Services Section
const ServicesSection = () => {
  const { t } = useLanguage();
  const [services, setServices] = useState([]);
  
  useEffect(() => {
    fetchServices();
  }, []);
  
  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API}/services`);
      setServices(response.data);
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };
  
  const serviceIcons = {
    visa: FileText,
    passport: Shield,
    consular: Globe,
    emergency: AlertCircle
  };
  
  return (
    <section id="services" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-gray-900">{t('servicesTitle')}</h2>
          <p className="text-xl text-gray-600">Professional diplomatic services for citizens and visitors</p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service) => {
            const IconComponent = serviceIcons[service.id] || FileText;
            return (
              <Card key={service.id} className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="text-center">
                  <div className="mx-auto w-12 h-12 bg-congo-blue rounded-lg flex items-center justify-center mb-4">
                    <IconComponent className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-lg">{service.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="mb-4">{service.description}</CardDescription>
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-700">Processing time:</p>
                    <Badge variant="secondary">{service.processing_time}</Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// Appointments Section
const AppointmentsSection = () => {
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    service_type: '',
    preferred_date: '',
    preferred_time: '',
    message: '',
    language: language
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await axios.post(`${API}/appointments`, {
        ...formData,
        language: language
      });
      setSubmitMessage('Appointment request submitted successfully! You will receive a confirmation email.');
      setFormData({
        full_name: '',
        email: '',
        phone: '',
        service_type: '',
        preferred_date: '',
        preferred_time: '',
        message: '',
        language: language
      });
    } catch (error) {
      setSubmitMessage('Error submitting appointment request. Please try again.');
    }
    
    setIsSubmitting(false);
  };
  
  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  return (
    <section id="appointments" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 text-gray-900">Book an Appointment</h2>
            <p className="text-xl text-gray-600">Schedule your visit to the embassy</p>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Appointment Request Form</CardTitle>
              <CardDescription>Please fill out all required fields</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('fullName')} *</label>
                    <Input
                      required
                      value={formData.full_name}
                      onChange={(e) => handleChange('full_name', e.target.value)}
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('email')} *</label>
                    <Input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="Enter your email"
                    />
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('phone')} *</label>
                    <Input
                      required
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="Enter your phone number"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('selectService')} *</label>
                    <Select required value={formData.service_type} onValueChange={(value) => handleChange('service_type', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a service" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="visa">Visa Services</SelectItem>
                        <SelectItem value="passport">Passport Services</SelectItem>
                        <SelectItem value="consular">Consular Services</SelectItem>
                        <SelectItem value="emergency">Emergency Services</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('preferredDate')} *</label>
                    <Input
                      type="date"
                      required
                      value={formData.preferred_date}
                      onChange={(e) => handleChange('preferred_date', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('preferredTime')} *</label>
                    <Select required value={formData.preferred_time} onValueChange={(value) => handleChange('preferred_time', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select time" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="09:00">09:00 AM</SelectItem>
                        <SelectItem value="10:00">10:00 AM</SelectItem>
                        <SelectItem value="11:00">11:00 AM</SelectItem>
                        <SelectItem value="14:00">02:00 PM</SelectItem>
                        <SelectItem value="15:00">03:00 PM</SelectItem>
                        <SelectItem value="16:00">04:00 PM</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">{t('message')}</label>
                  <Textarea
                    value={formData.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    placeholder="Additional information or special requests"
                    rows={4}
                  />
                </div>
                
                <Button
                  type="submit"
                  className="w-full bg-congo-blue hover:bg-blue-700"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : t('submit')}
                </Button>
                
                {submitMessage && (
                  <div className={`p-4 rounded-lg ${submitMessage.includes('successfully') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                    {submitMessage}
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

// Tourism Section
const TourismSection = () => {
  const { t } = useLanguage();
  
  const attractions = [
    {
      title: "Cultural Heritage",
      image: "https://images.unsplash.com/photo-1506682332771-2a887a4387a8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzB8MHwxfHNlYXJjaHwxfHxjb25nbyUyMHRvdXJpc218ZW58MHx8fHwxNzU1Njc2MjE5fDA&ixlib=rb-4.1.0&q=85",
      description: "Experience the rich cultural traditions and vibrant local markets"
    },
    {
      title: "Natural Wonders",
      image: "https://images.unsplash.com/photo-1484318571209-661cf29a69c3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwxfHxhZnJpY2ElMjBuYXR1cmV8ZW58MHx8fHwxNzU1Njc2MjI3fDA&ixlib=rb-4.1.0&q=85",
      description: "Discover breathtaking landscapes and pristine natural beauty"
    },
    {
      title: "Wildlife & Safari",
      image: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwyfHxhZnJpY2ElMjBuYXR1cmV8ZW58MHx8fHwxNzU1Njc2MjI3fDA&ixlib=rb-4.1.0&q=85",
      description: "Witness incredible wildlife in their natural habitat"
    },
    {
      title: "Traditional Arts",
      image: "https://images.unsplash.com/photo-1552710307-537199cd41c0?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2MzR8MHwxfHNlYXJjaHwyfHxhZnJpY2ElMjBjdWx0dXJlfGVufDB8fHx8MTc1NTY3NjIzMnww&ixlib=rb-4.1.0&q=85",
      description: "Explore beautiful traditional crafts and artistic expressions"
    }
  ];
  
  return (
    <section id="tourism" className="py-20 bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-gray-900">{t('tourismTitle')}</h2>
          <p className="text-xl text-gray-600">{t('tourismSubtitle')}</p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {attractions.map((attraction, index) => (
            <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <div className="relative h-48">
                <img 
                  src={attraction.image} 
                  alt={attraction.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="font-bold text-lg">{attraction.title}</h3>
                </div>
              </div>
              <CardContent className="p-4">
                <p className="text-gray-600">{attraction.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <Button size="lg" className="bg-congo-blue hover:bg-blue-700">
            Learn More About Congo
          </Button>
        </div>
      </div>
    </section>
  );
};

// News Section
const NewsSection = () => {
  const { t, language } = useLanguage();
  const [news, setNews] = useState([]);
  
  useEffect(() => {
    fetchNews();
  }, [language]);
  
  const fetchNews = async () => {
    try {
      const response = await axios.get(`${API}/news?language=${language}&limit=6`);
      setNews(response.data);
    } catch (error) {
      console.error('Error fetching news:', error);
    }
  };
  
  return (
    <section id="news" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-gray-900">{t('news')}</h2>
          <p className="text-xl text-gray-600">Latest updates and announcements</p>
        </div>
        
        {news.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {news.map((article) => (
              <Card key={article.id} className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="secondary">{article.category}</Badge>
                    <span className="text-sm text-gray-500">
                      {new Date(article.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <CardTitle className="text-lg">{article.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 line-clamp-3">{article.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500">
            <p>No news articles available at the moment.</p>
          </div>
        )}
      </div>
    </section>
  );
};

// Contact Section
const ContactSection = () => {
  const { t, language } = useLanguage();
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    language: language
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  
  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await axios.post(`${API}/contact`, {
        ...contactForm,
        language: language
      });
      setSubmitMessage('Message sent successfully! We will respond within 48 hours.');
      setContactForm({
        name: '',
        email: '',
        subject: '',
        message: '',
        language: language
      });
    } catch (error) {
      setSubmitMessage('Error sending message. Please try again.');
    }
    
    setIsSubmitting(false);
  };
  
  return (
    <section id="contact" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-gray-900">{t('contact')}</h2>
          <p className="text-xl text-gray-600">Get in touch with our embassy</p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-start space-x-4">
                  <MapPin className="h-6 w-6 text-congo-blue mt-1" />
                  <div>
                    <h4 className="font-medium">{t('address')}</h4>
                    <p className="text-gray-600">
                      Via di Villa San Filippo, 8<br />
                      00162 Roma, Italy
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <Phone className="h-6 w-6 text-congo-blue mt-1" />
                  <div>
                    <h4 className="font-medium">Phone</h4>
                    <p className="text-gray-600">+39 06 8540 2341</p>
                    <p className="text-sm text-red-600 font-medium">Emergency: +39 342 123 4567</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <Mail className="h-6 w-6 text-congo-blue mt-1" />
                  <div>
                    <h4 className="font-medium">Email</h4>
                    <p className="text-gray-600">info@ambardcongo.it</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <Clock className="h-6 w-6 text-congo-blue mt-1" />
                  <div>
                    <h4 className="font-medium">{t('openingHours')}</h4>
                    <p className="text-gray-600">
                      Monday - Friday: 9:00 AM - 5:00 PM<br />
                      Saturday: 9:00 AM - 1:00 PM<br />
                      Sunday: Closed
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Send us a Message</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleContactSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Name *</label>
                      <Input
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm(prev => ({...prev, name: e.target.value}))}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Email *</label>
                      <Input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm(prev => ({...prev, email: e.target.value}))}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Subject *</label>
                    <Input
                      required
                      value={contactForm.subject}
                      onChange={(e) => setContactForm(prev => ({...prev, subject: e.target.value}))}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Message *</label>
                    <Textarea
                      required
                      rows={5}
                      value={contactForm.message}
                      onChange={(e) => setContactForm(prev => ({...prev, message: e.target.value}))}
                    />
                  </div>
                  
                  <Button
                    type="submit"
                    className="w-full bg-congo-blue hover:bg-blue-700"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </Button>
                  
                  {submitMessage && (
                    <div className={`p-4 rounded-lg ${submitMessage.includes('successfully') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                      {submitMessage}
                    </div>
                  )}
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

// Admin Login Component
const AdminLogin = () => {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const response = await axios.post(`${API}/auth/login`, credentials);
      localStorage.setItem('adminToken', response.data.access_token);
      window.location.href = '/admin';
    } catch (error) {
      setError('Invalid credentials');
    }
    
    setIsLoading(false);
  };
  
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Embassy Admin Login</CardTitle>
          <CardDescription>Access the administration panel</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Username</label>
              <Input
                required
                value={credentials.username}
                onChange={(e) => setCredentials(prev => ({...prev, username: e.target.value}))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Password</label>
              <Input
                type="password"
                required
                value={credentials.password}
                onChange={(e) => setCredentials(prev => ({...prev, password: e.target.value}))}
              />
            </div>
            {error && (
              <div className="bg-red-50 text-red-800 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            <Button
              type="submit"
              className="w-full bg-congo-blue hover:bg-blue-700"
              disabled={isLoading}
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </Button>
          </form>
          <div className="mt-4 text-sm text-gray-600">
            <p>Default credentials for testing:</p>
            <p>Username: admin</p>
            <p>Password: embassy2024</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Admin Dashboard Component
const AdminDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [activeTab, setActiveTab] = useState('appointments');
  
  useEffect(() => {
    fetchAppointments();
    fetchContacts();
  }, []);
  
  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(`${API}/admin/appointments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };
  
  const fetchContacts = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(`${API}/admin/contacts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContacts(response.data);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    }
  };
  
  const updateAppointment = async (appointmentId, status, notes = '') => {
    try {
      const token = localStorage.getItem('adminToken');
      await axios.put(`${API}/admin/appointments/${appointmentId}`, {
        status,
        admin_notes: notes
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAppointments();
    } catch (error) {
      console.error('Error updating appointment:', error);
    }
  };
  
  const logout = () => {
    localStorage.removeItem('adminToken');
    window.location.href = '/';
  };
  
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Embassy Admin Panel</h1>
            <Button onClick={logout} variant="outline">
              Logout
            </Button>
          </div>
        </div>
      </header>
      
      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="appointments">Appointments ({appointments.length})</TabsTrigger>
            <TabsTrigger value="contacts">Contacts ({contacts.length})</TabsTrigger>
          </TabsList>
          
          <TabsContent value="appointments" className="space-y-4">
            <div className="grid gap-4">
              {appointments.map((appointment) => (
                <Card key={appointment.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{appointment.full_name}</CardTitle>
                      <Badge
                        variant={appointment.status === 'approved' ? 'default' : 
                                appointment.status === 'rejected' ? 'destructive' : 'secondary'}
                      >
                        {appointment.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p><strong>Email:</strong> {appointment.email}</p>
                        <p><strong>Phone:</strong> {appointment.phone}</p>
                        <p><strong>Service:</strong> {appointment.service_type}</p>
                      </div>
                      <div>
                        <p><strong>Date:</strong> {appointment.preferred_date}</p>
                        <p><strong>Time:</strong> {appointment.preferred_time}</p>
                        <p><strong>Language:</strong> {appointment.language}</p>
                      </div>
                    </div>
                    {appointment.message && (
                      <div className="mb-4">
                        <p><strong>Message:</strong> {appointment.message}</p>
                      </div>
                    )}
                    {appointment.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button
                          onClick={() => updateAppointment(appointment.id, 'approved')}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          Approve
                        </Button>
                        <Button
                          onClick={() => updateAppointment(appointment.id, 'rejected', 'Please contact embassy for rescheduling')}
                          variant="destructive"
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="contacts" className="space-y-4">
            <div className="grid gap-4">
              {contacts.map((contact) => (
                <Card key={contact.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{contact.name}</CardTitle>
                    <CardDescription>{contact.email} • {new Date(contact.created_at).toLocaleDateString()}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p><strong>Subject:</strong> {contact.subject}</p>
                    <p className="mt-2">{contact.message}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

// Footer Component
const Footer = () => {
  const { t } = useLanguage();
  
  return (
    <footer className="bg-congo-blue text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center space-x-4 mb-4">
              <img 
                src="https://images.unsplash.com/photo-1664331746392-cb3a90a8c1ab?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzd8MHwxfHNlYXJjaHwxfHxjb25nbyUyMGZsYWd8ZW58MHx8fHwxNzU1Njc2MTg3fDA&ixlib=rb-4.1.0&q=85" 
                alt="Congo Flag" 
                className="h-8 w-12 object-cover rounded"
              />
              <div>
                <h3 className="font-bold">Embassy of DRC</h3>
                <p className="text-sm">Italy</p>
              </div>
            </div>
            <p className="text-blue-100">
              Official diplomatic mission of the Democratic Republic of Congo in Italy.
            </p>
          </div>
          
          <div>
            <h4 className="font-bold mb-4">{t('address')}</h4>
            <p className="text-blue-100">
              Via di Villa San Filippo, 8<br />
              00162 Roma, Italy<br />
              <br />
              Phone: +39 06 8540 2341<br />
              Email: info@ambardcongo.it
            </p>
          </div>
          
          <div>
            <h4 className="font-bold mb-4">{t('openingHours')}</h4>
            <p className="text-blue-100">
              Monday - Friday: 9:00 AM - 5:00 PM<br />
              Saturday: 9:00 AM - 1:00 PM<br />
              Sunday: Closed<br />
              <br />
              <span className="text-congo-yellow font-medium">
                Emergency: +39 342 123 4567
              </span>
            </p>
          </div>
        </div>
        
        <div className="border-t border-blue-600 mt-8 pt-8 text-center">
          <p className="text-blue-100">
            © {new Date().getFullYear()} Embassy of the Democratic Republic of Congo in Italy. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

// Main App Component
function App() {
  return (
    <LanguageProvider>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/admin" element={
              localStorage.getItem('adminToken') ? <AdminDashboard /> : <AdminLogin />
            } />
            <Route path="/" element={
              <>
                <Header />
                <HomeSection />
                <ServicesSection />
                <AppointmentsSection />
                <TourismSection />
                <NewsSection />
                <ContactSection />
                <Footer />
              </>
            } />
          </Routes>
        </BrowserRouter>
      </div>
    </LanguageProvider>
  );
}

export default App;