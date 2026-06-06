import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProviders, getDistance } from '../data/db';
import type { Provider } from '../data/db';
import { MapPin, Star, Navigation, Sparkles, Scissors, Calendar, Tablet } from 'lucide-react';

export default function SearchPage() {
  const navigate = useNavigate();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [citySearch, setCitySearch] = useState<string>('');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [gpsMessage, setGpsMessage] = useState<string>('');

  useEffect(() => {
    setProviders(getProviders());
  }, []);

  const categories = [
    { id: 'all', label: 'הכל', icon: '✨' },
    { id: 'hair', label: 'ספרות ושיער', icon: '💇‍♂️' },
    { id: 'nails', label: 'מניקור פדיקור', icon: '💅' },
    { id: 'cosmetics', label: 'קוסמטיקאיות', icon: '🧴' },
    { id: 'eyebrows', label: 'שפם גבות', icon: '👁️' },
    { id: 'laser', label: 'לייזר', icon: '⚡' },
  ];

  // Request actual Geolocation
  const handleGpsSearch = () => {
    setLoadingLocation(true);
    setGpsMessage('');
    
    if (!navigator.geolocation) {
      // Fallback if browser doesn't support geolocation
      simulateGps();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLoadingLocation(false);
        setGpsMessage('מיקום GPS נקלט בהצלחה!');
      },
      (error) => {
        console.warn('Geolocation error:', error);
        // Fallback simulation (Tel Aviv center)
        simulateGps();
      },
      { timeout: 8000 }
    );
  };

  const simulateGps = () => {
    // Simulated coordinates (center of Tel Aviv)
    setTimeout(() => {
      setUserLocation({ lat: 32.0853, lng: 34.7818 });
      setLoadingLocation(false);
      setGpsMessage('הופעל מיקום מדומה (מרכז תל אביב)');
    }, 1000);
  };

  // Filter and sort providers
  const filteredProviders = providers
    .filter((p) => {
      const matchCategory = selectedCategory === 'all' || p.category === selectedCategory;
      const matchCity = p.city.toLowerCase().includes(citySearch.toLowerCase()) || 
                        p.address.toLowerCase().includes(citySearch.toLowerCase());
      return matchCategory && matchCity;
    })
    .map((p) => {
      if (userLocation) {
        const distance = getDistance(userLocation.lat, userLocation.lng, p.gps.lat, p.gps.lng);
        return { ...p, distance };
      }
      return { ...p, distance: undefined };
    })
    .sort((a, b) => {
      // If distance exists, sort by distance, otherwise by rating
      if (a.distance !== undefined && b.distance !== undefined) {
        return a.distance - b.distance;
      }
      return b.rating - a.rating;
    });

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
      {/* Hero Header Section */}
      <header style={{
        textAlign: 'center',
        padding: '3rem 1rem 2.5rem',
        background: 'radial-gradient(circle, rgba(147, 51, 234, 0.1) 0%, transparent 70%)',
        borderRadius: '30px',
        marginBottom: '2rem',
        border: '1px solid rgba(255, 255, 255, 0.03)'
      }}>
        <div className="badge badge-purple" style={{ marginBottom: '1rem' }}>
          <Sparkles size={14} />
          הפלטפורמה המתקדמת ביותר לקביעת תורים
        </div>
        <h1 style={{
          fontSize: '3rem',
          marginBottom: '1rem',
          lineHeight: 1.2
        }}>
          מצאו את <span className="gradient-text">תור הטיפוח הבא</span> שלכם
        </h1>
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '1.2rem',
          maxWidth: '600px',
          margin: '0 auto'
        }}>
          הזמנת תורים מהירה ומיידית לספרי צמרת, מניקוריסטיות, קוסמטיקאיות מומחות וטיפולי לייזר - בקליק אחד.
        </p>
      </header>

      {/* Filter / Search Bar */}
      <div className="glass-panel" style={{
        padding: '1.5rem',
        display: 'grid',
        gridTemplateColumns: '2fr 1fr auto',
        gap: '1rem',
        alignItems: 'center',
        marginBottom: '2.5rem'
      }}>
        {/* City Input */}
        <div style={{ position: 'relative' }}>
          <MapPin size={20} style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--accent-primary)'
          }} />
          <input
            type="text"
            placeholder="חפשו עיר או כתובת (למשל תל אביב, ראשון לציון...)"
            value={citySearch}
            onChange={(e) => setCitySearch(e.target.value)}
            className="input-field"
            style={{ paddingRight: '2.5rem' }}
          />
        </div>

        {/* GPS Button */}
        <button
          onClick={handleGpsSearch}
          disabled={loadingLocation}
          className="btn btn-secondary"
          style={{ width: '100%', gap: '0.6rem' }}
        >
          <Navigation size={18} className={loadingLocation ? 'animate-pulse' : ''} />
          {loadingLocation ? 'מאתר מיקום...' : 'קרוב אליי (GPS)'}
        </button>

        {/* GPS Status Badge */}
        {gpsMessage && (
          <div className="badge badge-teal" style={{ whiteSpace: 'nowrap' }}>
            {gpsMessage}
          </div>
        )}
      </div>

      {/* Category Selection pills */}
      <div style={{
        display: 'flex',
        gap: '0.8rem',
        overflowX: 'auto',
        paddingBottom: '1rem',
        marginBottom: '2rem',
        scrollbarWidth: 'none'
      }}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            style={{
              padding: '0.8rem 1.4rem',
              borderRadius: '50px',
              border: selectedCategory === cat.id ? '1px solid var(--accent-primary)' : '1px solid rgba(255, 255, 255, 0.08)',
              background: selectedCategory === cat.id ? 'var(--gradient-boutique)' : 'var(--bg-card)',
              color: '#fff',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              fontWeight: 700,
              fontSize: '0.95rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              boxShadow: selectedCategory === cat.id ? '0 4px 15px rgba(236, 72, 153, 0.3)' : 'none',
              transition: 'var(--transition-smooth)'
            }}
          >
            <span>{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Results grid */}
      <div>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span>נותני שירות פנויים</span>
          <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>({filteredProviders.length} תוצאות)</span>
        </h2>

        {filteredProviders.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <Scissors size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
            <h3>לא נמצאו נותני שירות העונים על החיפוש</h3>
            <p style={{ color: 'var(--text-muted)' }}>נסו לחפש עיר אחרת או לשנות את קטגוריית השירות.</p>
          </div>
        ) : (
          <div className="grid-cards">
            {filteredProviders.map((p) => (
              <div
                key={p.id}
                className="glass-panel"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  position: 'relative'
                }}
              >
                {/* Banner Image */}
                <div style={{ height: '140px', position: 'relative', overflow: 'hidden' }}>
                  <img
                    src={p.bannerUrl}
                    alt={p.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    zIndex: 2
                  }}>
                    <span className="badge badge-purple" style={{ background: p.themeColor, border: 'none', color: '#fff' }}>
                      {p.categoryHebrew}
                    </span>
                  </div>
                  {p.distance !== undefined && (
                    <div style={{
                      position: 'absolute',
                      bottom: '12px',
                      left: '12px',
                      zIndex: 2
                    }} className="badge badge-teal">
                      <Navigation size={12} />
                      {p.distance} ק״מ ממך
                    </div>
                  )}
                </div>

                {/* Info Content */}
                <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  {/* Name and Rating */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.8rem' }}>
                    <h3 style={{ fontSize: '1.25rem', color: '#fff' }}>{p.name}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: 'var(--accent-secondary)' }}>
                      <Star size={16} fill="currentColor" />
                      <span style={{ fontWeight: 700 }}>{p.rating}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>({p.reviewsCount})</span>
                    </div>
                  </div>

                  {/* Location info */}
                  <p style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.8rem' }}>
                    <MapPin size={14} style={{ color: 'var(--accent-primary)' }} />
                    {p.address}
                  </p>

                  {/* Description */}
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', flex: 1, marginBottom: '1.2rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {p.description}
                  </p>

                  {/* Navigation Links */}
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                    <button
                      onClick={() => navigate(`/provider/${p.id}`)}
                      className="btn"
                      style={{ flex: 1, gap: '0.4rem', padding: '0.6rem' }}
                    >
                      <Calendar size={16} />
                      קביעת תור
                    </button>
                    <button
                      onClick={() => navigate(`/provider/${p.id}/tablet`)}
                      className="btn btn-secondary"
                      title="מסך טאבלט לבעל העסק"
                      style={{ padding: '0.6rem', width: '45px' }}
                    >
                      <Tablet size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
