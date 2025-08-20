import React, { useState, useEffect, useContext } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Calendar } from './ui/calendar';
import { 
  CalendarIcon, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Users, 
  FileText, 
  Globe, 
  Shield, 
  AlertCircle,
  ChevronRight,
  Search,
  Eye,
  Mountain,
  TreePine,
  Heart,
  Award,
  Plane,
  MapPinIcon,
  Send,
  ArrowRight,
  Star,
  CheckCircle,
  Camera
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// COMPLETE Tourism Page
export const CompleteTourismPage = () => {
  const [attractions, setAttractions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  
  // Comprehensive tourism data
  const fullAttractions = [
    {
      id: "virunga-national-park",
      title: "Parc National des Virunga",
      description: "L'un des parcs les plus anciens d'Afrique, patrimoine mondial de l'UNESCO, abritant des gorilles de montagne, des éléphants et une biodiversité exceptionnelle.",
      location: "Province du Nord-Kivu",
      category: "wildlife",
      images: [
        "https://images.unsplash.com/photo-1570053169349-698e2ccc7b1a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHwzfHxjb25nbyUyMHdpbGRsaWZlfGVufDB8fHx8MTc1NTY4MTEzNHww&ixlib=rb-4.1.0&q=85",
        "https://images.unsplash.com/photo-1593377365393-d18217d09b03?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHw0fHxjb25nbyUyMHdpbGRsaWZlfGVufDB8fHx8MTc1NTY4MTEzNHww&ixlib=rb-4.1.0&q=85",
        "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njd8MHwxfHNlYXJjaHwzfHxhZnJpY2FuJTIwbmF0dXJlfGVufDB8fHx8MTc1NTY4MTE1NXww&ixlib=rb-4.1.0&q=85"
      ],
      featured: true,
      highlights: ["Gorilles de montagne", "Éléphants d'Afrique", "Volcans actifs", "Biodiversité unique"],
      bestTime: "Juin à septembre (saison sèche)",
      activities: ["Trekking gorilles", "Safari photo", "Randonnée volcanique", "Observation oiseaux"]
    },
    {
      id: "congo-river",
      title: "Fleuve Congo",
      description: "Le deuxième plus long fleuve d'Afrique, artère vitale du pays offrant des paysages spectaculaires et une riche biodiversité aquatique.",
      location: "Plusieurs provinces",
      category: "nature",
      images: [
        "https://images.unsplash.com/photo-1614531341773-3bff8b7cb3fc?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwbmF0dXJlfGVufDB8fHx8MTc1NTY4MTE1NXww&ixlib=rb-4.1.0&q=85",
        "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njd8MHwxfHNlYXJjaHwyfHxhZnJpY2FuJTIwbmF0dXJlfGVufDB8fHx8MTc1NTY4MTE1NXww&ixlib=rb-4.1.0&q=85"
      ],
      featured: true,
      highlights: ["4700 km de longueur", "Navigation fluviale", "Pêche traditionnelle", "Villages riverains"],
      bestTime: "Toute l'année",
      activities: ["Croisière fluviale", "Pêche sportive", "Photographie", "Rencontres culturelles"]
    },
    {
      id: "chutes-boyoma",
      title: "Chutes de Boyoma",
      description: "Série spectaculaire de sept chutes d'eau sur le fleuve Congo, offrant un spectacle naturel impressionnant près de Kisangani.",
      location: "Province de la Tshopo",
      category: "nature",
      images: [
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzJ8MHwxfHNlYXJjaHwxfHx3YXRlcmZhbGx8ZW58MHx8fHwxNzU1Njk0MTEzfDA&ixlib=rb-4.1.0&q=85"
      ],
      featured: false,
      highlights: ["7 chutes successives", "Puissance hydraulique", "Écosystème unique", "Site historique"],
      bestTime: "Avril à octobre",
      activities: ["Observation", "Photographie", "Randonnée", "Pique-nique"]
    },
    {
      id: "kinshasa-culture",
      title: "Kinshasa - Capitale Culturelle",
      description: "Métropole dynamique et centre culturel du Congo, réputée pour sa musique, son art et sa vie nocturne vibrante.",
      location: "Kinshasa",
      category: "culture",
      images: [
        "https://images.unsplash.com/photo-1687422809617-a7d97879b3b0?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwbWFya2V0fGVufDB8fHx8MTc1NTY4MTE2Mnww&ixlib=rb-4.1.0&q=85",
        "https://images.unsplash.com/photo-1552710307-537199cd41c0?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2MzR8MHwxfHNlYXJjaHwyfHxhZnJpY2ElMjBjdWx0dXJlfGVufDB8fHx8MTc1NTY3NjIzMnww&ixlib=rb-4.1.0&q=85"
      ],
      featured: true,
      highlights: ["Musique congolaise", "Marchés colorés", "Art contemporain", "Gastronomie locale"],
      bestTime: "Toute l'année",
      activities: ["Visites culturelles", "Concerts", "Shopping artisanal", "Dégustation culinaire"]
    },
    {
      id: "lubumbashi-mining",
      title: "Lubumbashi - Capitale Minière",
      description: "Centre économique du Katanga, ville historique avec une riche architecture coloniale et moderne.",
      location: "Province du Haut-Katanga",
      category: "city",
      images: [
        "https://images.unsplash.com/photo-1614075565833-7d31bb969f71?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHwyfHxtb2Rlcm4lMjBhZnJpY2F8ZW58MHx8fHwxNzU1Njc3OTQyfDA&ixlib=rb-4.1.0&q=85"
      ],
      featured: false,
      highlights: ["Architecture coloniale", "Industrie minière", "Université", "Jardins botaniques"],
      bestTime: "Mai à septembre",
      activities: ["Visites historiques", "Musées", "Jardins", "Commerce"]
    },
    {
      id: "garamba-park",
      title: "Parc National de la Garamba",
      description: "Savane africaine authentique, dernière réserve d'éléphants du nord et refuge de la girafe de Kordofan.",
      location: "Province du Haut-Uélé",
      category: "wildlife",
      images: [
        "https://images.pexels.com/photos/33499306/pexels-photo-33499306.jpeg",
        "https://images.pexels.com/photos/1233286/pexels-photo-1233286.jpeg"
      ],
      featured: false,
      highlights: ["Éléphants du nord", "Girafes de Kordofan", "Savane pristine", "Biodiversité"],
      bestTime: "Décembre à mars",
      activities: ["Safari", "Observation faune", "Camping", "Photographie"]
    },
    {
      id: "nyiragongo-volcano",
      title: "Volcan Nyiragongo",
      description: "Volcan actif avec un lac de lave permanent, offrant l'une des expériences les plus spectaculaires au monde.",
      location: "Province du Nord-Kivu",
      category: "adventure",
      images: [
        "https://images.unsplash.com/photo-1506038634487-60a69ae4b7b4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzN8MHwxfHNlYXJjaHwxfHx2b2xjYW5vfGVufDB8fHx8MTc1NTY5NDEzMnww&ixlib=rb-4.1.0&q=85"
      ],
      featured: true,
      highlights: ["Lac de lave", "Randonnée nocturne", "Vue panoramique", "Géologie unique"],
      bestTime: "Juin à septembre",
      activities: ["Ascension", "Camping sommet", "Observation géologique", "Photographie"]
    },
    {
      id: "cultural-masks",
      title: "Art et Masques Traditionnels",
      description: "Riche tradition artistique avec des masques, sculptures et artisanat reflétant la diversité culturelle du Congo.",
      location: "Diverses régions",
      category: "culture",
      images: [
        "https://images.unsplash.com/photo-1578662996442-48f60103fc96?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2MzR8MHwxfHNlYXJjaHwzfHxhZnJpY2ElMjBhcnR8ZW58MHx8fHwxNzU1Njk0MTQzfDA&ixlib=rb-4.1.0&q=85"
      ],
      featured: false,
      highlights: ["Masques rituels", "Sculptures bois", "Textiles traditionnels", "Bijoux artisanaux"],
      bestTime: "Toute l'année",
      activities: ["Ateliers artisans", "Achats authentiques", "Apprentissage culturel", "Collections"]
    }
  ];
  
  useEffect(() => {
    fetchAttractions();
  }, [selectedCategory]);
  
  const fetchAttractions = async () => {
    try {
      setIsLoading(true);
      // Use default comprehensive data
      const filteredAttractions = selectedCategory === 'all' 
        ? fullAttractions 
        : fullAttractions.filter(attr => attr.category === selectedCategory);
      
      setAttractions(filteredAttractions);
    } catch (error) {
      console.error('Error fetching attractions:', error);
      setAttractions(fullAttractions);
    } finally {
      setIsLoading(false);
    }
  };
  
  const categories = [
    { id: 'all', name: 'Tout', icon: Globe },
    { id: 'wildlife', name: 'Faune', icon: TreePine },
    { id: 'nature', name: 'Nature', icon: Mountain },
    { id: 'culture', name: 'Culture', icon: Users },
    { id: 'adventure', name: 'Aventure', icon: Plane },
    { id: 'city', name: 'Villes', icon: MapPinIcon }
  ];
  
  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Chargement des attractions...</p>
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
            <h1 className="tourism-hero-title">Découvrir la République Démocratique du Congo</h1>
            <p className="tourism-hero-subtitle">Une terre de merveilles naturelles et de richesse culturelle</p>
            <p className="tourism-hero-description">
              Explorez les merveilles de la République Démocratique du Congo : des gorilles de montagne aux chutes spectaculaires, 
              de la musique congolaise aux marchés colorés, découvrez un pays d'une diversité extraordinaire qui vous marquera à vie.
            </p>
            <div className="tourism-hero-actions">
              <Button size="lg" className="explore-button">
                <Camera className="mr-2 h-5 w-5" />
                Commencer l'Exploration
              </Button>
              <Button size="lg" variant="outline" className="plan-button">
                <CalendarIcon className="mr-2 h-5 w-5" />
                Planifier mon Voyage
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-16">
        {/* Category Filter */}
        <div className="tourism-filters">
          <h2 className="filter-title">Explorez par Catégorie</h2>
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
                  <IconComponent className="h-5 w-5 mr-2" />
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
                    {attraction.images.slice(1, 4).map((image, index) => (
                      <img 
                        key={index}
                        src={image} 
                        alt={`${attraction.title} ${index + 2}`}
                        className="gallery-img"
                      />
                    ))}
                    {attraction.images.length > 4 && (
                      <div className="gallery-more">
                        +{attraction.images.length - 4}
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
                
                {attraction.highlights && (
                  <div className="attraction-highlights">
                    <h4 className="highlights-title">Points Forts :</h4>
                    <div className="highlights-list">
                      {attraction.highlights.slice(0, 3).map((highlight, index) => (
                        <span key={index} className="highlight-item">
                          {highlight}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="attraction-meta">
                  <div className="meta-item">
                    <CalendarIcon className="h-4 w-4 mr-1" />
                    <span className="meta-text">{attraction.bestTime}</span>
                  </div>
                  {attraction.activities && (
                    <div className="meta-item">
                      <Users className="h-4 w-4 mr-1" />
                      <span className="meta-text">{attraction.activities.length} activités</span>
                    </div>
                  )}
                </div>
                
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
        
        {/* Tourism Information Section */}
        <section className="tourism-info">
          <h2 className="info-section-title">Informations Pratiques pour Votre Voyage</h2>
          <div className="tourism-info-grid">
            <Card className="info-card">
              <CardHeader>
                <CardTitle className="info-title">
                  <Plane className="h-6 w-6 mr-2 text-embassy-blue" />
                  Comment S'y Rendre
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="info-list">
                  <li>Vol international vers Kinshasa (Aéroport N'djili)</li>
                  <li>Connexions depuis Rome, Bruxelles, Paris</li>
                  <li>Visa touristique requis (demande à l'ambassade)</li>
                  <li>Vaccination fièvre jaune obligatoire</li>
                  <li>Passeport valide 6 mois minimum</li>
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
                  <li>Navigation sur le fleuve Congo</li>
                  <li>Ascension du volcan Nyiragongo</li>
                  <li>Immersion culturelle à Kinshasa</li>
                  <li>Safari dans les parcs nationaux</li>
                </ul>
              </CardContent>
            </Card>
            
            <Card className="info-card">
              <CardHeader>
                <CardTitle className="info-title">
                  <Shield className="h-6 w-6 mr-2 text-embassy-gold" />
                  Conseils de Sécurité
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="info-list">
                  <li>Voyager avec un guide local expérimenté</li>
                  <li>Assurance voyage comprehensive recommandée</li>
                  <li>Respecter la faune et les communautés locales</li>
                  <li>S'informer sur les conditions actuelles</li>
                  <li>Enregistrement auprès de l'ambassade</li>
                </ul>
              </CardContent>
            </Card>
            
            <Card className="info-card">
              <CardHeader>
                <CardTitle className="info-title">
                  <CalendarIcon className="h-6 w-6 mr-2 text-green-600" />
                  Meilleure Période
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="info-list">
                  <li><strong>Saison Sèche :</strong> Mai - Septembre (idéal)</li>
                  <li><strong>Gorilles :</strong> Juin - Septembre</li>
                  <li><strong>Nyiragongo :</strong> Juin - Août</li>
                  <li><strong>Fleuve Congo :</strong> Toute l'année</li>
                  <li><strong>Éviter :</strong> Mars - Mai (pluies intenses)</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>
        
        {/* Call to Action */}
        <section className="tourism-cta">
          <Card className="cta-card">
            <CardContent className="cta-content">
              <h2 className="cta-title">Prêt à Découvrir le Congo ?</h2>
              <p className="cta-description">
                Contactez notre équipe consulaire pour obtenir votre visa et planifier votre voyage d'exception 
                vers l'une des destinations les plus authentiques d'Afrique.
              </p>
              <div className="cta-actions">
                <Link to="/contact">
                  <Button size="lg" className="cta-primary">
                    <Mail className="mr-2 h-5 w-5" />
                    Demander un Visa
                  </Button>
                </Link>
                <Link to="/services">
                  <Button size="lg" variant="outline" className="cta-secondary">
                    <FileText className="mr-2 h-5 w-5" />
                    Voir les Services
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
};

// COMPLETE News Page
export const CompleteNewsPage = () => {
  const [news, setNews] = useState([]);
  const [categories, setCategories] = useState(['all']);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  
  // Comprehensive news data
  const fullNewsData = [
    {
      id: "1",
      title: "Amélioration des Services Consulaires 2025",
      slug: "amelioration-services-consulaires-2025",
      excerpt: "L'Ambassade de la République Démocratique du Congo en Italie annonce des améliorations significatives de ses services consulaires avec un nouveau système de rendez-vous en ligne et des délais de traitement réduits.",
      content: `L'Ambassade de la République Démocratique du Congo en Italie est fière d'annoncer le lancement de son programme d'amélioration des services consulaires pour 2025.

## Nouveautés Principales

### Système de Rendez-vous en Ligne
- Nouveau portail de réservation disponible 24h/24
- Sélection de créneaux horaires en temps réel
- Confirmations automatiques par email et SMS
- Possibilité de reprogrammer facilement

### Délais de Traitement Réduits
- Visa touristique : 5-10 jours (au lieu de 15)
- Passeport : 15-20 jours (au lieu de 30)
- Légalisation : 2-5 jours (au lieu de 7)
- Services d'urgence : Traitement le jour même

### Services Numériques
- Suivi en ligne de votre dossier
- Notifications SMS automatiques
- Documents téléchargeables
- Paiement en ligne sécurisé

Ces améliorations s'inscrivent dans notre engagement à fournir des services de qualité supérieure à nos concitoyens et aux visiteurs souhaitant se rendre en RDC.`,
      category: "services",
      author: "Service Communication",
      created_at: "2025-01-15T10:00:00Z",
      featured_image: "https://images.unsplash.com/photo-1661999085411-745475e58836?w=600",
      views: 245,
      tags: ["services", "digital", "amélioration", "2025"],
      featured: true
    },
    {
      id: "2",
      title: "Sommet Économique Congo-Italie 2025 à Milan",
      slug: "sommet-economique-congo-italie-2025",
      excerpt: "Son Excellence l'Ambassadeur participera au prestigieux Sommet Économique Congo-Italie qui se déroulera du 15 au 17 mars 2025 à Milan, visant à renforcer les relations commerciales bilatérales.",
      content: `Son Excellence l'Ambassadeur de la République Démocratique du Congo représentera notre pays au Sommet Économique Congo-Italie 2025, un événement majeur pour les relations bilatérales.

## Programme du Sommet

### Sessions Plénières
- **15 Mars** : Ouverture officielle avec les ministres des deux pays
- **16 Mars** : Tables rondes sectorielles (mines, agriculture, technologie)  
- **17 Mars** : Forum d'investissement et signature d'accords

### Secteurs Prioritaires
- **Mines et Métaux** : Cobalt, cuivre, diamants
- **Agriculture** : Café, cacao, huile de palme  
- **Infrastructure** : Routes, énergie, télécommunications
- **Technologie** : Fintech, e-commerce, innovation

### Participations Attendues
- Plus de 200 entreprises italiennes
- 150 entreprises congolaises
- Délégations gouvernementales des deux pays
- Organismes financiers internationaux

Ce sommet marque une nouvelle étape dans le renforcement des liens économiques entre nos deux nations et ouvrira de nouvelles opportunités d'investissement.`,
      category: "diplomatique",
      author: "Service Diplomatique",
      created_at: "2025-01-10T14:30:00Z", 
      featured_image: "https://images.unsplash.com/photo-1713930517076-18a9fd284cfb?w=600",
      views: 189,
      tags: ["sommet", "économie", "milan", "partenariat"],
      featured: true
    },
    {
      id: "3",
      title: "Célébration de la Journée Culturelle Congolaise",
      slug: "journee-culturelle-congolaise-2025",
      excerpt: "Grande célébration de la culture congolaise à Rome avec spectacles de danse traditionnelle, exposition d'artisanat authentique et dégustation de gastronomie congolaise le 20 février 2025.",
      content: `L'Ambassade organise la grande Journée Culturelle Congolaise 2025, un événement exceptionnel célébrant la richesse de notre patrimoine.

## Programme Culturel

### Spectacles Artistiques (14h-17h)
- **Danses Traditionnelles** : Groupes folkloriques de Rome
- **Musique Congolaise** : Concert live avec artistes locaux
- **Défilé de Mode** : Créations inspirées des tissus traditionnels
- **Poésie et Contes** : Récitals en lingala et français

### Exposition Artisanale (10h-19h)  
- **Masques et Sculptures** : Art traditionnel authentique
- **Textiles et Bijoux** : Créations d'artisans congolais
- **Peintures Contemporaines** : Artistes de la diaspora
- **Instruments de Musique** : Démonstrations et vente

### Gastronomie Congolaise (12h-18h)
- **Plats Traditionnels** : Pondu, liboke, chikwangue
- **Boissons Locales** : Jus de bissap, gingembre
- **Pâtisseries** : Mikate, beignets, mandazi
- **Atelier Cuisine** : Initiation aux recettes congolaises

### Informations Pratiques
- **Date** : Samedi 20 février 2025
- **Lieu** : Centre Culturel Villa Celimontana, Rome
- **Horaires** : 10h00 - 19h00
- **Entrée** : Gratuite
- **Transport** : Navettes depuis l'ambassade

Un événement familial pour découvrir et célébrer la beauté de la culture congolaise !`,
      category: "culturel",
      author: "Service Culturel",
      created_at: "2025-01-08T16:45:00Z",
      featured_image: "https://images.pexels.com/photos/4427612/pexels-photo-4427612.jpeg?w=600",
      views: 156,
      tags: ["culture", "événement", "rome", "tradition"],
      featured: false
    },
    {
      id: "4", 
      title: "Nouvelle Procédure de Demande de Passeport",
      slug: "nouvelle-procedure-passeport-2025",
      excerpt: "Mise en place d'une procédure simplifiée pour les demandes de passeport avec prise de rendez-vous obligatoire et nouveaux documents requis à partir du 1er février 2025.",
      content: `L'Ambassade informe de la mise en place d'une nouvelle procédure pour les demandes de passeport, effective dès le 1er février 2025.

## Changements Majeurs

### Prise de Rendez-vous Obligatoire
- Réservation en ligne via notre portail
- Aucune demande sans rendez-vous ne sera traitée
- Créneaux disponibles du lundi au vendredi
- Possibilité de rendez-vous le samedi matin (urgences)

### Documents Mis à Jour
**Documents Obligatoires** :
- Acte de naissance authentique (moins de 3 mois)
- Attestation de nationalité congolaise
- 4 photos biométriques récentes
- Justificatif de résidence en Italie
- Ancien passeport (si renouvellement)

**Nouveaux Requis** :
- Formulaire biométrique (nouveau modèle)
- Empreintes digitales (prise sur place)
- Certificat médical (pour première demande)

### Délais et Tarifs
- **Traitement Normal** : 20 jours ouvrables - 100€
- **Traitement Accéléré** : 10 jours ouvrables - 150€  
- **Traitement Urgent** : 48h - 200€
- **Remplacement** : 15 jours ouvrables - 120€

### Innovations Technologiques
- **Passeport Électronique** : Nouvelle génération avec puce
- **Suivi Temps Réel** : Notifications par SMS/email
- **Collecte Flexible** : Livraison à domicile disponible (frais supplémentaires)

Ces améliorations garantissent un service plus rapide et plus sécurisé pour tous nos concitoyens.`,
      category: "services",
      author: "Service Passeports",
      created_at: "2025-01-05T11:20:00Z",
      featured_image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600",
      views: 298,
      tags: ["passeport", "procédure", "biométrique", "nouveau"],
      featured: false
    },
    {
      id: "5",
      title: "Programme de Bourses d'Études 2025-2026",
      slug: "programme-bourses-etudes-2025-2026", 
      excerpt: "Lancement du programme de bourses d'études pour étudiants congolais souhaitant poursuivre leurs études supérieures en Italie. Candidatures ouvertes jusqu'au 31 mars 2025.",
      content: `L'Ambassade lance officiellement le Programme de Bourses d'Études 2025-2026 en partenariat avec les universités italiennes prestigieuses.

## Opportunités Disponibles

### Types de Bourses
**Bourses Complètes** (50 bourses disponibles)
- Frais de scolarité intégralement couverts
- Allocation mensuelle de 800€
- Logement universitaire garanti
- Assurance santé incluse

**Bourses Partielles** (100 bourses disponibles)  
- 75% des frais de scolarité couverts
- Allocation mensuelle de 400€
- Aide au logement de 200€/mois

### Domaines Prioritaires
- **Ingénierie** : Mines, géologie, pétrole, civil
- **Médecine** : Médecine générale, santé publique
- **Agriculture** : Agronomie, vétérinaire, foresterie
- **Économie** : Finance, commerce international
- **Sciences** : Informatique, mathématiques, physique
- **Droit** : Droit international, droits humains

### Universités Partenaires
- Università Bocconi (Milano) - Économie/Management
- Politecnico di Milano - Ingénierie  
- Università La Sapienza (Roma) - Médecine/Sciences
- Università di Bologna - Droit/Sciences Humaines
- Università di Padova - Agriculture/Vétérinaire

### Critères d'Éligibilité
- Nationalité congolaise (RDC)
- Diplôme d'État ou équivalent (minimum 60%)
- Maîtrise du français ou italien (certificat requis)
- Âge maximum : 25 ans (licence), 30 ans (master)
- Engagement de retour en RDC (2 ans minimum)

### Processus de Candidature
1. **Dossier Complet** avant le 31 mars 2025
2. **Pré-sélection** sur dossier (avril 2025)
3. **Entretiens** à l'ambassade (mai 2025)
4. **Résultats** communiqués fin juin 2025
5. **Départ** pour l'année académique 2025-2026

Ce programme s'inscrit dans notre vision de développement du capital humain congolais pour l'avenir de notre pays.`,
      category: "éducation",
      author: "Service Éducation",
      created_at: "2025-01-03T13:15:00Z",
      featured_image: "https://images.unsplash.com/photo-1521412972133-09705e2bb9f9?w=600",
      views: 412,
      tags: ["bourses", "éducation", "université", "étudiants"],
      featured: true
    },
    {
      id: "6",
      title: "Mission Commerciale Italienne en RDC",
      slug: "mission-commerciale-italienne-rdc-2025",
      excerpt: "Organisation d'une mission commerciale d'entreprises italiennes en République Démocratique du Congo du 10 au 17 avril 2025, visant à explorer de nouvelles opportunités d'affaires.",
      content: `L'Ambassade coordonne une importante mission commerciale d'entreprises italiennes en RDC, témoignant de l'intérêt croissant pour notre marché.

## Détails de la Mission

### Programme de la Mission (10-17 Avril 2025)
**Phase 1 : Kinshasa (10-13 Avril)**
- Réunions avec autorités gouvernementales
- Forum d'affaires avec entrepreneurs locaux
- Visites d'infrastructures stratégiques
- Rencontres B2B sectorielles

**Phase 2 : Lubumbashi (14-17 Avril)** 
- Visite du secteur minier
- Rencontres avec opérateurs locaux
- Exploration opportunités industrielles
- Signature de protocoles d'accord

### Secteurs Représentés
**Infrastructure & Construction** (15 entreprises)
- Travaux publics et bâtiment
- Ingénierie hydraulique
- Équipements industriels

**Mines & Métallurgie** (12 entreprises)
- Technologies d'extraction
- Transformation métallurgique
- Services miniers spécialisés

**Agroalimentaire** (10 entreprises)
- Technologies agricoles
- Transformation alimentaire
- Chaîne du froid

**Énergie & Environnement** (8 entreprises)
- Énergies renouvelables
- Efficacité énergétique
- Traitement des eaux

### Entreprises Participantes (sélection)
- **ENI** - Énergie et hydrocarbures
- **Astaldi** - Construction et infrastructure  
- **Ferrero** - Agroalimentaire
- **Leonardo** - Technologies avancées
- **Pirelli** - Industrie manufacturière

### Opportunités d'Investissement
- **Secteur Minier** : 2,5 milliards USD potentiels
- **Infrastructure** : 1,8 milliards USD projets
- **Agriculture** : 800 millions USD investissements
- **Énergie** : 1,2 milliards USD développements

### Support de l'Ambassade
- Facilitation des visas d'affaires
- Coordination avec autorités locales
- Organisation de réunions de haut niveau
- Suivi post-mission des partenariats

Cette mission historique ouvre de nouvelles perspectives pour le développement économique de nos deux pays.`,
      category: "économique",
      author: "Service Économique",
      created_at: "2024-12-28T09:30:00Z",
      featured_image: "https://images.unsplash.com/photo-1540492070870-891ac4f02e99?w=600",
      views: 187,
      tags: ["commerce", "mission", "investissement", "partenariat"],
      featured: false
    }
  ];
  
  useEffect(() => {
    fetchNews();
  }, [selectedCategory]);
  
  const fetchNews = async () => {
    try {
      setIsLoading(true);
      // Use comprehensive default data
      const filteredNews = selectedCategory === 'all' 
        ? fullNewsData 
        : fullNewsData.filter(article => article.category === selectedCategory);
      
      setNews(filteredNews);
      
      // Extract unique categories
      const uniqueCategories = ['all', ...new Set(fullNewsData.map(article => article.category))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Error fetching news:', error);
      setNews(fullNewsData);
      setCategories(['all', 'services', 'diplomatique', 'culturel', 'éducation', 'économique']);
    } finally {
      setIsLoading(false);
    }
  };
  
  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Chargement des actualités...</p>
      </div>
    );
  }
  
  return (
    <div className="news-page">
      <div className="page-header">
        <div className="page-header-bg">
          <img 
            src="https://images.unsplash.com/photo-1713930517076-18a9fd284cfb?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njd8MHwxfHNlYXJjaHwzfHxkaXBsb21hdGljJTIwbWVldGluZ3xlbnwwfHx8fDE3NTU2ODEwOTF8MA&ixlib=rb-4.1.0&q=85"
            alt="Actualités de l'Ambassade"
            className="page-header-image"
          />
          <div className="page-header-overlay"></div>
        </div>
        <div className="container mx-auto px-4">
          <h1 className="page-title">Actualités et Annonces</h1>
          <p className="page-subtitle">Restez informé des dernières nouvelles de l'ambassade</p>
          <p className="page-description">
            Découvrez les dernières actualités, annonces officielles et événements de l'Ambassade 
            de la République Démocratique du Congo en Italie.
          </p>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-12">
        {/* Category Filter */}
        <div className="news-filters">
          <h2 className="filter-title">Filtrer par Catégorie</h2>
          <div className="filter-tabs">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                className="filter-button"
                onClick={() => setSelectedCategory(category)}
              >
                {category === 'all' ? 'Toutes' : 
                 category === 'services' ? 'Services' :
                 category === 'diplomatique' ? 'Diplomatique' :
                 category === 'culturel' ? 'Culturel' :
                 category === 'éducation' ? 'Éducation' :
                 category === 'économique' ? 'Économique' :
                 category.charAt(0).toUpperCase() + category.slice(1)}
              </Button>
            ))}
          </div>
        </div>
        
        {/* Featured News Section */}
        <div className="featured-news-section">
          <h2 className="section-title">Actualités à la Une</h2>
          <div className="featured-news-grid">
            {news.filter(article => article.featured).slice(0, 2).map((article) => (
              <Card key={article.id} className="featured-news-card">
                <div className="featured-news-image">
                  <img 
                    src={article.featured_image} 
                    alt={article.title}
                    className="featured-img"
                  />
                  <Badge className="featured-label">
                    <Star className="h-3 w-3 mr-1" />
                    À la Une
                  </Badge>
                </div>
                <CardHeader>
                  <div className="news-meta-featured">
                    <Badge variant="outline" className="news-category-badge">
                      {article.category}
                    </Badge>
                    <div className="news-stats">
                      <span className="news-date">
                        {new Date(article.created_at).toLocaleDateString('fr-FR')}
                      </span>
                      <span className="news-views">
                        <Eye className="h-4 w-4 mr-1" />
                        {article.views}
                      </span>
                    </div>
                  </div>
                  <CardTitle className="featured-news-title">{article.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="featured-news-excerpt">
                    {article.excerpt}
                  </CardDescription>
                  <div className="news-tags">
                    {article.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="secondary" className="news-tag">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <Link to={`/news/${article.slug}`}>
                    <Button className="read-featured-button">
                      Lire l'Article Complet
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        
        {/* All News Grid */}
        <div className="all-news-section">
          <h2 className="section-title">Toutes les Actualités</h2>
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
                        {new Date(article.created_at).toLocaleDateString('fr-FR')}
                      </span>
                      <span className="news-views">
                        <Eye className="h-4 w-4 mr-1" />
                        {article.views}
                      </span>
                    </div>
                  </div>
                  <CardTitle className="news-title-detailed">{article.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="news-content-preview">
                    {article.excerpt}
                  </CardDescription>
                  <div className="news-tags">
                    {article.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="news-tag">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="news-actions">
                    <Link to={`/news/${article.slug}`}>
                      <Button className="read-article-button">
                        Lire Plus
                        <ChevronRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                    <span className="article-author">par {article.author}</span>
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

// COMPLETE Contact Page  
export const CompleteContactPage = () => {
  const [contactForm, setContactForm] = useState({
    type: 'general',
    full_name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    department: 'general',
    priority: 'normal',
    appointment_requested: false,
    preferred_date: '',
    preferred_time: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await axios.post(`${API}/contact`, contactForm);
      
      setSubmitMessage(`Message envoyé avec succès! Numéro de référence: ${response.data.reference_number}`);
      setContactForm({
        type: 'general',
        full_name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        department: 'general',
        priority: 'normal',
        appointment_requested: false,
        preferred_date: '',
        preferred_time: ''
      });
    } catch (error) {
      setSubmitMessage('Erreur lors de l\'envoi du message. Veuillez réessayer.');
    }
    
    setIsSubmitting(false);
  };
  
  return (
    <div className="contact-page">
      <div className="page-header">
        <div className="page-header-bg">
          <img 
            src="https://images.unsplash.com/photo-1573181759662-1c146525b21f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwxfHxnb3Zlcm5tZW50JTIwYnVpbGRpbmd8ZW58MHx8fHwxNzU1Njc3ODgwfDA&ixlib=rb-4.1.0&q=85"
            alt="Contact Ambassade"
            className="page-header-image"
          />
          <div className="page-header-overlay"></div>
        </div>
        <div className="container mx-auto px-4">
          <h1 className="page-title">Contacter l'Ambassade</h1>
          <p className="page-subtitle">Contactez notre équipe consulaire</p>
          <p className="page-description">
            L'équipe de l'Ambassade de la République Démocratique du Congo est à votre disposition 
            pour répondre à toutes vos questions et vous assister dans vos démarches.
          </p>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-12">
        <div className="contact-layout">
          {/* Contact Information */}
          <div className="contact-info">
            <Card className="contact-info-card">
              <CardHeader>
                <CardTitle>Informations de Contact</CardTitle>
                <CardDescription>Toutes les informations pour nous joindre</CardDescription>
              </CardHeader>
              <CardContent className="contact-details">
                <div className="contact-item">
                  <MapPin className="h-6 w-6 text-embassy-blue" />
                  <div>
                    <h4 className="contact-label">Adresse</h4>
                    <p className="contact-value">
                      Via di Villa San Filippo, 8<br />
                      00162 Roma, Italie
                    </p>
                  </div>
                </div>
                
                <div className="contact-item">
                  <Phone className="h-6 w-6 text-embassy-blue" />
                  <div>
                    <h4 className="contact-label">Téléphone</h4>
                    <p className="contact-value">+39 06 8540 2341</p>
                    <p className="emergency-contact">Urgence 24h/24: +39 342 123 4567</p>
                  </div>
                </div>
                
                <div className="contact-item">
                  <Mail className="h-6 w-6 text-embassy-blue" />
                  <div>
                    <h4 className="contact-label">Email</h4>
                    <p className="contact-value">info@ambassade-rdc.it</p>
                    <p className="contact-value">consular@ambassade-rdc.it</p>
                    <p className="contact-value">visa@ambassade-rdc.it</p>
                  </div>
                </div>
                
                <div className="contact-item">
                  <Clock className="h-6 w-6 text-embassy-blue" />
                  <div>
                    <h4 className="contact-label">Heures d'Ouverture</h4>
                    <p className="contact-value">
                      <strong>Lundi - Vendredi:</strong> 9h00 - 17h00<br />
                      <strong>Samedi:</strong> 9h00 - 13h00<br />
                      <strong>Dimanche:</strong> Fermé
                    </p>
                    <p className="emergency-hours">Services d'Urgence: 24h/24, 7j/7</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Departments */}
            <Card className="departments-card">
              <CardHeader>
                <CardTitle>Départements Spécialisés</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="departments-list">
                  <div className="department-item">
                    <FileText className="h-5 w-5 text-embassy-blue" />
                    <div>
                      <h4>Services Consulaires</h4>
                      <p>Passeports, visas, légalisation</p>
                    </div>
                  </div>
                  <div className="department-item">
                    <Users className="h-5 w-5 text-embassy-blue" />
                    <div>
                      <h4>Affaires Sociales</h4>
                      <p>Assistance citoyens, rapatriement</p>
                    </div>
                  </div>
                  <div className="department-item">
                    <Briefcase className="h-5 w-5 text-embassy-blue" />
                    <div>
                      <h4>Commerce & Économie</h4>
                      <p>Relations d'affaires, investissements</p>
                    </div>
                  </div>
                  <div className="department-item">
                    <Globe className="h-5 w-5 text-embassy-blue" />
                    <div>
                      <h4>Affaires Culturelles</h4>
                      <p>Événements, bourses, échanges</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Map Placeholder */}
            <Card className="map-card">
              <CardContent className="p-0">
                <div className="map-placeholder">
                  <MapPin className="h-12 w-12 text-embassy-blue mb-2" />
                  <p className="text-sm text-gray-600">Carte Interactive</p>
                  <p className="text-xs text-gray-500">Via di Villa San Filippo, 8 - Roma</p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Voir sur Google Maps
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Contact Form with Appointment Booking */}
          <div className="contact-form-section">
            <Card className="contact-form-card">
              <CardHeader>
                <CardTitle>Formulaire de Contact</CardTitle>
                <CardDescription>
                  Remplissez ce formulaire pour nous contacter ou demander un rendez-vous
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="contact-form">
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Type de Demande *</label>
                      <Select 
                        value={contactForm.type} 
                        onValueChange={(value) => setContactForm(prev => ({...prev, type: value}))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">Demande Générale</SelectItem>
                          <SelectItem value="appointment">Prise de Rendez-vous</SelectItem>
                          <SelectItem value="complaint">Réclamation</SelectItem>
                          <SelectItem value="business">Affaires & Commerce</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label">Priorité</label>
                      <Select 
                        value={contactForm.priority} 
                        onValueChange={(value) => setContactForm(prev => ({...prev, priority: value}))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="normal">Normale</SelectItem>
                          <SelectItem value="urgent">Urgente</SelectItem>
                          <SelectItem value="high">Haute Priorité</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Nom Complet *</label>
                      <Input
                        required
                        value={contactForm.full_name}
                        onChange={(e) => setContactForm(prev => ({...prev, full_name: e.target.value}))}
                        placeholder="Entrez votre nom complet"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label">Email *</label>
                      <Input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm(prev => ({...prev, email: e.target.value}))}
                        placeholder="votre.email@exemple.com"
                      />
                    </div>
                  </div>
                  
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Téléphone</label>
                      <Input
                        value={contactForm.phone}
                        onChange={(e) => setContactForm(prev => ({...prev, phone: e.target.value}))}
                        placeholder="+39 123 456 789"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label">Département</label>
                      <Select 
                        value={contactForm.department} 
                        onValueChange={(value) => setContactForm(prev => ({...prev, department: value}))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">Services Généraux</SelectItem>
                          <SelectItem value="consular">Services Consulaires</SelectItem>
                          <SelectItem value="visa">Département Visa</SelectItem>
                          <SelectItem value="business">Affaires Économiques</SelectItem>
                          <SelectItem value="cultural">Affaires Culturelles</SelectItem>
                          <SelectItem value="social">Affaires Sociales</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Sujet *</label>
                    <Input
                      required
                      value={contactForm.subject}
                      onChange={(e) => setContactForm(prev => ({...prev, subject: e.target.value}))}
                      placeholder="Objet de votre message"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Message *</label>
                    <Textarea
                      required
                      rows={6}
                      value={contactForm.message}
                      onChange={(e) => setContactForm(prev => ({...prev, message: e.target.value}))}
                      placeholder="Décrivez votre demande en détail..."
                    />
                  </div>
                  
                  {/* Appointment Section */}
                  <div className="appointment-section">
                    <div className="form-group">
                      <label className="form-checkbox">
                        <input
                          type="checkbox"
                          checked={contactForm.appointment_requested}
                          onChange={(e) => setContactForm(prev => ({...prev, appointment_requested: e.target.checked}))}
                        />
                        <span className="checkmark"></span>
                        Je souhaite prendre un rendez-vous
                      </label>
                    </div>
                    
                    {contactForm.appointment_requested && (
                      <div className="appointment-details">
                        <div className="form-grid">
                          <div className="form-group">
                            <label className="form-label">Date Préférée</label>
                            <Input
                              type="date"
                              value={contactForm.preferred_date}
                              onChange={(e) => setContactForm(prev => ({...prev, preferred_date: e.target.value}))}
                              min={new Date().toISOString().split('T')[0]}
                            />
                          </div>
                          
                          <div className="form-group">
                            <label className="form-label">Heure Préférée</label>
                            <Select 
                              value={contactForm.preferred_time} 
                              onValueChange={(value) => setContactForm(prev => ({...prev, preferred_time: value}))}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Choisir une heure" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="09:00">09:00</SelectItem>
                                <SelectItem value="09:30">09:30</SelectItem>
                                <SelectItem value="10:00">10:00</SelectItem>
                                <SelectItem value="10:30">10:30</SelectItem>
                                <SelectItem value="11:00">11:00</SelectItem>
                                <SelectItem value="11:30">11:30</SelectItem>
                                <SelectItem value="14:00">14:00</SelectItem>
                                <SelectItem value="14:30">14:30</SelectItem>
                                <SelectItem value="15:00">15:00</SelectItem>
                                <SelectItem value="15:30">15:30</SelectItem>
                                <SelectItem value="16:00">16:00</SelectItem>
                                <SelectItem value="16:30">16:30</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        
                        <div className="appointment-notice">
                          <AlertCircle className="h-4 w-4 text-blue-600" />
                          <p className="text-sm text-blue-800">
                            Votre demande de rendez-vous sera examinée et vous recevrez une confirmation par email dans les 24h.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <Button
                    type="submit"
                    className="submit-button"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="loading-spinner-small"></div>
                        Envoi en cours...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Envoyer le Message
                      </>
                    )}
                  </Button>
                  
                  {submitMessage && (
                    <div className={`form-message ${submitMessage.includes('succès') ? 'success' : 'error'}`}>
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