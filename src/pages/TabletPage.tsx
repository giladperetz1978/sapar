import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  bookAppointment,
  getAppointments,
  getProviders,
  updateProviderSettings,
  updateAppointmentStatus,
} from '../data/db';
import type { Appointment, Provider } from '../data/db';
import { CalendarDays, Clock3, Lock, LogOut, PhoneCall, Plus, RotateCcw, Save, UserRound, XCircle } from 'lucide-react';

interface DaySection {
  date: string;
  dayLabel: string;
  appointments: Appointment[];
}

function todayIso(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function nextDaysIso(daysAhead: number): string[] {
  return Array.from({ length: daysAhead }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });
}

function hebrewDay(dateIso: string): string {
  const days = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  const date = new Date(dateIso);
  return days[date.getDay()];
}

function formatDate(dateIso: string): string {
  const [y, m, d] = dateIso.split('-');
  return `${d}/${m}/${y}`;
}

export default function TabletPage() {
  const { providerId } = useParams<{ providerId: string }>();
  const navigate = useNavigate();
  const [provider, setProvider] = useState<Provider | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isProviderAuthenticated, setIsProviderAuthenticated] = useState(false);

  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [date, setDate] = useState(todayIso());
  const [time, setTime] = useState('10:00');
  const [price, setPrice] = useState(100);

  const [allowPrepay, setAllowPrepay] = useState(false);
  const [bitUrl, setBitUrl] = useState('');
  const [payboxUrl, setPayboxUrl] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');

  const sessionKey = providerId ? `sapar_tablet_session_${providerId}` : 'sapar_tablet_session_unknown';

  const refreshProvider = () => {
    const found = getProviders().find((p) => p.id === providerId) ?? null;
    setProvider(found);
  };

  const refresh = () => {
    setAppointments(getAppointments());
    refreshProvider();
  };

  useEffect(() => {
    refresh();
    if (sessionStorage.getItem(sessionKey) === 'ok') {
      setIsProviderAuthenticated(true);
    }
  }, [providerId, sessionKey]);

  useEffect(() => {
    if (!provider) {
      return;
    }

    setAllowPrepay(provider.payment.allowPrepay);
    setBitUrl(provider.payment.bitUrl);
    setPayboxUrl(provider.payment.payboxUrl);
  }, [provider]);

  const providerAppointments = useMemo(() => {
    if (!provider) {
      return [];
    }

    return appointments
      .filter((apt) => apt.providerId === provider.id)
      .sort((a, b) => {
        const dateCompare = a.date.localeCompare(b.date);
        if (dateCompare !== 0) {
          return dateCompare;
        }
        return a.time.localeCompare(b.time);
      });
  }, [appointments, provider]);

  const todayAppointments = useMemo(() => {
    const today = todayIso();
    return providerAppointments.filter((apt) => apt.date === today);
  }, [providerAppointments]);

  const weekSections = useMemo(() => {
    const nextWeek = new Set(nextDaysIso(7));
    const grouped = new Map<string, Appointment[]>();

    providerAppointments.forEach((apt) => {
      if (!nextWeek.has(apt.date)) {
        return;
      }
      const existing = grouped.get(apt.date) ?? [];
      existing.push(apt);
      grouped.set(apt.date, existing);
    });

    return Array.from(grouped.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dateKey, appts]) => ({
        date: dateKey,
        dayLabel: hebrewDay(dateKey),
        appointments: appts,
      })) as DaySection[];
  }, [providerAppointments]);

  const submitQuickBooking = (e: FormEvent) => {
    e.preventDefault();
    if (!provider || !clientName.trim() || !clientPhone.trim() || !serviceName.trim() || !date || !time) {
      return;
    }

    bookAppointment({
      providerId: provider.id,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      serviceName: serviceName.trim(),
      price,
      date,
      time,
      paymentMethod: 'business',
      prepaymentStatus: 'not_required',
    });

    setClientName('');
    setClientPhone('');
    setServiceName('');
    setPrice(100);
    setDate(todayIso());
    setTime('10:00');
    refresh();
  };

  const toggleStatus = (apt: Appointment) => {
    updateAppointmentStatus(apt.id, apt.status === 'active' ? 'cancelled' : 'active');
    refresh();
  };

  const handleProviderLogin = (e: FormEvent) => {
    e.preventDefault();
    if (!provider) {
      return;
    }

    if (username.trim() === provider.tabletAuth.username && password === provider.tabletAuth.password) {
      setIsProviderAuthenticated(true);
      sessionStorage.setItem(sessionKey, 'ok');
      setAuthError('');
      return;
    }

    setAuthError('שם משתמש או סיסמה שגויים.');
  };

  const logoutProvider = () => {
    setIsProviderAuthenticated(false);
    sessionStorage.removeItem(sessionKey);
    setUsername('');
    setPassword('');
  };

  const savePaymentSettings = (e: FormEvent) => {
    e.preventDefault();
    if (!provider) {
      return;
    }

    const updated = updateProviderSettings(provider.id, {
      payment: {
        allowPrepay,
        bitUrl: bitUrl.trim(),
        payboxUrl: payboxUrl.trim(),
      },
    });

    if (updated) {
      setProvider(updated);
      setSettingsMsg('הגדרות התשלום נשמרו בהצלחה.');
      return;
    }

    setSettingsMsg('שמירת הגדרות נכשלה.');
  };

  const paymentLabel = (appointment: Appointment): string => {
    if (appointment.paymentMethod === 'bit') {
      return 'ביט';
    }
    if (appointment.paymentMethod === 'paybox') {
      return 'פייבוקס';
    }
    return 'בעסק';
  };

  if (!provider) {
    return (
      <div style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <h2>נותן השירות לא נמצא</h2>
        <button className="btn" style={{ marginTop: '1rem' }} onClick={() => navigate('/')}>
          חזרה למסך החיפוש
        </button>
      </div>
    );
  }

  if (!isProviderAuthenticated) {
    return (
      <div className="animate-fade-in" style={{ maxWidth: '440px', margin: '2rem auto' }}>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h2 style={{ marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lock size={18} />
            כניסת ספק למסך טאבלט
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            כדי לנהל יומן ולהגדיר לינקי ביט/פייבוקס יש להתחבר עם שם משתמש וסיסמה של העסק.
          </p>
          <form onSubmit={handleProviderLogin} style={{ display: 'grid', gap: '0.7rem' }}>
            <input
              className="input-field"
              placeholder="שם משתמש"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <input
              className="input-field"
              type="password"
              placeholder="סיסמה"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button className="btn" type="submit">כניסה לניהול</button>
            <button className="btn btn-secondary" type="button" onClick={() => navigate(`/provider/${provider.id}`)}>
              חזרה לדף העסק
            </button>
          </form>
          {authError && <p style={{ color: '#f87171', marginTop: '0.7rem' }}>{authError}</p>}
          <p style={{ color: 'var(--text-muted)', marginTop: '0.9rem', fontSize: '0.85rem' }}>
            הדגמה: שם משתמש ברירת מחדל הוא מזהה העסק, סיסמה ברירת מחדל היא 1234.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '2rem' }}>
      <header
        className="glass-panel"
        style={{
          padding: '1.2rem 1.5rem',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.8rem',
          borderRight: `5px solid ${provider.themeColor}`,
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.2rem' }}>מסך טאבלט - {provider.name}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>ניהול תורים יומי ושבועי מתוך העסק</p>
        </div>
        <button className="btn btn-secondary" onClick={refresh}>
          <RotateCcw size={16} />
          רענון
        </button>
        <button className="btn btn-secondary" onClick={logoutProvider}>
          <LogOut size={16} />
          התנתקות
        </button>
      </header>

      <section className="glass-panel" style={{ padding: '1.2rem', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.15rem', marginBottom: '0.7rem' }}>הגדרות תשלום מראש (ביט / פייבוקס)</h2>
        <form onSubmit={savePaymentSettings} style={{ display: 'grid', gap: '0.7rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
            <input type="checkbox" checked={allowPrepay} onChange={(e) => setAllowPrepay(e.target.checked)} />
            הפעל תשלום מראש ללקוחות בדף קביעת תור
          </label>
          <input
            className="input-field"
            value={bitUrl}
            onChange={(e) => setBitUrl(e.target.value)}
            placeholder="לינק ביט לקבלת תשלום"
          />
          <input
            className="input-field"
            value={payboxUrl}
            onChange={(e) => setPayboxUrl(e.target.value)}
            placeholder="לינק פייבוקס לקבלת תשלום"
          />
          <button className="btn" type="submit">
            <Save size={16} />
            שמור הגדרות תשלום
          </button>
          {settingsMsg && <p style={{ color: '#34d399', fontSize: '0.9rem' }}>{settingsMsg}</p>}
        </form>
      </section>

      <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <section className="glass-panel" style={{ padding: '1.2rem' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Clock3 size={18} />
            התורים של היום
          </h2>
          {todayAppointments.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>אין תורים להיום.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {todayAppointments.map((apt) => (
                <article
                  key={apt.id}
                  style={{
                    border: '1px solid rgba(255,255,255,0.12)',
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: '12px',
                    padding: '0.8rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.6rem',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{apt.time} - {apt.serviceName}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      {apt.clientName} | {apt.clientPhone}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                      תשלום: {paymentLabel(apt)} | סטטוס: {apt.prepaymentStatus === 'completed' ? 'שולם מראש' : apt.prepaymentStatus === 'pending' ? 'ממתין לתשלום' : 'ללא תשלום מראש'}
                    </div>
                  </div>
                  <button
                    className="btn btn-secondary"
                    style={{ minWidth: '110px' }}
                    onClick={() => toggleStatus(apt)}
                  >
                    {apt.status === 'active' ? <XCircle size={15} /> : <RotateCcw size={15} />}
                    {apt.status === 'active' ? 'בטל תור' : 'החזר תור'}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="glass-panel" style={{ padding: '1.2rem' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <PhoneCall size={18} />
            הוספת תור טלפוני מהירה
          </h2>
          <form onSubmit={submitQuickBooking} style={{ display: 'grid', gap: '0.7rem' }}>
            <input
              className="input-field"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="שם לקוח"
              required
            />
            <input
              className="input-field"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              placeholder="טלפון"
              required
            />
            <input
              className="input-field"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              placeholder="שם שירות"
              required
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.6rem' }}>
              <input className="input-field" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
              <input className="input-field" type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
              <input
                className="input-field"
                type="number"
                min={1}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
              />
            </div>
            <button className="btn" type="submit">
              <Plus size={16} />
              קבע תור חדש
            </button>
          </form>
        </section>
      </div>

      <section className="glass-panel" style={{ marginTop: '1rem', padding: '1.2rem' }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <CalendarDays size={18} />
          יומן שבועי
        </h2>

        {weekSections.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>אין תורים בשבעת הימים הקרובים.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.8rem' }}>
            {weekSections.map((section) => (
              <article
                key={section.date}
                style={{
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '12px',
                  padding: '0.8rem',
                  background: 'rgba(0,0,0,0.18)',
                }}
              >
                <h3 style={{ marginBottom: '0.5rem', fontSize: '1rem' }}>
                  {section.dayLabel} | {formatDate(section.date)}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {section.appointments.map((apt) => (
                    <div
                      key={apt.id}
                      style={{
                        borderRadius: '8px',
                        padding: '0.5rem',
                        background:
                          apt.status === 'active' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                        border:
                          apt.status === 'active'
                            ? '1px solid rgba(16,185,129,0.35)'
                            : '1px solid rgba(239,68,68,0.35)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <strong>{apt.time}</strong>
                        <span style={{ fontSize: '0.85rem' }}>{apt.status === 'active' ? 'פעיל' : 'בוטל'}</span>
                      </div>
                      <div style={{ fontSize: '0.9rem' }}>{apt.serviceName}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', gap: '0.4rem' }}>
                        <UserRound size={14} />
                        {apt.clientName}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        תשלום: {paymentLabel(apt)}
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
