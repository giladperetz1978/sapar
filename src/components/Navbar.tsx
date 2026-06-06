import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Presentation, Search, ShieldAlert, Sparkles } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

export default function Navbar() {
  const location = useLocation();
  const { session, isAuthenticated, openAuthModal, logout } = useAuth();

  // Hide the global navigation bar on provider booking pages and tablet views
  // to make them feel like native, dedicated standalone apps (for PWA)
  const isProviderSubsite = location.pathname.startsWith('/provider/');
  
  if (isProviderSubsite) {
    return null;
  }

  return (
    <nav className="glass-panel top-nav" style={{
      margin: '1rem',
      padding: '0.8rem 2rem',
      borderRadius: '20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      position: 'sticky',
      top: '1rem',
      zIndex: 100
    }}>
      <Link to="/" style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
        textDecoration: 'none',
        color: 'inherit'
      }}>
        <span style={{
          fontSize: '1.8rem',
          background: 'var(--gradient-boutique)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 800,
          letterSpacing: '-0.03em'
        }}>
          SaparCut ✨
        </span>
      </Link>

      <div className="top-nav-links" style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1.5rem'
      }}>
        <Link to="/" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: location.pathname === '/' ? 'var(--accent-primary)' : 'var(--text-secondary)',
          textDecoration: 'none',
          fontWeight: 600,
          transition: 'var(--transition-smooth)'
        }}>
          <Search size={18} />
          חיפוש שירותים
        </Link>

        <Link to="/admin" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: location.pathname === '/admin' ? 'var(--accent-secondary)' : 'var(--text-secondary)',
          textDecoration: 'none',
          fontWeight: 600,
          transition: 'var(--transition-smooth)'
        }}>
          <ShieldAlert size={18} />
          ממשק מנהל ועמלות
        </Link>

        <Link to="/pages" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: location.pathname === '/pages' ? 'var(--accent-secondary)' : 'var(--text-secondary)',
          textDecoration: 'none',
          fontWeight: 600,
          transition: 'var(--transition-smooth)'
        }}>
          <LayoutDashboard size={18} />
          כל הדפים
        </Link>

        <Link to="/present" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: location.pathname === '/present' ? 'var(--accent-secondary)' : 'var(--text-secondary)',
          textDecoration: 'none',
          fontWeight: 600,
          transition: 'var(--transition-smooth)'
        }}>
          <Presentation size={18} />
          מצגת שיווק
        </Link>
      </div>

      <div className="top-nav-badge badge badge-gold" style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
      }}>
        <Sparkles size={14} />
        <span>מזמינים בקליק</span>
      </div>

      {isAuthenticated ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div className="badge badge-teal">
            {session?.mode === 'sms' ? 'מחובר' : 'אורח'}: {session?.name}
          </div>
          <button className="btn btn-secondary" onClick={logout} style={{ padding: '0.45rem 0.8rem', fontSize: '0.85rem' }}>
            התנתק
          </button>
        </div>
      ) : (
        <button className="btn" onClick={openAuthModal} style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
          התחבר/הרשם
        </button>
      )}
    </nav>
  );
}
