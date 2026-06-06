import { useState } from 'react';
import { CheckCircle2, MessageSquareText, UserRound, X } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

const DEMO_OTP = '123456';

type AuthStep = 'entry' | 'sms-phone' | 'sms-code' | 'sms-profile' | 'guest';

export default function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, setUserSession } = useAuth();

  const [step, setStep] = useState<AuthStep>('entry');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  if (!isAuthModalOpen) {
    return null;
  }

  const resetAndClose = () => {
    setStep('entry');
    setPhone('');
    setCode('');
    setName('');
    setError('');
    closeAuthModal();
  };

  const sendSmsCode = () => {
    if (!phone.trim()) {
      setError('יש להזין מספר טלפון.');
      return;
    }

    setError('');
    setStep('sms-code');
  };

  const verifyCode = () => {
    if (code.trim() !== DEMO_OTP) {
      setError('קוד האימות שגוי. ל-POC השתמשו בקוד 123456.');
      return;
    }

    setError('');
    setStep('sms-profile');
  };

  const completeSmsAuth = () => {
    if (!name.trim()) {
      setError('יש להזין שם מלא.');
      return;
    }

    setUserSession({
      mode: 'sms',
      name: name.trim(),
      phone: phone.trim(),
      verified: true,
      lastLoginAt: new Date().toISOString(),
    });

    resetAndClose();
  };

  const completeGuestAuth = () => {
    if (!name.trim() || !phone.trim()) {
      setError('בכניסת אורח חובה להזין שם וטלפון.');
      return;
    }

    setUserSession({
      mode: 'guest',
      name: name.trim(),
      phone: phone.trim(),
      verified: false,
      lastLoginAt: new Date().toISOString(),
    });

    resetAndClose();
  };

  return (
    <div className="auth-modal-overlay" role="dialog" aria-modal="true" aria-label="התחברות והרשמה">
      <div className="glass-panel auth-modal-card">
        <button className="auth-close" onClick={resetAndClose} aria-label="סגור חלון התחברות">
          <X size={18} />
        </button>

        {step === 'entry' && (
          <div style={{ display: 'grid', gap: '0.9rem' }}>
            <h2 style={{ fontSize: '1.4rem' }}>התחברות / הרשמה</h2>
            <p style={{ color: 'var(--text-secondary)' }}>בחרו איך תרצו להמשיך לקביעת תור באתר.</p>

            <button className="btn" onClick={() => setStep('sms-phone')}>
              <MessageSquareText size={16} />
              התחבר/הרשם עם SMS
            </button>

            <button className="btn btn-secondary" onClick={() => setStep('guest')}>
              <UserRound size={16} />
              הכנס כאורח
            </button>
          </div>
        )}

        {step === 'sms-phone' && (
          <div style={{ display: 'grid', gap: '0.8rem' }}>
            <h3>כניסה עם SMS</h3>
            <input
              className="input-field"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="מספר טלפון"
            />
            <button className="btn" onClick={sendSmsCode}>שלח קוד אימות</button>
            <button className="btn btn-secondary" onClick={() => setStep('entry')}>חזרה</button>
          </div>
        )}

        {step === 'sms-code' && (
          <div style={{ display: 'grid', gap: '0.8rem' }}>
            <h3>אימות קוד</h3>
            <p style={{ color: 'var(--text-secondary)' }}>
              מצב פיתוח: קוד דמה הוא <strong>123456</strong>.
            </p>
            <input
              className="input-field"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="הזינו קוד SMS"
            />
            <button className="btn" onClick={verifyCode}>אמת קוד</button>
            <button className="btn btn-secondary" onClick={() => setStep('sms-phone')}>חזרה</button>
          </div>
        )}

        {step === 'sms-profile' && (
          <div style={{ display: 'grid', gap: '0.8rem' }}>
            <h3>השלמת פרופיל</h3>
            <input
              className="input-field"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="שם מלא"
            />
            <button className="btn" onClick={completeSmsAuth}>
              <CheckCircle2 size={16} />
              סיום התחברות
            </button>
          </div>
        )}

        {step === 'guest' && (
          <div style={{ display: 'grid', gap: '0.8rem' }}>
            <h3>כניסה כאורח</h3>
            <input
              className="input-field"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="שם מלא"
            />
            <input
              className="input-field"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="מספר טלפון"
            />
            <button className="btn" onClick={completeGuestAuth}>המשך כאורח</button>
            <button className="btn btn-secondary" onClick={() => setStep('entry')}>חזרה</button>
          </div>
        )}

        {error && <p style={{ color: '#f87171', marginTop: '0.8rem', fontSize: '0.9rem' }}>{error}</p>}
      </div>
    </div>
  );
}
