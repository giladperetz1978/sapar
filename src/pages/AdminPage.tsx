import { useState, useEffect, type FormEvent } from 'react';
import { getProviders, addProvider, getBillingReports } from '../data/db';
import type { BillingDetails, Provider, Service } from '../data/db';
import { Plus, Trash2, DollarSign, Users, Award, PlusCircle, Check } from 'lucide-react';

export default function AdminPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [billingReports, setBillingReports] = useState<BillingDetails[]>([]);
  const [activeTab, setActiveTab] = useState<'billing' | 'add-provider'>('billing');

  // Add Provider Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'hair' | 'nails' | 'eyebrows' | 'cosmetics' | 'laser'>('hair');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [workingStart, setWorkingStart] = useState('09:00');
  const [workingEnd, setWorkingEnd] = useState('19:00');
  const [themeColor, setThemeColor] = useState('#7C3AED');
  const [accentColor, setAccentColor] = useState('#F59E0B');
  const [avatarIcon, setAvatarIcon] = useState('✨');
  const [tabletUsername, setTabletUsername] = useState('');
  const [tabletPassword, setTabletPassword] = useState('1234');
  const [bitUrl, setBitUrl] = useState('');
  const [payboxUrl, setPayboxUrl] = useState('');
  const [allowPrepay, setAllowPrepay] = useState(false);
  
  // Dynamic Services Input State
  const [services, setServices] = useState<Omit<Service, 'id'>[]>([
    { name: 'תספורת / טיפול בסיסי', price: 100, duration: 30 }
  ]);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState(100);
  const [newServiceDuration, setNewServiceDuration] = useState(30);

  useEffect(() => {
    setProviders(getProviders());
    setBillingReports(getBillingReports());
  }, []);

  const handleAddService = () => {
    if (!newServiceName.trim()) return;
    setServices([
      ...services,
      { name: newServiceName, price: newServicePrice, duration: newServiceDuration }
    ]);
    setNewServiceName('');
    setNewServicePrice(100);
    setNewServiceDuration(30);
  };

  const handleRemoveService = (index: number) => {
    setServices(services.filter((_, i) => i !== index));
  };

  const handleSubmitProvider = (e: FormEvent) => {
    e.preventDefault();
    if (!name || !city || !address || !phone || services.length === 0) {
      alert('נא למלא את כל שדות החובה ולהוסיף לפחות שירות אחד!');
      return;
    }

    const categoryMap = {
      hair: 'ספרות ועיצוב שיער',
      nails: 'פדיקור מניקור ובניית ציפורניים',
      cosmetics: 'קוסמטיקאיות ולייזר',
      eyebrows: 'שפם גבות וטיפוח פנים',
      laser: 'לייזר והסרת שיער'
    };

    const formattedServices = services.map((s, idx) => ({
      id: `svc-${Date.now()}-${idx}`,
      ...s
    }));

    addProvider({
      name,
      category,
      categoryHebrew: categoryMap[category],
      city,
      address,
      phone,
      description,
      workingHours: { start: workingStart, end: workingEnd },
      services: formattedServices,
      themeColor,
      accentColor,
      gps: { 
        // Mock random offset from Tel Aviv
        lat: 32.0853 + (Math.random() - 0.5) * 0.1, 
        lng: 34.7818 + (Math.random() - 0.5) * 0.1 
      },
      avatarUrl: avatarIcon,
      payment: {
        allowPrepay,
        bitUrl,
        payboxUrl,
      },
      tabletAuth: {
        username: tabletUsername.trim() || name.trim().toLowerCase().replace(/\s+/g, '-'),
        password: tabletPassword,
      },
    });

    // Reset Form
    setName('');
    setCity('');
    setAddress('');
    setPhone('');
    setDescription('');
    setServices([{ name: 'תספורת / טיפול בסיסי', price: 100, duration: 30 }]);
    setThemeColor('#7C3AED');
    setAccentColor('#F59E0B');
    setAvatarIcon('✨');
    setTabletUsername('');
    setTabletPassword('1234');
    setBitUrl('');
    setPayboxUrl('');
    setAllowPrepay(false);
    
    // Refresh lists
    setProviders(getProviders());
    setBillingReports(getBillingReports());
    setActiveTab('billing');
    
    alert('נותן השירות התווסף בהצלחה למערכת!');
  };

  // Calculate totals
  const totalCommission = billingReports.reduce((acc, curr) => acc + curr.commissionOwed, 0);
  const totalBookings = billingReports.reduce((acc, curr) => acc + curr.totalBookedCount, 0);

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem', color: '#fff' }}>
      
      {/* Top Banner stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '1.5rem',
        marginBottom: '2rem'
      }} className="responsive-grid">
        
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', borderRight: '4px solid var(--accent-secondary)' }}>
          <div style={{ padding: '0.8rem', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-secondary)' }}>
            <DollarSign size={28} />
          </div>
          <div>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>סך עמלות מצטברות</span>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 800 }}>₪{totalCommission.toFixed(2)}</h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', borderRight: '4px solid var(--accent-primary)' }}>
          <div style={{ padding: '0.8rem', borderRadius: '12px', background: 'rgba(236, 72, 153, 0.15)', color: 'var(--accent-primary)' }}>
            <Users size={28} />
          </div>
          <div>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>סך תורים שנקבעו</span>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{totalBookings} תורים</h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', borderRight: '4px solid #10b981' }}>
          <div style={{ padding: '0.8rem', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
            <Award size={28} />
          </div>
          <div>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>סה״כ נותני שירות</span>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{providers.length} עסקים</h3>
          </div>
        </div>

      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '0.8rem' }}>
        <button 
          onClick={() => setActiveTab('billing')}
          style={{
            background: 'transparent',
            border: 'none',
            color: activeTab === 'billing' ? 'var(--accent-primary)' : 'var(--text-muted)',
            fontSize: '1.2rem',
            fontWeight: 700,
            cursor: 'pointer',
            padding: '0.5rem 1rem',
            borderBottom: activeTab === 'billing' ? '3px solid var(--accent-primary)' : 'none',
            transition: 'var(--transition-smooth)'
          }}
        >
          דו״ח עמלות וחיובים (₪1 לתור)
        </button>
        <button 
          onClick={() => setActiveTab('add-provider')}
          style={{
            background: 'transparent',
            border: 'none',
            color: activeTab === 'add-provider' ? 'var(--accent-primary)' : 'var(--text-muted)',
            fontSize: '1.2rem',
            fontWeight: 700,
            cursor: 'pointer',
            padding: '0.5rem 1rem',
            borderBottom: activeTab === 'add-provider' ? '3px solid var(--accent-primary)' : 'none',
            transition: 'var(--transition-smooth)'
          }}
        >
          הוספת נותן שירות חדש
        </button>
      </div>

      {/* Content Panels */}
      {activeTab === 'billing' ? (
        /* BILLING REPORT PANEL */
        <div className="glass-panel" style={{ padding: '2rem', overflowX: 'auto' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>מעקב רווחים לפי עסק</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid rgba(255,255,255,0.1)' }}>
                <th style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)' }}>שם העסק</th>
                <th style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)', textAlign: 'center' }}>תורים פעילים</th>
                <th style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)', textAlign: 'center' }}>תורים שבוטלו</th>
                <th style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)', textAlign: 'center' }}>סה״כ הזמנות תור</th>
                <th style={{ padding: '1rem 0.5rem', color: 'var(--text-secondary)', textAlign: 'left' }}>עמלה מצטברת לתשלום</th>
              </tr>
            </thead>
            <tbody>
              {billingReports.map((report) => (
                <tr key={report.providerId} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'var(--transition-smooth)' }} className="table-row-hover">
                  <td style={{ padding: '1rem 0.5rem' }}>
                    <strong>{report.providerName}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>מזהה: {report.providerId}</div>
                  </td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'center', color: '#10b981' }}>{report.activeCount}</td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'center', color: '#ef4444' }}>{report.cancelledCount}</td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'center', fontWeight: 700 }}>{report.totalBookedCount}</td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'left', fontWeight: 800, color: 'var(--accent-secondary)', fontSize: '1.1rem' }}>
                    ₪{report.commissionOwed.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* ADD PROVIDER FORM */
        <form onSubmit={handleSubmitProvider} className="glass-panel" style={{ padding: '2.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PlusCircle size={22} style={{ color: 'var(--accent-primary)' }} />
            פרטי נותן השירות
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }} className="responsive-grid">
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>שם העסק *</label>
              <input type="text" required value={name} onChange={e => setName(e.target.value)} className="input-field" placeholder="למשל: סלון יופי אליס" />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>סוג שירות מרכזי *</label>
              <select value={category} onChange={e => setCategory(e.target.value as any)} className="input-field" style={{ background: '#1c1130' }}>
                <option value="hair">💇‍♂️ ספרות ועיצוב שיער</option>
                <option value="nails">💅 פדיקור מניקור ובניית ציפורניים</option>
                <option value="cosmetics">🧴 קוסמטיקאיות</option>
                <option value="eyebrows">👁️ שפם גבות וטיפוח פנים</option>
                <option value="laser">⚡ לייזר והסרת שיער</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>עיר *</label>
              <input type="text" required value={city} onChange={e => setCity(e.target.value)} className="input-field" placeholder="למשל: תל אביב" />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>כתובת מלאה *</label>
              <input type="text" required value={address} onChange={e => setAddress(e.target.value)} className="input-field" placeholder="למשל: אבן גבירול 48, תל אביב" />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>מספר טלפון ליצירת קשר *</label>
              <input type="text" required value={phone} onChange={e => setPhone(e.target.value)} className="input-field" placeholder="למשל: 052-1112233" />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>אייקון/אימוג׳י מייצג</label>
              <input type="text" value={avatarIcon} onChange={e => setAvatarIcon(e.target.value)} className="input-field" placeholder="למשל: 💇‍♀️, 💅, 🧴" />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>תיאור קצר של העסק</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} className="input-field" rows={3} placeholder="ספרו ללקוחות על העסק, המומחיות שלכם והפינוקים שמחכים להם..." />
          </div>

          <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem', background: 'rgba(0,0,0,0.18)' }}>
            <h3 style={{ fontSize: '1.05rem', marginBottom: '0.8rem' }}>פרטי כניסה למסך טאבלט + תשלום מראש</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="responsive-grid">
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>שם משתמש לספק</label>
                <input value={tabletUsername} onChange={e => setTabletUsername(e.target.value)} className="input-field" placeholder="ברירת מחדל: שם העסק" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>סיסמה למסך טאבלט</label>
                <input value={tabletPassword} onChange={e => setTabletPassword(e.target.value)} className="input-field" type="text" />
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.8rem', color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={allowPrepay} onChange={e => setAllowPrepay(e.target.checked)} />
              אפשר תשלום מראש בביט/פייבוקס
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.7rem' }} className="responsive-grid">
              <input value={bitUrl} onChange={e => setBitUrl(e.target.value)} className="input-field" placeholder="לינק ביט" />
              <input value={payboxUrl} onChange={e => setPayboxUrl(e.target.value)} className="input-field" placeholder="לינק פייבוקס" />
            </div>
          </div>

          {/* Color & Working hours options */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2.5rem' }} className="responsive-grid">
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>שעת פתיחה</label>
              <input type="time" value={workingStart} onChange={e => setWorkingStart(e.target.value)} className="input-field" />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>שעת סגירה</label>
              <input type="time" value={workingEnd} onChange={e => setWorkingEnd(e.target.value)} className="input-field" />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>צבע מותג ראשי</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input type="color" value={themeColor} onChange={e => setThemeColor(e.target.value)} style={{ width: '45px', height: '42px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                <input type="text" value={themeColor} onChange={e => setThemeColor(e.target.value)} className="input-field" style={{ flex: 1 }} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>צבע כפתורים/הדגשה</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input type="color" value={accentColor} onChange={e => setAccentColor(e.target.value)} style={{ width: '45px', height: '42px', border: 'none', background: 'transparent', cursor: 'pointer' }} />
                <input type="text" value={accentColor} onChange={e => setAccentColor(e.target.value)} className="input-field" style={{ flex: 1 }} />
              </div>
            </div>
          </div>

          {/* Dynamic Services Creator Section */}
          <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2.5rem', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.15)' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              מחירון שירותים (לפחות שירות אחד חובה)
            </h3>
            
            {/* Services List Table */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.5rem' }}>
              {services.map((svc, index) => (
                <div key={index} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  padding: '0.8rem 1.2rem',
                  borderRadius: '10px'
                }}>
                  <div>
                    <strong>{svc.name}</strong>
                    <span style={{ marginRight: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      זמן: {svc.duration} דק׳ | מחיר: ₪{svc.price}
                    </span>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => handleRemoveService(index)}
                    style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            {/* Quick add service form */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '1rem', alignItems: 'flex-end' }} className="responsive-grid">
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>שם השירות</label>
                <input type="text" value={newServiceName} onChange={e => setNewServiceName(e.target.value)} className="input-field" placeholder="למשל: לק ג׳ל מניקור רוסי" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>מחיר (₪)</label>
                <input type="number" value={newServicePrice} onChange={e => setNewServicePrice(Number(e.target.value))} className="input-field" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>משך זמן (דקות)</label>
                <input type="number" value={newServiceDuration} onChange={e => setNewServiceDuration(Number(e.target.value))} className="input-field" />
              </div>
              <button 
                type="button" 
                onClick={handleAddService} 
                className="btn btn-secondary" 
                style={{ height: '42px', padding: '0 1rem' }}
              >
                <Plus size={18} />
                הוסף שירות למחירון
              </button>
            </div>
          </div>

          <button type="submit" className="btn" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}>
            <Check size={20} />
            רישום ופרסום נותן השירות
          </button>
        </form>
      )}
    </div>
  );
}
