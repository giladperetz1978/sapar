import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProviders, type Provider } from '../data/db'
import {
  ArrowLeft,
  CalendarCheck2,
  LayoutDashboard,
  Search,
  Shield,
  Smartphone,
  Sparkles,
  TabletSmartphone,
  Users,
} from 'lucide-react'

function PagesHubPage() {
  const [providers, setProviders] = useState<Provider[]>([])

  useEffect(() => {
    setProviders(getProviders())
  }, [])

  const featuredProvider = providers[0]

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
      <header className="glass-panel" style={{ padding: '2rem', marginBottom: '1.5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 'auto -80px -80px auto', width: '240px', height: '240px', borderRadius: '999px', background: 'radial-gradient(circle, rgba(236, 72, 153, 0.24) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div className="badge badge-gold" style={{ marginBottom: '1rem' }}>
          <Sparkles size={14} />
          מרכז שלושת הדפים הראשיים
        </div>
        <h1 style={{ fontSize: '2.6rem', marginBottom: '0.8rem', lineHeight: 1.15 }}>
          כל הדפים שיצרנו במקום אחד
        </h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '760px', fontSize: '1.08rem' }}>
          כאן אפשר לראות את חוויית הלקוח, את מסך נותן השירות, ואת ממשק היוצר שמנהל את המערכת.
        </p>
      </header>

      <div className="grid-cards" style={{ marginTop: 0 }}>
        <section className="glass-panel" style={{ padding: '1.5rem', display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <div className="badge badge-purple" style={{ padding: '0.55rem 0.7rem' }}>
              <Search size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem' }}>לקוחות</h2>
              <p style={{ color: 'var(--text-muted)' }}>חיפוש, סינון וקביעת תור מהירה.</p>
            </div>
          </div>

          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <Link className="btn" to="/" style={{ textDecoration: 'none' }}>
              <Search size={18} />
              לדף החיפוש של הלקוחות
            </Link>
            {featuredProvider && (
              <Link className="btn btn-secondary" to={`/provider/${featuredProvider.id}`} style={{ textDecoration: 'none' }}>
                <CalendarCheck2 size={18} />
                דף הזמנת תור לדוגמה
              </Link>
            )}
          </div>
        </section>

        <section className="glass-panel" style={{ padding: '1.5rem', display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <div className="badge badge-teal" style={{ padding: '0.55rem 0.7rem' }}>
              <TabletSmartphone size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem' }}>נותני שירות</h2>
              <p style={{ color: 'var(--text-muted)' }}>עמוד הזמנה אישי ומסך טאבלט לניהול העסק.</p>
            </div>
          </div>

          {featuredProvider ? (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              <div className="badge badge-purple" style={{ justifyContent: 'center', padding: '0.6rem 0.8rem' }}>
                <span>{featuredProvider.avatarUrl}</span>
                <span>{featuredProvider.name}</span>
              </div>
              <Link className="btn" to={`/provider/${featuredProvider.id}`} style={{ textDecoration: 'none' }}>
                <CalendarCheck2 size={18} />
                לפתיחת דף נותן שירות
              </Link>
              <Link className="btn btn-secondary" to={`/provider/${featuredProvider.id}/tablet`} style={{ textDecoration: 'none' }}>
                <Smartphone size={18} />
                למסך הטאבלט של העסק
              </Link>
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>לא נטענו עדיין נותני שירות.</p>
          )}
        </section>

        <section className="glass-panel" style={{ padding: '1.5rem', display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <div className="badge badge-gold" style={{ padding: '0.55rem 0.7rem' }}>
              <LayoutDashboard size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem' }}>יוצר האפליקציה</h2>
              <p style={{ color: 'var(--text-muted)' }}>ממשק הניהול, הדוחות והוספת נותני שירות.</p>
            </div>
          </div>

          <Link className="btn" to="/admin" style={{ textDecoration: 'none' }}>
            <Shield size={18} />
            לממשק היוצר והניהול
          </Link>
          <div className="glass-panel" style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
              <Users size={16} style={{ color: 'var(--accent-secondary)' }} />
              <strong>מה רואים כאן</strong>
            </div>
            <p style={{ color: 'var(--text-muted)' }}>
              דוחות עמלות, הוספת עסקים, וניהול כל נותני השירות מהצד שלך.
            </p>
          </div>
        </section>
      </div>

      <section className="glass-panel" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.3rem' }}>כל נותני השירות הקיימים</h2>
            <p style={{ color: 'var(--text-muted)' }}>אפשר לקפוץ לכל עמוד לקוח או עמוד טאבלט לפי העסק.</p>
          </div>
          <Link to="/" className="btn btn-secondary" style={{ textDecoration: 'none' }}>
            <ArrowLeft size={18} />
            חזרה לדף הראשי
          </Link>
        </div>

        <div className="grid-cards" style={{ marginTop: 0 }}>
          {providers.map((provider) => (
            <article key={provider.id} className="glass-panel" style={{ padding: '1rem', display: 'grid', gap: '0.8rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.8rem', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: '1.6rem', marginBottom: '0.25rem' }}>{provider.avatarUrl}</div>
                  <h3 style={{ fontSize: '1.2rem' }}>{provider.name}</h3>
                  <p style={{ color: 'var(--text-muted)' }}>{provider.categoryHebrew}</p>
                </div>
                <span className="badge badge-purple">{provider.city}</span>
              </div>

              <div style={{ display: 'grid', gap: '0.6rem' }}>
                <Link className="btn" to={`/provider/${provider.id}`} style={{ textDecoration: 'none' }}>
                  <CalendarCheck2 size={16} />
                  עמוד הלקוח
                </Link>
                <Link className="btn btn-secondary" to={`/provider/${provider.id}/tablet`} style={{ textDecoration: 'none' }}>
                  <Smartphone size={16} />
                  עמוד הטאבלט
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

export default PagesHubPage