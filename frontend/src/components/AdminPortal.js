import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar } from './ui/calendar';
import {
  Settings,
  BarChart3,
  Users,
  FileText,
  Image,
  Calendar as CalendarIcon,
  Mail,
  Upload,
  Edit,
  Trash2,
  Plus,
  Save,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Star,
  Globe,
  Mountain,
  Briefcase,
  Shield,
  IdCard,
  Building,
  Camera,
  Video,
  Newspaper
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminLogin = ({ onLogin }) => {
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
      onLogin(response.data.user, response.data.access_token);
    } catch (error) {
      setError('Identifiants invalides');
    }

    setIsLoading(false);
  };

  return (
    <div className="admin-login-container">
      <Card className="admin-login-card">
        <CardHeader className="text-center">
          <CardTitle>Administration de l'Ambassade</CardTitle>
          <CardDescription>Accédez au panneau d'administration</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="form-group">
              <label className="form-label">Nom d'utilisateur</label>
              <Input
                required
                value={credentials.username}
                onChange={(e) => setCredentials(prev => ({...prev, username: e.target.value}))}
                placeholder="admin"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <Input
                type="password"
                required
                value={credentials.password}
                onChange={(e) => setCredentials(prev => ({...prev, password: e.target.value}))}
                placeholder="Entrez votre mot de passe"
              />
            </div>
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}
            <Button
              type="submit"
              className="admin-login-button"
              disabled={isLoading}
            >
              {isLoading ? 'Connexion...' : 'Se Connecter'}
            </Button>
          </form>
          <div className="admin-login-help">
            <p className="text-sm text-gray-600">
              Identifiants par défaut pour les tests:
            </p>
            <p className="text-sm font-mono">admin / DRC2024Embassy!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const AdminDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [services, setServices] = useState([]);
  const [news, setNews] = useState([]);
  const [mediaFiles, setMediaFiles] = useState([]);
  const [appointments, setAppoints] = useState([]);
  const [contacts, setContacts] = useState([]);
  
  // Form states
  const [editingService, setEditingService] = useState(null);
  const [editingNews, setEditingNews] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [calendarData, setCalendarData] = useState({});

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const headers = { Authorization: `Bearer ${token}` };

      const [dashboardRes, servicesRes, newsRes, mediaRes, appointmentsRes, contactsRes] = await Promise.all([
        axios.get(`${API}/admin/dashboard`, { headers }),
        axios.get(`${API}/admin/services`, { headers }),
        axios.get(`${API}/admin/news`, { headers }),
        axios.get(`${API}/admin/media`, { headers }),
        axios.get(`${API}/admin/appointments`, { headers }),
        axios.get(`${API}/admin/contacts`, { headers })
      ]);

      setStats(dashboardRes.data.stats);
      setServices(servicesRes.data);
      setNews(newsRes.data);
      setMediaFiles(mediaRes.data);
      setAppoints(appointmentsRes.data);
      setContacts(contactsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      if (error.response?.status === 401) {
        onLogout();
      }
    }
  };

  const handleFileUpload = async (file, category = 'general', album = 'general', alt = {fr:'',en:'',it:''}) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', category);
      formData.append('album', album);
      formData.append('alt_text_fr', alt.fr || '');
      formData.append('alt_text_en', alt.en || '');
      formData.append('alt_text_it', alt.it || '');

      const token = localStorage.getItem('adminToken');
      const response = await axios.post(`${API}/admin/media/upload`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      fetchDashboardData(); // Refresh data
      return response.data;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  };

  const createOrUpdateService = async (serviceData) => {
    try {
      const token = localStorage.getItem('adminToken');
      const headers = { Authorization: `Bearer ${token}` };

      if (editingService && editingService.id) {
        await axios.put(`${API}/admin/services/${editingService.id}`, serviceData, { headers });
      } else {
        await axios.post(`${API}/admin/services`, serviceData, { headers });
      }

      setEditingService(null);
      fetchDashboardData();
    } catch (error) {
      console.error('Error saving service:', error);
    }
  };

  const updateMedia = async (mediaId, update) => {
    try {
      const token = localStorage.getItem('adminToken');
      const headers = { Authorization: `Bearer ${token}` };
      await axios.put(`${API}/admin/media/${mediaId}`, update, { headers });
    } catch (e) {
      console.error('Error updating media', e);
    }
  };

  const createOrUpdateNews = async (newsData) => {
    try {
      const token = localStorage.getItem('adminToken');
      const headers = { Authorization: `Bearer ${token}` };

      if (editingNews && editingNews.id) {
        await axios.put(`${API}/admin/news/${editingNews.id}`, newsData, { headers });
      } else {
        await axios.post(`${API}/admin/news`, newsData, { headers });
      }

      setEditingNews(null);
      fetchDashboardData();
    } catch (error) {
      console.error('Error saving news:', error);
    }
  };

  // Dashboard Overview Tab
  const DashboardOverview = () => (
    <div className="dashboard-overview">
      <div className="dashboard-header">
        <h2 className="dashboard-title">Tableau de Bord</h2>
        <p className="dashboard-subtitle">Vue d'ensemble de l'activité de l'ambassade</p>
      </div>

      {stats && (
        <div className="dashboard-stats-grid">
          <Card className="stat-card">
            <CardHeader className="stat-header">
              <div className="stat-icon">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle className="stat-title">Demandes de Service</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="stat-number">{stats.service_requests?.total || 0}</div>
              <div className="stat-label">
                {stats.service_requests?.pending || 0} en attente
              </div>
            </CardContent>
          </Card>

          <Card className="stat-card">
            <CardHeader className="stat-header">
              <div className="stat-icon">
                <CalendarIcon className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle className="stat-title">Rendez-vous</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="stat-number">{stats.appointments?.total || 0}</div>
              <div className="stat-label">
                {stats.appointments?.upcoming || 0} à venir
              </div>
            </CardContent>
          </Card>

          <Card className="stat-card">
            <CardHeader className="stat-header">
              <div className="stat-icon">
                <Mail className="h-6 w-6 text-orange-600" />
              </div>
              <CardTitle className="stat-title">Messages</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="stat-number">{stats.contacts?.total || 0}</div>
              <div className="stat-label">
                {stats.contacts?.unread || 0} non lus
              </div>
            </CardContent>
          </Card>

          <Card className="stat-card">
            <CardHeader className="stat-header">
              <div className="stat-icon">
                <Newspaper className="h-6 w-6 text-purple-600" />
              </div>
              <CardTitle className="stat-title">Articles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="stat-number">{stats.news?.total || 0}</div>
              <div className="stat-label">
                {stats.news?.published || 0} publiés
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="dashboard-recent-activity">
        <Card className="activity-card">
          <CardHeader>
            <CardTitle>Activité Récente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="activity-list">
              <div className="activity-item">
                <div className="activity-icon">
                  <FileText className="h-4 w-4 text-blue-600" />
                </div>
                <div className="activity-content">
                  <p className="activity-title">Nouvelle demande de visa</p>
                  <p className="activity-time">Il y a 2 heures</p>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-icon">
                  <CalendarIcon className="h-4 w-4 text-green-600" />
                </div>
                <div className="activity-content">
                  <p className="activity-title">Rendez-vous confirmé</p>
                  <p className="activity-time">Il y a 4 heures</p>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-icon">
                  <Mail className="h-4 w-4 text-orange-600" />
                </div>
                <div className="activity-content">
                  <p className="activity-title">Nouveau message de contact</p>
                  <p className="activity-time">Il y a 6 heures</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // Services Management Tab
  const ServicesManagement = () => (
    <div className="services-management">
      <div className="management-header">
        <h2 className="management-title">Gestion des Services</h2>
        <Button 
          onClick={() => setEditingService({})}
          className="add-button"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nouveau Service
        </Button>
      </div>

      <div className="services-grid">
        {services.map((service) => (
          <Card key={service.id} className="service-management-card">
            <CardHeader>
              <div className="service-management-header">
                <CardTitle className="service-management-title">
                  {service.title?.fr || service.title}
                </CardTitle>
                <div className="service-management-actions">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditingService(service)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="service-management-description">
                {service.description?.fr || service.description}
              </p>
              <div className="service-management-details">
                <Badge variant="secondary">
                  {service.processing_time?.fr || service.processing_time}
                </Badge>
                <Badge variant={service.active ? "default" : "destructive"}>
                  {service.active ? "Actif" : "Inactif"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {editingService && (
        <div className="service-editor-modal">
          <Card className="service-editor-card">
            <CardHeader>
              <CardTitle>
                {editingService.id ? "Modifier le Service" : "Nouveau Service"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ServiceEditor
                service={editingService}
                onSave={createOrUpdateService}
                onCancel={() => setEditingService(null)}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );

  // Media Management Tab
  const [albumFilter, setAlbumFilter] = useState('');
  const filterAlbum = async (album) => {
    setAlbumFilter(album);
    const token = localStorage.getItem('adminToken');
    const headers = { Authorization: `Bearer ${token}` };
    const url = `${API}/admin/media${album?`?album=${album}`:''}`;
    const res = await axios.get(url, { headers });
    setMediaFiles(res.data||[]);
  };

  const MediaManagement = () => (
    <div className="media-management">
        <div className="flex gap-2 items-center">
          <select id="albumSelect" className="embassy-select w-48">
            <option value="general">Album: Général</option>
            <option value="home_hero">Album: Accueil (Bannière)</option>
            <option value="home_activities">Album: Activités</option>
            <option value="ambassador">Album: Ambassadeur</option>
            <option value="tourism_nature">Album: Tourisme - Nature</option>
            <option value="tourism_culture">Album: Tourisme - Culture</option>
            <option value="documents">Album: Documents</option>
          </select>
          <input type="text" id="altFr" placeholder="Alt (FR)" className="input-alt" />
          <input type="text" id="altEn" placeholder="Alt (EN)" className="input-alt" />
          <input type="text" id="altIt" placeholder="Alt (IT)" className="input-alt" />
        </div>

      <div className="management-header">
        <h2 className="management-title">Médiathèque</h2>
        <div className="media-upload-section">
          <input
            type="file"
            id="media-upload"
            className="hidden"
            accept="image/*,video/*,.pdf,.doc,.docx"
            onChange={(e) => {
              if (e.target.files[0]) {
                const albumSel = document.getElementById('albumSelect');
                const album = albumSel ? albumSel.value : 'general';
                const alt = { fr: document.getElementById('altFr')?.value || '', en: document.getElementById('altEn')?.value || '', it: document.getElementById('altIt')?.value || '' };
                handleFileUpload(e.target.files[0], 'general', album, alt);
              }
            }}
          />
          <Button 
            onClick={() => document.getElementById('media-upload').click()}
            className="upload-button"
          >
            <Upload className="h-4 w-4 mr-2" />
            Télécharger un Fichier
          </Button>
        </div>
      </div>

      <div className="media-categories">
        <div className="category-filters">
          <Button variant="outline" size="sm">Toutes</Button>
          <Button variant="outline" size="sm">Images</Button>
          <Button variant="outline" size="sm">Documents</Button>
          <Button variant="outline" size="sm">Vidéos</Button>
        </div>
      </div>

      <div className="media-grid">
        {mediaFiles.map((file) => (
          <Card key={file.id} className="media-file-card">
            <div className="media-file-preview">
              {file.file_type === 'image' ? (
                <img 
                  src={`${BACKEND_URL}${file.file_url}`}
                  alt={file.alt_text?.fr || file.original_filename}
                  className="media-preview-image"
                />
              ) : file.file_type === 'video' ? (
                <div className="media-preview-video">
                  <Video className="h-12 w-12 text-gray-400" />
                </div>
              ) : (
                <div className="media-preview-document">
                  <FileText className="h-12 w-12 text-gray-400" />
                </div>
              )}
            </div>
            <CardContent className="media-file-info">
              <p className="media-file-name">{file.original_filename}</p>
              <p className="media-file-size">{Math.round(file.file_size / 1024)} KB</p>
              <Badge variant="secondary" className="media-file-type">
                {file.file_type}
              </Badge>
              
              {/* Order Field */}
              <div className="media-controls mt-3">
                <div className="flex items-center gap-2 mb-2">
                  <label className="text-sm font-medium">Ordre:</label>
                  <Input
                    type="number"
                    value={file.order || 0}
                    onChange={(e) => {
                      const newOrder = parseInt(e.target.value) || 0;
                      updateMedia(file.id, { order: newOrder }).then(() => {
                        fetchDashboardData();
                      });
                    }}
                    onBlur={() => {
                      // Trigger refresh after blur
                      setTimeout(() => fetchDashboardData(), 500);
                    }}
                    className="w-20 h-8 text-sm"
                    min="0"
                    data-testid={`order-field-${file.id}`}
                  />
                </div>
                
                {/* Featured Toggle */}
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant={file.featured ? "default" : "outline"}
                    onClick={() => {
                      const newFeatured = !file.featured;
                      updateMedia(file.id, { featured: newFeatured }).then(() => {
                        fetchDashboardData();
                      });
                    }}
                    className="h-8 text-xs"
                    data-testid={`featured-toggle-${file.id}`}
                  >
                    <Star className="h-3 w-3 mr-1" />
                    {file.featured ? 'Featured' : 'Set Featured'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );


  // News Tab - basic functional version
  const NewsTab = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null);
    const currentLanguage = (typeof window !== 'undefined' && localStorage.getItem('siteLanguage')) || 'fr';
    const pickText = (val) => {
      if (!val) return '';
      if (typeof val === 'string') return val;
      if (typeof val === 'object') return val[currentLanguage] || val.fr || Object.values(val)[0] || '';
      return String(val);
    };

    const token = localStorage.getItem('adminToken');
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API}/admin/news`, { headers });
        setItems(res.data || []);
      } catch (e) {
        setItems([]);
      } finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const saveNews = async (data) => {
      // Normalize to multilingual structure
      const normalize = (v) => (typeof v === 'object' ? v : { fr: v || '', en: v || '', it: v || '' });
      const payload = {
        ...data,
        title: normalize(data.title),
        excerpt: normalize(data.excerpt),
        content: normalize(data.content),
        status: data.status || 'published',
        slug: data.slug || (pickText(data.title).toLowerCase().replace(/\s+/g, '-').slice(0,60) || `article-${Date.now()}`)
      };
      if (data.id) await axios.put(`${API}/admin/news/${data.id}`, payload, { headers });
      else await axios.post(`${API}/admin/news`, payload, { headers });
      await load();
      setEditing(null);
    };

    return (
      <div className="p-6">
        <div className="management-header">
          <h2 className="management-title">Actualités</h2>
          <Button onClick={() => setEditing({ title: {fr:'',en:'',it:''}, excerpt:{fr:'',en:'',it:''}, content:{fr:'',en:'',it:''} })}>Nouveau</Button>
        </div>

        {loading ? (
          <div className="loading-container"><div className="loading-spinner-small" /></div>
        ) : items.length === 0 ? (
          <div className="empty-state"><h3>Aucune actualité</h3></div>
        ) : (
          <div className="grid gap-4">
            {items.map((item) => (
              <Card key={item.id} className="p-4">
                <h3 className="font-bold">{pickText(item.title)}</h3>
                <p className="text-sm text-gray-600">{pickText(item.excerpt)}</p>
                <Button size="sm" onClick={() => setEditing(item)}>Modifier</Button>
              </Card>
            ))}
          </div>
        )}

        {editing && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-2xl">
              <CardHeader>
                <CardTitle>{editing.id ? 'Modifier' : 'Nouveau'} Article</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="mb-2 font-semibold">Titres</h4>
                    {['fr','en','it'].map((lng) => (
                      <div className="mb-2" key={`t-${lng}`}>
                        <label className="form-label">Titre ({lng.toUpperCase()})</label>
                        <Input 
                          value={(typeof editing.title === 'object' ? editing.title?.[lng] : editing.title) || ''}
                          onChange={(e) => setEditing((prev) => ({...prev, title: typeof prev.title==='object' ? {...prev.title, [lng]: e.target.value} : { fr: e.target.value, en: e.target.value, it: e.target.value }}))}
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <h4 className="mb-2 font-semibold">Extraits</h4>
                    {['fr','en','it'].map((lng) => (
                      <div className="mb-2" key={`e-${lng}`}>
                        <label className="form-label">Extrait ({lng.toUpperCase()})</label>
                        <Input 
                          value={(typeof editing.excerpt === 'object' ? editing.excerpt?.[lng] : editing.excerpt) || ''}
                          onChange={(e) => setEditing((prev) => ({...prev, excerpt: typeof prev.excerpt==='object' ? {...prev.excerpt, [lng]: e.target.value} : { fr: e.target.value, en: e.target.value, it: e.target.value }}))}
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <h4 className="mb-2 font-semibold">Contenus</h4>
                    {['fr','en','it'].map((lng) => (
                      <div className="mb-2" key={`c-${lng}`}>
                        <label className="form-label">Contenu ({lng.toUpperCase()})</label>
                        <Textarea 
                          rows={5}
                          value={(typeof editing.content === 'object' ? editing.content?.[lng] : editing.content) || ''}
                          onChange={(e) => setEditing((prev) => ({...prev, content: typeof prev.content==='object' ? {...prev.content, [lng]: e.target.value} : { fr: e.target.value, en: e.target.value, it: e.target.value }}))}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Slug</label>
                      <Input value={editing.slug || ''} onChange={(e)=>setEditing(prev=>({...prev, slug: e.target.value}))} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Statut</label>
                      <Select value={editing.status || 'published'} onValueChange={(v)=>setEditing(prev=>({...prev, status: v}))}>
                        <SelectTrigger className="embassy-select"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Brouillon</SelectItem>
                          <SelectItem value="published">Publié</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => setEditing(null)} variant="outline">Annuler</Button>
                    <Button onClick={() => saveNews(editing)}>Sauvegarder</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    );
  };

  // Contacts Tab - basic functional version
  const ContactsTab = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem('adminToken');
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API}/admin/contacts`, { headers });
        setItems(res.data || []);
      } catch (e) {
        setItems([]);
      } finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const updateStatus = async (id, status) => {
      await axios.put(`${API}/admin/contacts/${id}`, { status }, { headers });
      await load();
    };

    return (
      <div className="p-6">
        <div className="management-header">
          <h2 className="management-title">Messages</h2>
        </div>

        {loading ? (
          <div className="loading-container"><div className="loading-spinner-small" /></div>
        ) : items.length === 0 ? (
          <div className="empty-state"><h3>Aucun message</h3></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left">
                  <th className="p-3">Nom</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Sujet</th>
                  <th className="p-3">Statut</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-t">
                    <td className="p-3">{item.full_name}</td>
                    <td className="p-3">{item.email}</td>
                    <td className="p-3">{item.subject}</td>
                    <td className="p-3">{item.status}</td>
                    <td className="p-3 flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => updateStatus(item.id, 'assigned')}>Assigner</Button>
                      <Button size="sm" variant="outline" onClick={() => updateStatus(item.id, 'resolved')}>Résoudre</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  // Appointments Tab - basic functional version
  const AppointmentsTab = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dateFilter, setDateFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const token = localStorage.getItem('adminToken');
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      setLoading(true);
      try {
        const params = [];
        if (dateFilter) params.push(`date=${encodeURIComponent(dateFilter)}`);
        if (statusFilter) params.push(`status=${encodeURIComponent(statusFilter)}`);
        const url = `${API}/admin/appointments${params.length?`?${params.join('&')}`:''}`;
        const res = await axios.get(url, { headers });
        setItems(res.data || []);
      } catch (e) {
        setItems([]);
      } finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const updateStatus = async (id, action) => {
      await axios.put(`${API}/admin/appointments/${id}/status?action=${action}`, {}, { headers });
      await load();
    };

    const reschedule = async (id) => {
      const new_date = prompt('Nouvelle date (YYYY-MM-DD)');
      const new_time = prompt('Nouvelle heure (HH:MM)');
      if (!new_date || !new_time) return;
      await axios.put(`${API}/admin/appointments/${id}/reschedule?new_date=${encodeURIComponent(new_date)}&new_time=${encodeURIComponent(new_time)}`, {}, { headers });
      await load();
    };

    return (
      <div className="p-6">
        <div className="management-header">
          <h2 className="management-title">Rendez-vous</h2>
          <div className="flex gap-3">
            <Input placeholder="Date YYYY-MM-DD" value={dateFilter} onChange={(e)=>setDateFilter(e.target.value)} />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-56 embassy-select"><SelectValue placeholder="Statut" /></SelectTrigger>


              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="scheduled">Planifié</SelectItem>
                <SelectItem value="confirmed">Confirmé</SelectItem>
                <SelectItem value="completed">Terminé</SelectItem>
                <SelectItem value="cancelled">Annulé</SelectItem>
                <SelectItem value="no_show">Absent</SelectItem>
                <SelectItem value="rejected">Rejeté</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={load}>Actualiser</Button>
          </div>
        </div>

        {loading ? (
          <div className="loading-container"><div className="loading-spinner-small" /></div>
        ) : items.length === 0 ? (
          <div className="empty-state"><h3>Aucun rendez-vous</h3></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left">
                  <th className="p-3">Date</th>
                  <th className="p-3">Heure</th>
                  <th className="p-3">Service</th>
                  <th className="p-3">Client</th>
                  <th className="p-3">Statut</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it)=> (
                  <tr key={it.id} className="border-t">
                    <td className="p-3">{it.date}</td>
                    <td className="p-3">{it.time}</td>
                    <td className="p-3">{it.service_id}</td>
                    <td className="p-3">{it.client_name} ({it.client_email})</td>
                    <td className="p-3">{it.status}</td>
                    <td className="p-3 flex gap-2">
                      <Button size="sm" variant="outline" onClick={()=>updateStatus(it.id,'confirm')}>Confirmer</Button>
                      <Button size="sm" variant="outline" onClick={()=>updateStatus(it.id,'complete')}>Terminer</Button>
                      <Button size="sm" variant="outline" onClick={()=>updateStatus(it.id,'cancel')}>Annuler</Button>
                      <Button size="sm" variant="outline" onClick={()=>updateStatus(it.id,'no_show')}>Absent</Button>
                      <Button size="sm" variant="destructive" onClick={()=>updateStatus(it.id,'reject')}>Rejeter</Button>
                      <Button size="sm" onClick={()=>reschedule(it.id)}>Reprogrammer</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  // Calendar Tab
  const CalendarTab = () => {
    const [month, setMonth] = useState(() => new Date().toISOString().slice(0,7)); // YYYY-MM
    const [blocks, setBlocks] = useState([]);
    const [services, setServices] = useState([]);
    const [selDate, setSelDate] = useState("");
    const [selService, setSelService] = useState("");
    const [slots, setSlots] = useState([]);
    const [appts, setAppts] = useState([]);

    const token = localStorage.getItem('adminToken');
    const headers = { Authorization: `Bearer ${token}` };

    const loadBlocks = async () => {
      const res = await axios.get(`${API}/admin/calendar/blocks?month=${month}`, { headers });
      setBlocks(res.data||[]);
    };
    const loadServices = async () => {
      const res = await axios.get(`${API}/admin/services`, { headers });
      setServices(res.data||[]);
      if ((res.data||[]).length>0) setSelService(res.data[0].id);
    };

    useEffect(()=>{ loadBlocks(); loadServices(); }, [month]);

    useEffect(()=>{
      const run = async () => {
        setSlots([]); setAppts([]);
        if (!selDate || !selService) return;
        const avail = await axios.get(`${API}/availability?date=${selDate}&service_id=${selService}`);
        setSlots(avail.data.slots||[]);
        const a = await axios.get(`${API}/admin/appointments?date=${selDate}`, { headers });
        setAppts(a.data||[]);
      };
      run();
    }, [selDate, selService]);

    const blockDay = async () => {
      if (!selDate) return;
      await axios.post(`${API}/admin/calendar/blocks`, { date: selDate, service_id: selService || null }, { headers });
      await loadBlocks();
    };
    const unblock = async (id) => { await axios.delete(`${API}/admin/calendar/blocks/${id}`, { headers }); await loadBlocks(); };

    // simple month grid
    const renderMonthGrid = () => {
      const [y,m] = month.split('-').map(n=>parseInt(n,10));
      const first = new Date(y,m-1,1);
      const startDay = first.getDay()||7; // 1..7
      const daysInMonth = new Date(y,m,0).getDate();
      const cells = [];
      for (let i=1;i<startDay;i++) cells.push(null);
      for (let d=1; d<=daysInMonth; d++) cells.push(d);
      return (
        <div className="calendar-grid">
          {['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(h=> <div key={h} className="calendar-header-cell">{h}</div>)}
          {cells.map((d, idx)=>{
            const dateStr = d? `${month}-${String(d).padStart(2,'0')}` : '';
            const hasBlock = d && blocks.some(b=> b.date===dateStr && (!b.service_id || b.service_id===selService));
            return (
              <div key={idx} className={`calendar-cell ${d? '':'empty'} ${hasBlock? 'blocked':''}`} onClick={()=> d && setSelDate(dateStr)}>
                {d && <span className="calendar-day-number">{d}</span>}
              </div>
            );
          })}
        </div>
      );
    };

    return (
      <div className="p-6">
        <div className="management-header">
          <h2 className="management-title">Calendrier des Rendez-vous</h2>
          <div className="flex items-center gap-3">
            <Input type="month" value={month} onChange={(e)=>setMonth(e.target.value)} />
            <select className="embassy-select" value={selService} onChange={(e)=>setSelService(e.target.value)}>
              {services.map(s=> <option value={s.id} key={s.id}>{s.title?.fr || s.title}</option>)}
            </select>
          </div>
        </div>
        {renderMonthGrid()}
        <div className="mt-4 flex items-center gap-3">
          <Input type="date" value={selDate} onChange={(e)=>setSelDate(e.target.value)} />
          <Button variant="destructive" onClick={blockDay}>Bloquer la journée</Button>
          <div className="text-sm text-gray-600">Cliquez une case du mois pour sélectionner un jour</div>
        </div>
        <div className="grid grid-cols-2 gap-6 mt-6">
          <Card>
            <CardHeader><CardTitle>Disponibilités ({selDate||'—'})</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {slots.length===0? <span>Aucun créneau</span> : slots.map(t=> <Badge key={t}>{t}</Badge>)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Rendez-vous ({selDate||'—'})</CardTitle></CardHeader>
            <CardContent>
              {appts.length===0? <div className="text-sm">Aucun rendez-vous</div> : (
                <ul className="space-y-2">
                  {appts.map(a=> (
                    <li key={a.id} className="flex items-center justify-between border rounded p-2">
                      <div>{a.time} - {a.client_name} ({a.status})</div>
                      <div className="flex gap-1">
                        <Button size="sm" onClick={async()=>{ await axios.put(`${API}/admin/appointments/${a.id}/status?action=confirm`,{}, { headers }); setAppts(prev=> prev.map(x=> x.id===a.id? {...x, status:'confirmed'}:x)); }}>Confirmer</Button>
                        <Button size="sm" variant="outline" onClick={async()=>{ await axios.put(`${API}/admin/appointments/${a.id}/status?action=cancel`,{}, { headers }); setAppts(prev=> prev.map(x=> x.id===a.id? {...x, status:'cancelled'}:x)); }}>Annuler</Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="mt-4">
          <h3 className="font-semibold mb-2">Jours Bloqués</h3>
          {blocks.length===0? <div className="text-sm">Aucun bloc</div> : (
            <ul className="space-y-1">
              {blocks.map(b=> (
                <li key={b.id} className="flex items-center justify-between text-sm">
                  <span>{b.date} {b.service_id? `(service: ${b.service_id})`: '(tous services)'}</span>
                  <Button size="sm" variant="destructive" onClick={()=>unblock(b.id)}>Supprimer</Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  };

  // Home Content Tab (ambassador, activities gallery, learn-more)
  const HomeContentTab = () => {
    const [ambassador, setAmbassador] = useState(null);
    const [activities, setActivities] = useState([]);
    const [learn, setLearn] = useState([]);
    const [mediaAmb, setMediaAmb] = useState([]);
    const [mediaAct, setMediaAct] = useState([]);

    const token = localStorage.getItem('adminToken');
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      const amb = await axios.get(`${API}/admin/content?section=ambassador`, { headers });
      setAmbassador((amb.data||[])[0]||{ section:'ambassador', title:{fr:'Ambassadeur',en:'Ambassador',it:'Ambasciatore'}, content:{fr:'',en:'',it:''}, images:[] });
      const act = await axios.get(`${API}/admin/content?section=activities`, { headers });
      setActivities(act.data||[]);
      const lm = await axios.get(`${API}/admin/content?section=learn_more`, { headers });
      setLearn(lm.data||[]);
      const ambMedia = await axios.get(`${API}/admin/media?album=ambassador`, { headers });
      setMediaAmb(ambMedia.data||[]);
      const actMedia = await axios.get(`${API}/admin/media?album=home_activities`, { headers });
      setMediaAct(actMedia.data||[]);
    };
    useEffect(()=>{ load(); }, []);

    const saveContent = async (item) => {
      if (item.id) await axios.put(`${API}/admin/content/${item.id}`, item, { headers });
      else await axios.post(`${API}/admin/content`, item, { headers });
      await load();
    };

    return (
      <div className="p-6 space-y-6">
        <Card>
          <CardHeader><CardTitle>Ambassadeur</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Titre (FR)</label>
                <Input value={ambassador?.title?.fr||''} onChange={(e)=> setAmbassador(prev=>({...prev, title:{...prev.title, fr: e.target.value}}))} />
                <label className="form-label">Contenu (FR)</label>
                <Textarea rows={4} value={ambassador?.content?.fr||''} onChange={(e)=> setAmbassador(prev=>({...prev, content:{...prev.content, fr: e.target.value}}))} />
                <div className="mt-2">
                  <Button onClick={()=> saveContent(ambassador)}>Enregistrer</Button>
                </div>
              </div>
              <div>
                <label className="form-label">Photo</label>
                <div className="grid grid-cols-3 gap-2">
                  {mediaAmb.map(m => (
                    <button key={m.id} className={`border rounded overflow-hidden ${ambassador.images?.includes(m.id)? 'ring-2 ring-blue-500':''}`} onClick={()=> setAmbassador(prev=> ({...prev, images: [m.id]}))}>
                      <img src={m.file_url} alt={m.alt_text?.fr||''} className="w-full h-24 object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Activités (galerie Accueil)</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-6 gap-2">
              {mediaAct.map(m => (
                <button key={m.id} className={`border rounded overflow-hidden ${activities.some(a=> a.images?.includes(m.id))? 'ring-2 ring-blue-500':''}`} onClick={()=> setActivities(prev=> [{ section:'activities', title:{fr:'Activité'}, content:{fr:''}, images:[m.id]}])}>
                  <img src={m.file_url} alt={m.alt_text?.fr||''} className="w-full h-20 object-cover" />
                </button>
              ))}
            </div>
            <div className="mt-2"><Button onClick={()=> activities[0] && saveContent(activities[0])}>Enregistrer</Button></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Learn More (liens)</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {learn.map((l, i)=> (
                <div className="grid grid-cols-3 gap-2" key={l.id||i}>
                  <Input placeholder="Titre FR" value={l.title?.fr||''} onChange={(e)=>{
                    const copy=[...learn]; copy[i]={...copy[i], title:{...copy[i].title, fr:e.target.value}}; setLearn(copy);
                  }} />
                  <Input placeholder="URL" value={l.link_url||''} onChange={(e)=>{
                    const copy=[...learn]; copy[i]={...copy[i], link_url:e.target.value}; setLearn(copy);
                  }} />
                  <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={!!l.link_external} onChange={(e)=>{
                    const copy=[...learn]; copy[i]={...copy[i], link_external:e.target.checked}; setLearn(copy);
                  }} /> Externe</label>
                </div>
              ))}
              <div className="flex gap-2 mt-2">
                <Button variant="outline" onClick={()=> setLearn(prev=> [...prev, { section:'learn_more', title:{fr:''}, content:{fr:''}, link_url:'', link_external:false }])}>Ajouter</Button>
                <Button onClick={async()=>{ for (const l of learn) await saveContent(l); }}>Enregistrer tous</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // Tourism Tab
  const TourismTab = () => {
    const [items, setItems] = useState([]);
    const [editing, setEditing] = useState(null);

    const token = localStorage.getItem('adminToken');
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      const res = await axios.get(`${API}/admin/tourism`, { headers });
      setItems(res.data||[]);
    };
    useEffect(()=>{ load(); }, []);

    const save = async () => {
      const data = editing;
      if (!data) return;
      if (data.id) await axios.put(`${API}/admin/tourism/${data.id}`, data, { headers });
      else await axios.post(`${API}/admin/tourism`, data, { headers });
      setEditing(null); await load();
    };

    return (
      <div className="p-6">
        <div className="management-header">
          <h2 className="management-title">Tourisme</h2>
          <Button onClick={()=> setEditing({ title:{fr:''}, description:{fr:''}, location:'', category:'nature', images:[], videos:[], featured:false, active:true })}>Ajouter</Button>
        </div>
        <div className="grid gap-3">
          {items.map(it => (
            <Card key={it.id} className="p-3">
              <div className="flex items-center justify-between">
                <div className="font-semibold">{(it.title?.fr)||it.title}</div>
                <Button size="sm" onClick={()=> setEditing(it)}>Modifier</Button>
              </div>
            </Card>
          ))}
        </div>

        {editing && (
          <div className="service-editor-modal">
            <Card className="service-editor-card">
              <CardHeader><CardTitle>{editing.id? 'Modifier' : 'Créer'} une attraction</CardTitle></CardHeader>
              <CardContent>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Titre (FR)</label>
                    <Input value={editing.title?.fr||''} onChange={(e)=> setEditing(prev=> ({...prev, title:{...prev.title, fr: e.target.value}}))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Lieu</label>
                    <Input value={editing.location||''} onChange={(e)=> setEditing(prev=> ({...prev, location: e.target.value}))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Catégorie</label>
                    <select className="embassy-select" value={editing.category} onChange={(e)=> setEditing(prev=> ({...prev, category: e.target.value}))}>
                      <option value="nature">Nature</option>
                      <option value="culture">Culture</option>
                      <option value="adventure">Aventure</option>
                      <option value="city">Ville</option>
                      <option value="wildlife">Faune</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description (FR)</label>
                  <Textarea rows={4} value={editing.description?.fr||''} onChange={(e)=> setEditing(prev=> ({...prev, description:{...prev.description, fr: e.target.value}}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Vidéos (URLs, séparées par des virgules)</label>
                  <Input value={(editing.videos||[]).join(',')} onChange={(e)=> setEditing(prev=> ({...prev, videos: e.target.value.split(',').map(s=>s.trim()).filter(Boolean)}))} />
                </div>
                <div className="form-actions">
                  <Button variant="outline" onClick={()=> setEditing(null)}>Annuler</Button>
                  <Button className="save-button" onClick={save}>Enregistrer</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    );
  };


  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div className="admin-header-content">
          <h1 className="admin-title">Administration de l'Ambassade</h1>
          <p className="admin-subtitle">Bienvenue, {user.full_name}</p>
        </div>
        <Button onClick={onLogout} variant="outline" className="logout-button">
          Déconnexion
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="admin-tabs">
        <TabsList className="admin-tabs-list">
          <TabsTrigger value="dashboard" className="admin-tab">
            <BarChart3 className="h-4 w-4 mr-2" />
            Tableau de Bord
          </TabsTrigger>
          <TabsTrigger value="services" className="admin-tab">
            <Building className="h-4 w-4 mr-2" />
            Services
          </TabsTrigger>
          <TabsTrigger value="news" className="admin-tab">
            <Newspaper className="h-4 w-4 mr-2" />
            Actualités
          </TabsTrigger>
          <TabsTrigger value="media" className="admin-tab">
            <Image className="h-4 w-4 mr-2" />
            Médias
          </TabsTrigger>
          <TabsTrigger value="calendar" className="admin-tab">
            <CalendarIcon className="h-4 w-4 mr-2" />
            Calendrier
          </TabsTrigger>
          <TabsTrigger value="home" className="admin-tab">
            <Globe className="h-4 w-4 mr-2" />
            Accueil
          </TabsTrigger>
          <TabsTrigger value="tourism" className="admin-tab">
            <Mountain className="h-4 w-4 mr-2" />
            Tourisme
          </TabsTrigger>
          <TabsTrigger value="appointments" className="admin-tab">
            <CalendarIcon className="h-4 w-4 mr-2" />
            Rendez-vous
          </TabsTrigger>
          <TabsTrigger value="contacts" className="admin-tab">
            <Mail className="h-4 w-4 mr-2" />
            Messages
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <DashboardOverview />
        </TabsContent>

        <TabsContent value="services">
          <ServicesManagement />
        </TabsContent>

        <TabsContent value="news">
          <NewsTab />
        </TabsContent>

        <TabsContent value="media">
          <MediaManagement />
        </TabsContent>

        <TabsContent value="calendar">
          <CalendarTab />
        </TabsContent>

        <TabsContent value="home">
          <HomeContentTab />
        </TabsContent>

        <TabsContent value="tourism">
          <TourismTab />
        </TabsContent>

        <TabsContent value="appointments">
          <AppointmentsTab />
        </TabsContent>

        <TabsContent value="contacts">
          <ContactsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Service Editor Component
const ServiceEditor = ({ service, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: service.title || { fr: '', en: '', it: '' },
    description: service.description || { fr: '', en: '', it: '' },
    icon: service.icon || 'file-text',
    requirements: service.requirements || { fr: [], en: [], it: [] },
    processing_time: service.processing_time || { fr: '', en: '', it: '' },
    fees: service.fees || { fr: {}, en: {}, it: {} },
    category: service.category || 'consular',
    active: service.active !== undefined ? service.active : true,
    order: service.order || 0
  });

  const handleSave = () => {
    onSave({ ...service, ...formData });
  };

  return (
    <div className="service-editor">
      <div className="service-editor-form">
        <div className="form-section">
          <h3 className="form-section-title">Informations de Base</h3>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Titre (Français)</label>
              <Input
                value={formData.title.fr}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  title: { ...prev.title, fr: e.target.value }
                }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Titre (Anglais)</label>
              <Input
                value={formData.title.en}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  title: { ...prev.title, en: e.target.value }
                }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Titre (Italien)</label>
              <Input
                value={formData.title.it}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  title: { ...prev.title, it: e.target.value }
                }))}
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3 className="form-section-title">Description</h3>
          <div className="form-group">
            <label className="form-label">Description (Français)</label>
            <Textarea
              value={formData.description.fr}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                description: { ...prev.description, fr: e.target.value }
              }))}
              rows={3}
            />
          </div>
        </div>

        <div className="form-actions">
          <Button onClick={onCancel} variant="outline">
            Annuler
          </Button>
          <Button onClick={handleSave} className="save-button">
            <Save className="h-4 w-4 mr-2" />
            Sauvegarder
          </Button>
        </div>
      </div>
    </div>
  );
};

// Main Admin Portal Component
const AdminPortal = () => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('adminToken'));

  useEffect(() => {
    if (token && !user) {
      // Verify token validity
      verifyToken();
    }
  }, [token, user]);

  const verifyToken = async () => {
    try {
      const response = await axios.get(`${API}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Token is valid, set user from stored data or make another call
      setUser({ 
        username: 'admin', 
        full_name: 'Administrateur de l\'Ambassade',
        role: 'admin'
      });
    } catch (error) {
      // Token is invalid
      handleLogout();
    }
  };

  const handleLogin = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('adminToken');
  };

  if (!token || !user) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  return <AdminDashboard user={user} onLogout={handleLogout} />;
};

export default AdminPortal;