import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { useLanguage } from "../contexts/LanguageContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const pickText = (val, language) => {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object') return val[language] || val.fr || Object.values(val)[0] || '';
  return String(val);
};

export const NewsPage = () => {
  const { language } = useLanguage();
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNews();
  }, [language, category]);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const url = `${API}/news?language=${language}${category && category !== "all" ? `&category=${category}` : ""}`;
      const res = await axios.get(url);
      setItems(res.data || []);
    } catch (e) {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="section-header">
        <h1 className="page-title">Actualités</h1>
        <p className="section-subtitle">Communiqués officiels et informations de l'ambassade</p>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-56 embassy-select">
            <SelectValue placeholder="Toutes catégories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes catégories</SelectItem>
            <SelectItem value="annonce">Annonces</SelectItem>
            <SelectItem value="diplomatique">Diplomatique</SelectItem>
            <SelectItem value="culturel">Culturel</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="mb-4 text-sm text-gray-500">Articles trouvés: {items.length}</div>

      {loading ? (
        <div className="loading-container"><div className="loading-spinner" /><p>Chargement...</p></div>
      ) : items.length === 0 ? (
        <div className="empty-state"><h3>Aucune actualité</h3><p>Revenez plus tard.</p></div>
      ) : (
        <div className="news-grid-full">
          {items.map((a) => (
            <Card key={a.id} className="news-card-detailed">
              {a.featured_image && (
                <div className="news-image">
                  <img src={a.featured_image} alt={a.title} className="news-img" />
                </div>
              )}
              <CardHeader>
                <div className="news-meta-detailed">
                  <span className="news-category-badge">{a.category}</span>
                  <div className="news-date-views">
                    <span>{a.publish_date ? new Date(a.publish_date).toLocaleDateString() : ""}</span>
                    <span className="news-views">👁 {a.views || 0}</span>
                  </div>
                </div>
                <CardTitle className="news-title-detailed">{pickText(a.title, language)}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="news-content-preview">{pickText(a.excerpt, language)}</CardDescription>
                <div className="news-actions">
                  <Link to={`/news/${a.slug || a.id}`}>
                    <Button className="read-article-button">Lire l'article</Button>
                  </Link>
                  <span className="article-author">{a.author}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export const NewsDetailPage = () => {
  const { language } = useLanguage();
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetail();
  }, [language, slug]);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/news/${slug}?language=${language}`);
      setArticle(res.data);
    } catch (e) {
      setArticle(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (<div className="loading-container"><div className="loading-spinner" /><p>Chargement...</p></div>);
  if (!article) return (<div className="empty-state"><h3>Article introuvable</h3></div>);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="section-header">
        <h1 className="page-title">{article.title}</h1>
      </div>
      {article.featured_image && (
        <div className="rounded-2xl overflow-hidden mb-8">
          <img src={article.featured_image} alt={article.title} className="w-full h-96 object-cover" />
        </div>
      )}
      <div className="prose max-w-none leading-8 text-gray-700 whitespace-pre-wrap">{article.content}</div>
    </div>
  );
};

export const TourismPage = () => {
  const { language } = useLanguage();
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, [language, category]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const url = `${API}/tourism-attractions?language=${language}${category && category !== "all" ? `&category=${category}` : ""}`;
      const res = await axios.get(url);
      setItems(res.data || []);
    } catch (e) {
      setItems([]);
    } finally { setLoading(false); }
  };

  return (
    <div className="tourism-page">
      <section className="tourism-hero">
        <div className="tourism-hero-background">
          <img className="tourism-hero-image" src="https://images.unsplash.com/photo-1520975922203-bb2eb47eaa66?w=1600" alt="RDC Nature" />
        </div>
        <div className="tourism-hero-overlay" />
        <div className="container mx-auto px-4">
          <div className="tourism-hero-content">
            <h1 className="tourism-hero-title">Découvrir la RDC</h1>
            <p className="tourism-hero-subtitle">Nature, culture et aventures uniques</p>
            <p className="tourism-hero-description">Explorez les parcs nationaux, les chutes majestueuses et un patrimoine culturel exceptionnel.</p>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        <div className="tourism-filters">
          <div className="filter-categories">
            {[
              ["all", "Tous"],
              ["wildlife", "Faune"],
              ["nature", "Nature"],
              ["culture", "Culture"],
              ["adventure", "Aventure"],
              ["city", "Ville"],
            ].map(([val, label]) => (
              <Button key={val} variant={category===val?"default":"outline"} onClick={() => setCategory(val)} className="category-filter-button">{label}</Button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="loading-container"><div className="loading-spinner" /><p>Chargement...</p></div>
        ) : items.length === 0 ? (
          <div className="empty-state"><h3>Aucun contenu touristique</h3></div>
        ) : (
          <div className="attractions-grid">
            {items.map((a) => (
              <Card key={a.id} className="attraction-card">
                <div className="attraction-images">
                  <div className="attraction-main-image">
                    <img className="attraction-img" src={a.images?.[0] || "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800"} alt={a.title} />
                  </div>
                  {a.featured && <span className="featured-badge badge">Mis en avant</span>}
                </div>
                <CardHeader className="attraction-header">
                  <CardTitle className="attraction-title">{a.title}</CardTitle>
                  <div className="attraction-location">📍 {pickText(a.location, language)}</div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="attraction-description">{pickText(a.description, language)}</CardDescription>
                  <div className="attraction-actions">
                    <Button className="explore-button">Explorer</Button>
                    <Button variant="outline" className="info-button">Plus d'info</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const ContactPage = () => {
  const { language } = useLanguage();
  const [form, setForm] = useState({ type: 'general', full_name: "", email: "", phone: "", subject: "", message: "", department: "general", priority: "normal", language });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [hp, setHp] = useState(""); // honeypot

  // Booking widget state
  const [services, setServices] = useState([]);
  const [selService, setSelService] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [selTime, setSelTime] = useState("");
  const [booking, setBooking] = useState({ full_name: "", email: "", phone: "" });
  const [bookingMsg, setBookingMsg] = useState(null);

  useEffect(() => {
    // Inject Leaflet assets if not already present
    const ensureLeaflet = async () => {
      const hasCss = !!document.querySelector('link[data-leaflet]');
      const hasJs = !!document.querySelector('script[data-leaflet]');
      if (!hasCss) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        link.setAttribute('data-leaflet', '1');
        document.head.appendChild(link);
      }
      if (!hasJs) {
        await new Promise((resolve) => {
          const script = document.createElement('script');
          script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
          script.async = true;
          script.defer = true;
          script.setAttribute('data-leaflet', '1');
          script.onload = resolve;
          document.body.appendChild(script);
        });
      }
      // Initialize map
      if (window.L && document.getElementById('leaflet-map')) {
        const map = window.L.map('leaflet-map').setView([41.9109, 12.4818], 12); // Rome
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);
        window.L.marker([41.9109, 12.4818]).addTo(map).bindPopup('Ambassade RDC en Italie');
      }
    };
    ensureLeaflet();

    // Load services for booking widget
    const loadServices = async () => {
      try {
        const res = await axios.get(`${API}/services?language=${language}`);
        setServices(res.data || []);
        if ((res.data || []).length > 0) setSelService(res.data[0].id);
      } catch {}
    };
    loadServices();
  }, [language]);

  useEffect(() => {
    const fetchSlots = async () => {
      setSlots([]);
      setSelTime("");
      if (!selService || !date) return;
      try {
        const res = await axios.get(`${API}/availability?date=${date}&service_id=${selService}`);
        setSlots(res.data.slots || []);
      } catch {}
    };
    fetchSlots();
  }, [selService, date]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const payload = { ...form };
      if (hp) payload.subject = `${payload.subject} http`;
      const res = await axios.post(`${API}/contact`, payload);
      setResult({ ok: true, msg: res.data.message + ` Référence: ${res.data.reference_number}` });
      setForm({ type: 'general', full_name: "", email: "", phone: "", subject: "", message: "", department: "general", priority: "normal", language });
      setHp("");
    } catch (e) {
      setResult({ ok: false, msg: "Erreur lors de l'envoi. Réessayez." });
    } finally { setLoading(false); }
  };

  const bookAppointment = async (e) => {
    e.preventDefault();
    setBookingMsg(null);
    try {
      if (!selService || !date || !selTime) { setBookingMsg({ok:false, msg:'Veuillez sélectionner un service, une date et une heure.'}); return; }
      const payload = {
        date,
        time: selTime,
        service_id: selService,
        client_name: booking.full_name,
        client_email: booking.email,
        client_phone: booking.phone
      };
      const res = await axios.post(`${API}/appointments`, payload);
      setBookingMsg({ ok:true, msg: `Rendez-vous réservé (${res.data.status}). ID: ${res.data.appointment_id}` });
      setBooking({ full_name:"", email:"", phone:"" });
      setDate(""); setSelTime("");
    } catch (err) {
      setBookingMsg({ ok:false, msg: "Réservation échouée. Réessayez." });
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="page-header">
        <div className="page-header-bg">
          <img className="page-header-image" alt="Ambassade" src="https://images.unsplash.com/photo-1661999085411-745475e58836?w=1600" />
          <div className="page-header-overlay" />
        </div>
        <h1 className="page-title">Contact</h1>
        <p className="page-subtitle">Contactez notre équipe consulaire</p>
      </div>

      <div className="contact-layout py-8">
        <div>
          <Card className="contact-info-card">
            <CardHeader><CardTitle>Ambassade RDC en Italie</CardTitle></CardHeader>
            <CardContent className="contact-details">
              <div>
                <div className="contact-label">Adresse</div>
                <div className="contact-value">Via di Villa San Filippo, 8, 00162 Roma, Italie</div>
              </div>
              <div>
                <div className="contact-label">Téléphone</div>
                <div className="contact-value">+39 06 8540 2341</div>
                <div className="emergency-contact">Urgence: +39 342 123 4567</div>
              </div>
              <div>
                <div className="contact-label">Email</div>
                <div className="contact-value">info@ambassade-rdc.it</div>
              </div>
            </CardContent>
          </Card>

          <Card className="map-card mt-6">
            <CardHeader><CardTitle>Localisation</CardTitle></CardHeader>
            <CardContent>
              <div id="leaflet-map" style={{width:'100%', height:'250px', borderRadius: '12px'}} />
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="contact-form-card">
            <CardHeader>
              <CardTitle>Formulaire de Contact</CardTitle>
              <CardDescription>Nous répondons sous 24-48h</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="contact-form" onSubmit={onSubmit}>
                <input type="text" aria-hidden="true" tabIndex="-1" value={hp} onChange={(e)=>setHp(e.target.value)} style={{position:'absolute',left:'-5000px',opacity:0}} />
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Nom complet *</label>
                    <Input required value={form.full_name} onChange={(e)=>setForm({...form, full_name:e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <Input required type="email" value={form.email} onChange={(e)=>setForm({...form, email:e.target.value})} />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Téléphone</label>
                    <Input value={form.phone} onChange={(e)=>setForm({...form, phone:e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sujet *</label>
                    <Input required value={form.subject} onChange={(e)=>setForm({...form, subject:e.target.value})} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Message *</label>
                  <Textarea required rows={5} value={form.message} onChange={(e)=>setForm({...form, message:e.target.value})} />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Département</label>
                    <Select value={form.department} onValueChange={(v)=>setForm({...form, department:v})}>
                      <SelectTrigger className="embassy-select"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">Général</SelectItem>
                        <SelectItem value="consular">Consulaire</SelectItem>
                        <SelectItem value="visa">Visa</SelectItem>
                        <SelectItem value="passport">Passeport</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Priorité</label>
                    <Select value={form.priority} onValueChange={(v)=>setForm({...form, priority:v})}>
                      <SelectTrigger className="embassy-select"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="form-actions">
                  <Button type="submit" className="submit-button" disabled={loading}>{loading? 'Envoi...' : 'Envoyer'}</Button>
                </div>
                {result && (
                  <div className={`form-message ${result.ok? 'success' : 'error'}`}>{result.msg}</div>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Public Booking Widget */}
      <div className="py-10">
        <Card>
          <CardHeader>
            <CardTitle>Prendre un Rendez-vous</CardTitle>
            <CardDescription>Choisissez un service, une date, puis un créneau disponible</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={bookAppointment} className="grid gap-4">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Service</label>
                  <select className="embassy-select w-full" value={selService} onChange={(e)=>setSelService(e.target.value)}>
                    {services.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <Input type="date" value={date} onChange={(e)=>setDate(e.target.value)} />
                </div>
              </div>
              <div>
                <div className="mb-2 text-sm text-gray-600">Créneaux disponibles</div>
                <div className="flex flex-wrap gap-2">
                  {slots.length === 0 ? <span>Aucun créneau pour cette date.</span> : slots.map(t => (
                    <Button key={t} type="button" variant={selTime===t?"default":"outline"} onClick={()=>setSelTime(t)}>{t}</Button>
                  ))}
                </div>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Nom complet</label>
                  <Input value={booking.full_name} onChange={(e)=>setBooking({...booking, full_name:e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <Input type="email" value={booking.email} onChange={(e)=>setBooking({...booking, email:e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Téléphone</label>
                  <Input value={booking.phone} onChange={(e)=>setBooking({...booking, phone:e.target.value})} />
                </div>
              </div>
              <div>
                <Button type="submit">Réserver</Button>
              </div>
              {bookingMsg && <div className={`form-message ${bookingMsg.ok? 'success':'error'}`}>{bookingMsg.msg}</div>}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};