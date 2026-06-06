import { useState, useEffect, type FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProviders, getAppointments, bookAppointment } from '../data/db';
import type { Provider, Appointment, Service } from '../data/db';
import { Clock, Phone, MapPin, ChevronRight, CheckCircle, Smartphone, Download } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

export default function ProviderPage() {
  const { providerId } = useParams<{ providerId: string }>();
  const navigate = useNavigate();
  const { session, isAuthenticated, openAuthModal } = useAuth();
  const [provider, setProvider] = useState<Provider | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  
  // Booking Wizard State
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'business' | 'bit' | 'paybox'>('business');
  const [prepayConfirmed, setPrepayConfirmed] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [lastBookedApt, setLastBookedApt] = useState<Appointment | null>(null);

  // PWA Install prompt simulation
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(true);
  const [showPwaGuide, setShowPwaGuide] = useState(false);

  useEffect(() => {
    const allProviders = getProviders();
    const found = allProviders.find(p => p.id === providerId);
    if (found) {
      setProvider(found);
    }
    setAppointments(getAppointments());

    // Listen for real PWA install prompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, [providerId]);

  useEffect(() => {
    if (!session) {
      return;
    }

    setClientName(session.name);
    setClientPhone(session.phone);
  }, [session]);

  useEffect(() => {
    if (!provider) {
      return;
    }

    document.title = `${provider.name} | SaparCut`;
    const previousManifest = document.querySelector('link[rel="manifest"]');
    const previousHref = previousManifest?.getAttribute('href') ?? '/manifest.webmanifest';

    const providerManifest = {
      name: provider.name,
      short_name: provider.name.slice(0, 12),
      description: `אפליקציית תורים של ${provider.name}`,
      lang: 'he',
      dir: 'rtl',
      start_url: `/provider/${provider.id}`,
      scope: `/provider/${provider.id}`,
      display: 'standalone',
      background_color: '#090514',
      theme_color: provider.themeColor,
      icons: [
        {
          src: '/favicon.svg',
          sizes: '192x192',
          type: 'image/svg+xml',
          purpose: 'any',
        },
        {
          src: '/favicon.svg',
          sizes: '512x512',
          type: 'image/svg+xml',
          purpose: 'any',
        },
      ],
    };

    const manifestBlob = new Blob([JSON.stringify(providerManifest)], {
      type: 'application/manifest+json',
    });
    const manifestUrl = URL.createObjectURL(manifestBlob);

    let manifestLink = previousManifest;
    if (!manifestLink) {
      manifestLink = document.createElement('link');
      manifestLink.setAttribute('rel', 'manifest');
      document.head.appendChild(manifestLink);
    }

    manifestLink.setAttribute('href', manifestUrl);

    return () => {
      manifestLink?.setAttribute('href', previousHref);
      URL.revokeObjectURL(manifestUrl);
    };
  }, [provider]);

  if (!provider) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
        <h2>נותן השירות לא נמצא</h2>
        <button className="btn" style={{ marginTop: '1rem' }} onClick={() => navigate('/')}>
          חזרה לדף הבית
        </button>
      </div>
    );
  }

  // Generate dates for the next 7 days
  const getNext7Days = () => {
    const dates = [];
    const days = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dateString = `${yyyy}-${mm}-${dd}`;
      
      dates.push({
        dateString,
        dayName: days[d.getDay()],
        label: `${d.getDate()}/${d.getMonth() + 1}`
      });
    }
    return dates;
  };

  // Generate available time slots based on working hours and duration
  const getAvailableSlots = (date: string, durationMin: number) => {
    if (!date) return [];
    
    const slots = [];
    const [startHour, startMin] = provider.workingHours.start.split(':').map(Number);
    const [endHour, endMin] = provider.workingHours.end.split(':').map(Number);
    
    let current = new Date();
    current.setHours(startHour, startMin, 0, 0);
    
    const end = new Date();
    end.setHours(endHour, endMin, 0, 0);

    // Fetch existing appointments for this provider on this specific date
    const dayApts = appointments.filter(
      apt => apt.providerId === provider.id && apt.date === date && apt.status === 'active'
    );

    while (current < end) {
      const hour = String(current.getHours()).padStart(2, '0');
      const min = String(current.getMinutes()).padStart(2, '0');
      const timeStr = `${hour}:${min}`;

      // Check if this time slot overlaps with any existing active appointments
      const isOverlapping = dayApts.some(apt => {
        // Calculate minutes from start of day
        const aptTime = apt.time;
        const [aptH, aptM] = aptTime.split(':').map(Number);
        const aptStart = aptH * 60 + aptM;
        // Simple mock search, find duration in services
        const aptSvc = provider.services.find(s => s.name === apt.serviceName);
        const aptDur = aptSvc ? aptSvc.duration : 30;
        const aptEnd = aptStart + aptDur;

        const slotStart = current.getHours() * 60 + current.getMinutes();
        const slotEnd = slotStart + durationMin;

        return (slotStart >= aptStart && slotStart < aptEnd) || 
               (slotEnd > aptStart && slotEnd <= aptEnd) ||
               (slotStart <= aptStart && slotEnd >= aptEnd);
      });

      if (!isOverlapping) {
        slots.push(timeStr);
      }

      current.setMinutes(current.getMinutes() + 30); // 30-min intervals
    }

    return slots;
  };

  const handleBook = (e: FormEvent) => {
    e.preventDefault();
    if (!clientName || !clientPhone || !selectedDate || !selectedTime || !selectedService) return;
    if (paymentMethod !== 'business' && !prepayConfirmed) {
      alert('יש לאשר ביצוע תשלום מראש לפני קביעת התור.');
      return;
    }

    const apt = bookAppointment({
      providerId: provider.id,
      clientName,
      clientPhone,
      serviceName: selectedService.name,
      price: selectedService.price,
      date: selectedDate,
      time: selectedTime,
      paymentMethod,
      prepaymentStatus: paymentMethod === 'business' ? 'not_required' : 'completed',
      paymentLinkUsed: paymentMethod === 'business' ? '' : selectedPaymentLink,
    });

    setLastBookedApt(apt);
    setBookingSuccess(true);
    // Reload local appointments
    setAppointments(getAppointments());
  };

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        console.log('User installed the PWA');
      }
      setDeferredPrompt(null);
    } else {
      // Show PWA instruction popup if direct prompt is unavailable (e.g. iOS Safari)
      setShowPwaGuide(true);
    }
  };

  // Format date for displaying
  const formatHebrewDate = (dateStr: string) => {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  };

  const hasBit = provider.payment.allowPrepay && !!provider.payment.bitUrl;
  const hasPaybox = provider.payment.allowPrepay && !!provider.payment.payboxUrl;
  const hasPrepayOptions = hasBit || hasPaybox;

  const selectedPaymentLink = paymentMethod === 'bit'
    ? provider.payment.bitUrl
    : paymentMethod === 'paybox'
      ? provider.payment.payboxUrl
      : '';

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '4rem', color: '#fff' }}>
      
      {/* Dynamic Header styling based on business colors */}
      <style dangerouslySetInnerHTML={{__html: `
        :root {
          --provider-theme: ${provider.themeColor};
          --provider-accent: ${provider.accentColor};
        }
      `}} />

      {/* PWA Install Banner */}
      {showInstallBanner && (
        <div style={{
          background: 'linear-gradient(90deg, var(--provider-theme) 0%, rgba(20, 13, 39, 0.95) 100%)',
          padding: '0.8rem 1.5rem',
          borderRadius: '12px',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.8rem',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <Smartphone size={24} style={{ color: 'var(--provider-accent)' }} />
            <div>
              <strong style={{ fontSize: '1rem' }}>התקינו את האפליקציה של {provider.name}</strong>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                הזמינו תור ישירות ממסך הבית שלכם ללא צורך בדפדפן!
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              onClick={handleInstallPwa} 
              className="btn" 
              style={{
                background: 'var(--provider-accent)',
                padding: '0.4rem 1rem',
                fontSize: '0.85rem',
                boxShadow: 'none'
              }}
            >
              <Download size={14} />
              התקנה מהירה
            </button>
            <button 
              onClick={() => setShowInstallBanner(false)} 
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: '0.85rem',
                padding: '0 0.5rem'
              }}
            >
              הסר
            </button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.8rem', marginBottom: '1.5rem' }}>
        <button 
          onClick={() => navigate('/')} 
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '1rem',
            fontWeight: 600
          }}
        >
          <ChevronRight size={18} />
          חזרה לחיפוש
        </button>

        <button className="btn btn-secondary" onClick={openAuthModal}>
          {isAuthenticated ? `משתמש: ${session?.name}` : 'התחבר/הרשם או אורח'}
        </button>
      </div>

      {/* Profile Header Card */}
      <div className="glass-panel" style={{ overflow: 'hidden', marginBottom: '2rem' }}>
        <div style={{ height: '180px', overflow: 'hidden', position: 'relative' }}>
          <img 
            src={provider.bannerUrl} 
            alt={provider.name} 
            style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }}
          />
          <div style={{
            position: 'absolute',
            bottom: '0',
            left: '0',
            right: '0',
            height: '80px',
            background: 'linear-gradient(to top, rgba(9, 5, 20, 1), transparent)'
          }} />
        </div>
        
        <div style={{ padding: '0 2rem 2rem', marginTop: '-40px', position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{
              fontSize: '3rem',
              width: '80px',
              height: '80px',
              background: 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(8px)',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              boxShadow: '0 8px 20px rgba(0,0,0,0.3)'
            }}>
              {provider.avatarUrl}
            </div>
            
            <div style={{ flex: 1 }}>
              <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{provider.name}</h1>
              <p style={{ color: 'var(--provider-accent)', fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                {provider.categoryHebrew}
              </p>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <MapPin size={14} style={{ color: 'var(--provider-accent)' }} />
                  {provider.address}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Phone size={14} style={{ color: 'var(--provider-accent)' }} />
                  {provider.phone}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Clock size={14} style={{ color: 'var(--provider-accent)' }} />
                  {provider.workingHours.start} - {provider.workingHours.end}
                </span>
              </div>
            </div>
          </div>
          <p style={{ marginTop: '1.5rem', color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: '800px' }}>
            {provider.description}
          </p>
        </div>
      </div>

      {/* Main Grid: Booking wizard + Price List */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '7fr 5fr',
        gap: '2rem'
      }} className="responsive-grid">
        
        {/* RIGHT SIDE: Booking Wizard */}
        <div>
          {bookingSuccess && lastBookedApt ? (
            /* Success View */
            <div className="glass-panel" style={{
              padding: '3rem 2rem',
              textAlign: 'center',
              border: '2px solid var(--provider-accent)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1rem'
            }}>
              <CheckCircle size={64} style={{ color: 'var(--provider-accent)' }} />
              <h2>התור נקבע בהצלחה!</h2>
              <p style={{ color: 'var(--text-secondary)' }}>
                נשמח לראותך בתאריך המבוקש. פרטי התור שלך מופיעים למטה:
              </p>
              
              <div style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: '1.5rem',
                width: '100%',
                maxWidth: '400px',
                textAlign: 'right',
                margin: '1rem 0'
              }}>
                <p><strong>לקוח:</strong> {lastBookedApt.clientName}</p>
                <p><strong>טלפון:</strong> {lastBookedApt.clientPhone}</p>
                <p><strong>שירות:</strong> {lastBookedApt.serviceName}</p>
                <p><strong>מחיר:</strong> ₪{lastBookedApt.price}</p>
                <p><strong>תשלום:</strong> {lastBookedApt.paymentMethod === 'business' ? 'בבית העסק' : lastBookedApt.paymentMethod === 'bit' ? 'ביט מראש' : 'פייבוקס מראש'}</p>
                <p><strong>תאריך:</strong> {formatHebrewDate(lastBookedApt.date)}</p>
                <p><strong>שעה:</strong> {lastBookedApt.time}</p>
              </div>

              <div style={{ display: 'flex', gap: '1rem', width: '100%', maxWidth: '400px' }}>
                <button 
                  onClick={() => {
                    setBookingSuccess(false);
                    setStep(1);
                    setSelectedService(null);
                    setSelectedDate('');
                    setSelectedTime('');
                    setPaymentMethod('business');
                    setPrepayConfirmed(false);
                  }} 
                  className="btn" 
                  style={{ flex: 1 }}
                >
                  קביעת תור נוסף
                </button>
                <button 
                  onClick={() => navigate('/')} 
                  className="btn btn-secondary" 
                  style={{ flex: 1 }}
                >
                  חזרה לחיפוש
                </button>
              </div>
            </div>
          ) : (
            /* Wizard Interface */
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem' }}>קביעת תור מהירה</h2>
                <div className="badge badge-purple" style={{ background: 'var(--provider-theme)', border: 'none' }}>
                  שלב {step} מתוך 4
                </div>
              </div>

              {/* Progress dots */}
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
                {[1, 2, 3, 4].map(s => (
                  <div key={s} style={{
                    height: '4px',
                    flex: 1,
                    borderRadius: '2px',
                    background: s <= step ? 'var(--provider-accent)' : 'rgba(255, 255, 255, 0.1)',
                    transition: 'var(--transition-smooth)'
                  }} />
                ))}
              </div>

              {/* Step 1: Select Service */}
              {step === 1 && (
                <div>
                  <h3 style={{ marginBottom: '1rem', fontSize: '1.2rem' }}>בחרי/י שירות מבוקש:</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    {provider.services.map((svc) => (
                      <div 
                        key={svc.id}
                        onClick={() => {
                          setSelectedService(svc);
                          setStep(2);
                        }}
                        style={{
                          padding: '1.2rem',
                          borderRadius: '12px',
                          border: selectedService?.id === svc.id ? '2px solid var(--provider-accent)' : '1px solid rgba(255, 255, 255, 0.08)',
                          background: selectedService?.id === svc.id ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0,0,0,0.15)',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          transition: 'var(--transition-smooth)'
                        }}
                      >
                        <div>
                          <strong style={{ display: 'block', fontSize: '1.05rem' }}>{svc.name}</strong>
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            משך הטיפול: {svc.duration} דקות
                          </span>
                        </div>
                        <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--provider-accent)' }}>
                          ₪{svc.price}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Select Date */}
              {step === 2 && (
                <div>
                  <h3 style={{ marginBottom: '1.2rem', fontSize: '1.2rem' }}>בחרי/י תאריך מבוקש:</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '0.8rem' }}>
                    {getNext7Days().map((day) => (
                      <div 
                        key={day.dateString}
                        onClick={() => {
                          setSelectedDate(day.dateString);
                          setSelectedTime(''); // Reset time on date change
                          setStep(3);
                        }}
                        style={{
                          padding: '1rem 0.5rem',
                          borderRadius: '12px',
                          border: selectedDate === day.dateString ? '2px solid var(--provider-accent)' : '1px solid rgba(255, 255, 255, 0.08)',
                          background: selectedDate === day.dateString ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0,0,0,0.15)',
                          cursor: 'pointer',
                          textAlign: 'center',
                          transition: 'var(--transition-smooth)'
                        }}
                      >
                        <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{day.dayName}</span>
                        <strong style={{ display: 'block', fontSize: '1.1rem', margin: '0.2rem 0' }}>{day.label}</strong>
                      </div>
                    ))}
                  </div>
                  
                  <button 
                    onClick={() => setStep(1)} 
                    className="btn btn-secondary" 
                    style={{ marginTop: '2rem', width: '100%' }}
                  >
                    חזרה לבחירת שירות
                  </button>
                </div>
              )}

              {/* Step 3: Select Time */}
              {step === 3 && selectedService && (
                <div>
                  <h3 style={{ marginBottom: '1.2rem', fontSize: '1.2rem' }}>
                    שעות פנויות ליום {formatHebrewDate(selectedDate)}:
                  </h3>
                  
                  {getAvailableSlots(selectedDate, selectedService.duration).length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                      <p style={{ color: 'var(--text-muted)' }}>אין שעות פנויות ביום זה. נסו תאריך אחר.</p>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(75px, 1fr))', gap: '0.6rem' }}>
                      {getAvailableSlots(selectedDate, selectedService.duration).map((time) => (
                        <div 
                          key={time}
                          onClick={() => {
                            setSelectedTime(time);
                            setStep(4);
                          }}
                          style={{
                            padding: '0.6rem 0',
                            borderRadius: '10px',
                            border: selectedTime === time ? '2px solid var(--provider-accent)' : '1px solid rgba(255, 255, 255, 0.08)',
                            background: selectedTime === time ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0,0,0,0.15)',
                            cursor: 'pointer',
                            textAlign: 'center',
                            fontWeight: 700,
                            transition: 'var(--transition-smooth)'
                          }}
                        >
                          {time}
                        </div>
                      ))}
                    </div>
                  )}

                  <button 
                    onClick={() => setStep(2)} 
                    className="btn btn-secondary" 
                    style={{ marginTop: '2rem', width: '100%' }}
                  >
                    חזרה לבחירת תאריך
                  </button>
                </div>
              )}

              {/* Step 4: Contact Details & Submit */}
              {step === 4 && selectedService && (
                <form onSubmit={handleBook}>
                  <h3 style={{ marginBottom: '1.2rem', fontSize: '1.2rem' }}>הזינו פרטים ליצירת קשר:</h3>
                  
                  {/* Summary Box */}
                  <div style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px',
                    padding: '1rem',
                    marginBottom: '1.5rem'
                  }}>
                    <strong style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--provider-accent)' }}>
                      סיכום התור המוזמן:
                    </strong>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      <p>💇‍♂️ <strong>טיפול:</strong> {selectedService.name}</p>
                      <p>📅 <strong>תאריך ושעה:</strong> {formatHebrewDate(selectedDate)} בשעה {selectedTime}</p>
                      <p>💳 <strong>מחיר לתשלום בעסק:</strong> ₪{selectedService.price}</p>
                    </div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>אופן תשלום:</label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="business"
                          checked={paymentMethod === 'business'}
                          onChange={() => {
                            setPaymentMethod('business');
                            setPrepayConfirmed(false);
                          }}
                        />
                        תשלום בבית העסק
                      </label>

                      {hasBit && (
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <input
                            type="radio"
                            name="paymentMethod"
                            value="bit"
                            checked={paymentMethod === 'bit'}
                            onChange={() => {
                              setPaymentMethod('bit');
                              setPrepayConfirmed(false);
                            }}
                          />
                          תשלום מראש בביט
                        </label>
                      )}

                      {hasPaybox && (
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <input
                            type="radio"
                            name="paymentMethod"
                            value="paybox"
                            checked={paymentMethod === 'paybox'}
                            onChange={() => {
                              setPaymentMethod('paybox');
                              setPrepayConfirmed(false);
                            }}
                          />
                          תשלום מראש בפייבוקס
                        </label>
                      )}
                    </div>

                    {!hasPrepayOptions && (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.45rem' }}>
                        הספק עדיין לא הגדיר לינק תשלום מראש בביט/פייבוקס.
                      </p>
                    )}

                    {paymentMethod !== 'business' && selectedPaymentLink && (
                      <div style={{ marginTop: '0.7rem', display: 'grid', gap: '0.6rem' }}>
                        <a href={selectedPaymentLink} target="_blank" rel="noreferrer" className="btn btn-secondary" style={{ textDecoration: 'none' }}>
                          מעבר ללינק תשלום {paymentMethod === 'bit' ? 'ביט' : 'פייבוקס'}
                        </a>
                        <label style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', fontSize: '0.9rem' }}>
                          <input
                            type="checkbox"
                            checked={prepayConfirmed}
                            onChange={(e) => setPrepayConfirmed(e.target.checked)}
                          />
                          אישור: ביצעתי תשלום מראש
                        </label>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                    {!isAuthenticated && (
                      <div className="badge badge-gold" style={{ width: 'fit-content' }}>
                        טיפ: אפשר להתחבר עם SMS או להיכנס כאורח כדי למלא פרטים אוטומטית.
                      </div>
                    )}
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        שם מלא:
                      </label>
                      <input 
                        type="text" 
                        required 
                        value={clientName} 
                        onChange={(e) => setClientName(e.target.value)}
                        className="input-field" 
                        placeholder="ישראל ישראלי" 
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        מספר טלפון:
                      </label>
                      <input 
                        type="tel" 
                        required 
                        value={clientPhone} 
                        onChange={(e) => setClientPhone(e.target.value)}
                        className="input-field" 
                        placeholder="050-1234567" 
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button 
                      type="submit" 
                      className="btn" 
                      style={{ flex: 2, background: 'var(--provider-accent)' }}
                    >
                      אישור וקביעת תור
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setStep(3)} 
                      className="btn btn-secondary" 
                      style={{ flex: 1 }}
                    >
                      חזרה
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* LEFT SIDE: Services and Price List */}
        <div>
          <div className="glass-panel" style={{ padding: '2rem', height: '100%' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>מחירון שירותים</span>
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              {provider.services.map((svc) => (
                <div 
                  key={svc.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    paddingBottom: '0.8rem'
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: '1.05rem', color: '#fff' }}>{svc.name}</h4>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      משך זמן: {svc.duration} דקות
                    </span>
                  </div>
                  <strong style={{ fontSize: '1.2rem', color: 'var(--provider-accent)' }}>
                    ₪{svc.price}
                  </strong>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.8rem' }}>שעות פעילות:</h3>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <p>ימים א׳-ה׳: {provider.workingHours.start} - {provider.workingHours.end}</p>
                <p>יום ו׳ וערבי חג: 09:00 - 14:00</p>
                <p>יום שבת: סגור</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* PWA Installation Instructions Modal */}
      {showPwaGuide && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="glass-panel" style={{
            maxWidth: '500px',
            width: '100%',
            padding: '2rem',
            position: 'relative',
            border: '1px solid rgba(255,255,255,0.15)'
          }}>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem', color: 'var(--provider-accent)', textAlign: 'center' }}>
              התקנת האפליקציה למכשירך
            </h3>
            
            <div style={{ fontSize: '1rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '1rem', margin: '1.5rem 0' }}>
              <p><strong>משתמשי iPhone (iOS Safari):</strong></p>
              <ol style={{ paddingRight: '1.2rem' }}>
                <li>לחצו על כפתור <strong>שיתוף (Share)</strong> בתחתית הדפדפן (ריבוע עם חץ למעלה).</li>
                <li>גללו מטה ובחרו ב-<strong>הוסף למסך הבית (Add to Home Screen)</strong>.</li>
                <li>לחצו על <strong>הוסף (Add)</strong> בפינה העליונה.</li>
              </ol>

              <p><strong>משתמשי Android / Chrome:</strong></p>
              <ol style={{ paddingRight: '1.2rem' }}>
                <li>לחצו על <strong>שלוש הנקודות</strong> בפינה העליונה של הדפדפן.</li>
                <li>בחרו באפשרות <strong>התקן אפליקציה (Install App)</strong> או הוסף למסך הבית.</li>
              </ol>
            </div>

            <button 
              onClick={() => setShowPwaGuide(false)} 
              className="btn" 
              style={{ width: '100%', background: 'var(--provider-accent)' }}
            >
              הבנתי, תודה!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
