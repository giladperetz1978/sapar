import { Link } from 'react-router-dom'
import { ArrowRight, BadgeInfo, CalendarDays, MonitorSmartphone, Rocket, Search, ShieldCheck, UsersRound } from 'lucide-react'

const demoSteps = [
  {
    title: 'פותחים את מסך ההצגה',
    description: 'מראים לשותף את הסיפור העסקי, בלי להיכנס מיד לטבלאות או להגדרות.',
  },
  {
    title: 'עוברים בין 3 תפקידים',
    description: 'לקוח, נותן שירות, ויוצר המערכת. זה מבהיר את הערך של המוצר מהר מאוד.',
  },
  {
    title: 'מסיימים ב-CTA ברור',
    description: 'אפשר לראות איך המערכת מביאה לקוחות, מייעלת עסקים, ומייצרת פוטנציאל מכירה.',
  },
]

const valueProps = [
  {
    icon: Search,
    title: 'ללקוח',
    text: 'חיפוש מהיר, בחירה חכמה, וקביעת תור בלי חיכוך.',
  },
  {
    icon: CalendarDays,
    title: 'לנותן השירות',
    text: 'עמוד אישי, טאבלט לניהול תורים, ותשלומים מראש לפי צורך.',
  },
  {
    icon: ShieldCheck,
    title: 'ליוצר המערכת',
    text: 'שליטה על כל העסק: הוספת ספקים, עמלות, ודוחות.',
  },
]

function PitchPage() {
  return (
    <div className="animate-fade-in pitch-page" style={{ paddingBottom: '3rem' }}>
      <header className="glass-panel pitch-hero" style={{ padding: '2.2rem', marginBottom: '1.5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: '-40px -120px auto auto', width: '300px', height: '300px', borderRadius: '999px', background: 'radial-gradient(circle, rgba(245, 158, 11, 0.2) 0%, transparent 68%)', pointerEvents: 'none' }} />
        <div className="badge badge-gold" style={{ marginBottom: '1rem' }}>
          <Rocket size={14} />
          מצגת מוצר לשותף שיווק
        </div>
        <h1 style={{ fontSize: '3rem', marginBottom: '0.9rem', lineHeight: 1.1 }}>
          סיפור מוצר שמראה איך SaparCut מוכר את עצמו
        </h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '820px', fontSize: '1.1rem' }}>
          כשאתה מציג לשותף, לא צריך להתחיל מהקוד. מתחילים מהבעיה: לקוחות רוצים להזמין מהר, עסקים רוצים לעבוד מסודר, ואתה צריך שליטה מלאה במערכת אחת.
        </p>

        <div className="pitch-actions" style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
          <Link className="btn" to="/pages" style={{ textDecoration: 'none' }}>
            <MonitorSmartphone size={18} />
            לפתוח את מרכז הדפים
          </Link>
          <Link className="btn btn-secondary" to="/admin" style={{ textDecoration: 'none' }}>
            <UsersRound size={18} />
            להראות את צד הניהול
          </Link>
          <Link className="btn btn-secondary" to="/" style={{ textDecoration: 'none' }}>
            <ArrowRight size={18} />
            להתחיל מחוויית הלקוח
          </Link>
        </div>
      </header>

      <section className="grid-cards pitch-grid" style={{ marginTop: 0 }}>
        {valueProps.map((item) => {
          const Icon = item.icon
          return (
            <article key={item.title} className="glass-panel" style={{ padding: '1.5rem', display: 'grid', gap: '0.9rem' }}>
              <div className="badge badge-purple" style={{ width: 'fit-content', padding: '0.55rem 0.7rem' }}>
                <Icon size={18} />
              </div>
              <h2 style={{ fontSize: '1.5rem' }}>{item.title}</h2>
              <p style={{ color: 'var(--text-muted)' }}>{item.text}</p>
            </article>
          )
        })}
      </section>

      <section className="glass-panel pitch-steps" style={{ padding: '1.6rem', marginTop: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '1rem' }}>
          <BadgeInfo size={18} style={{ color: 'var(--accent-secondary)' }} />
          <h2 style={{ fontSize: '1.6rem' }}>איך מציגים את זה בשיחה</h2>
        </div>

        <div style={{ display: 'grid', gap: '0.9rem' }}>
          {demoSteps.map((step, index) => (
            <div key={step.title} className="glass-panel" style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <div className="badge badge-gold" style={{ minWidth: '2rem', justifyContent: 'center' }}>{index + 1}</div>
              <div>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.2rem' }}>{step.title}</h3>
                <p style={{ color: 'var(--text-muted)' }}>{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid-cards" style={{ marginTop: '1.5rem' }}>
        <article className="glass-panel" style={{ padding: '1.5rem', display: 'grid', gap: '0.8rem' }}>
          <h2 style={{ fontSize: '1.5rem' }}>מה השותף צריך לראות</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            שהמוצר כבר לא “רעיון”, אלא חוויה מוכנה: חיפוש, הזמנה, ניהול, ושכבת ניהול עסקית.
          </p>
        </article>

        <article className="glass-panel" style={{ padding: '1.5rem', display: 'grid', gap: '0.8rem' }}>
          <h2 style={{ fontSize: '1.5rem' }}>מה אתה מוכר</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            פלטפורמה שאפשר לשווק לבתי עסק בתחום היופי והטיפוח, עם ערך מיידי ללקוח ולספק.
          </p>
        </article>
      </section>
    </div>
  )
}

export default PitchPage