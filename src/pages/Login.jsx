import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { isFirebaseConfigured } from '../firebase';
import { APP_UPDATED_AT, APP_VERSION } from '../lib/appInfo';
import { input, label, btnPrimary } from '../styles';
import BrandMark from '../components/BrandMark';

export default function Login() {
  const {
    login,
    loginWithGoogle,
    cancelGoogleLink,
    pendingGoogleEmail,
    error,
  } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  useEffect(() => {
    if (pendingGoogleEmail) setEmail(pendingGoogleEmail);
  }, [pendingGoogleEmail]);

  // A password-based account that doesn't yet exist as a Google credential
  // forces this form open (via pendingGoogleEmail) so the user can prove
  // ownership and link the two — the one case where the password form is
  // still required, not just an optional fallback.
  const passwordFormOpen = showPasswordForm || Boolean(pendingGoogleEmail);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
    } catch {
      // error surfaced via AuthContext.error
    } finally {
      setSubmitting(false);
    }
  };

  const submitGoogle = async () => {
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch {
      // Error and link-account guidance are surfaced by AuthContext.
    } finally {
      setSubmitting(false);
    }
  };

  const closePasswordForm = () => {
    setShowPasswordForm(false);
    setPassword('');
  };

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, marginBottom: 26, textAlign: 'center' }}>
          <div style={{
            padding: 8, borderRadius: 18, background: '#FAF8F4', border: '1px solid #E5E1D8',
            boxShadow: '0 6px 18px rgba(31, 95, 82, 0.12)', display: 'inline-flex',
          }}
          >
            <BrandMark size={44} />
          </div>
          <div>
            <h1 style={{ margin: '4px 0 4px', fontSize: 19, fontWeight: 800, color: '#1F2421', letterSpacing: '-0.015em' }}>
              利澤國小基金預算管理系統
            </h1>
            <div style={{ fontSize: 12.5, color: '#7C7A72' }}>
              宜蘭縣五結鄉利澤國民小學 · 校級統一帳號單一登入
            </div>
          </div>
        </div>

        {!isFirebaseConfigured ? (
          <div style={{ font: "400 13px/1.8 'Noto Sans TC', sans-serif", color: '#454B45' }}>
            <div style={{ font: "700 13px 'Noto Sans TC', sans-serif", color: '#B5533E', marginBottom: 8 }}>尚未連接 Firebase</div>
            請將 <code>.env.example</code> 複製為 <code>.env</code>，填入 Firebase 專案設定（Auth／Firestore／Storage）後重新啟動，即可登入使用。
          </div>
        ) : (
          <div>
            <button
              type="button"
              onClick={submitGoogle}
              disabled={submitting || Boolean(pendingGoogleEmail)}
              className="auth-google-btn"
            >
              <span className="auth-google-g" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.4z" />
                  <path fill="#34A853" d="M12 24c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.8H1.8v3A12 12 0 0 0 12 24z" />
                  <path fill="#FBBC05" d="M5.6 14.6a7.2 7.2 0 0 1 0-4.6v-3H1.8a12 12 0 0 0 0 10.6z" />
                  <path fill="#EA4335" d="M12 4.8c1.7 0 3.2.6 4.4 1.7l3.3-3.3A12 12 0 0 0 1.8 7l3.8 3c.9-2.8 3.4-5.2 6.4-5.2z" />
                </svg>
              </span>
              使用 Google 帳號登入
            </button>

            {error && !passwordFormOpen && (
              <div style={{
                marginTop: 14, padding: '10px 12px', borderRadius: 10,
                background: '#FBEAE6', border: '1px solid #F2C7BE',
                font: "600 12.5px/1.6 'Noto Sans TC', sans-serif", color: '#A93F2C',
              }}
              >
                ⚠ {error}
              </div>
            )}

            <div style={{ font: "400 12px/1.7 'Noto Sans TC', sans-serif", color: '#7C7A72', textAlign: 'center', marginTop: 12 }}>
              系統帳號已全面改用 Google 登入（僅限校內已授權帳號）
            </div>

            {pendingGoogleEmail && (
              <div style={{ marginTop: 22, paddingTop: 20, borderTop: '1px solid #EEEBE2' }}>
                <div style={{ font: "600 12.5px/1.7 'Noto Sans TC', sans-serif", color: '#B5533E', marginBottom: 12 }}>
                  這個 Google 帳號已對應一個現有的密碼帳號，請輸入原密碼以完成連結：
                </div>
                <form onSubmit={submit}>
                  <div style={{ marginBottom: 14 }}>
                    <label style={label}>帳號（Email）</label>
                    <input style={{ ...input, background: '#F5F3EE' }} type="email" required readOnly value={email} />
                  </div>
                  <div style={{ marginBottom: 18 }}>
                    <label style={label}>密碼</label>
                    <input style={input} type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                  </div>
                  {error && <div style={{ font: "500 12px 'Noto Sans TC', sans-serif", color: '#B5533E', marginBottom: 14 }}>⚠ {error}</div>}
                  <button type="submit" style={{ ...btnPrimary, width: '100%', justifyContent: 'center', opacity: submitting ? 0.6 : 1 }} disabled={submitting}>
                    {submitting ? '處理中…' : '驗證密碼並連結 Google'}
                  </button>
                  <button
                    type="button"
                    onClick={cancelGoogleLink}
                    disabled={submitting}
                    style={{
                      width: '100%', marginTop: 10, border: 0, background: 'transparent',
                      color: '#1F5F52', cursor: submitting ? 'default' : 'pointer',
                      font: "700 12px 'Noto Sans TC', sans-serif",
                    }}
                  >
                    取消 Google 帳號連結
                  </button>
                </form>
              </div>
            )}

            {!pendingGoogleEmail && !passwordFormOpen && (
              <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid #EEEBE2', textAlign: 'center' }}>
                <button
                  type="button"
                  onClick={() => setShowPasswordForm(true)}
                  style={{
                    border: 0, background: 'transparent', padding: 0,
                    color: '#7C7A72', cursor: 'pointer', textDecoration: 'underline',
                    font: "600 12px 'Noto Sans TC', sans-serif",
                  }}
                >
                  仍使用舊版帳號密碼登入
                </button>
              </div>
            )}

            {!pendingGoogleEmail && passwordFormOpen && (
              <div style={{ marginTop: 22, paddingTop: 20, borderTop: '1px solid #EEEBE2' }}>
                <form onSubmit={submit}>
                  <div style={{ marginBottom: 14 }}>
                    <label style={label}>帳號（Email）</label>
                    <input style={input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div style={{ marginBottom: 18 }}>
                    <label style={label}>密碼</label>
                    <input style={input} type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                  </div>
                  {error && <div style={{ font: "500 12px 'Noto Sans TC', sans-serif", color: '#B5533E', marginBottom: 14 }}>⚠ {error}</div>}
                  <button type="submit" style={{ ...btnPrimary, width: '100%', justifyContent: 'center', opacity: submitting ? 0.6 : 1 }} disabled={submitting}>
                    {submitting ? '處理中…' : '登入'}
                  </button>
                  <button
                    type="button"
                    onClick={closePasswordForm}
                    disabled={submitting}
                    style={{
                      width: '100%', marginTop: 10, border: 0, background: 'transparent',
                      color: '#1F5F52', cursor: submitting ? 'default' : 'pointer',
                      font: "700 12px 'Noto Sans TC', sans-serif",
                    }}
                  >
                    返回 Google 帳號登入
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        <div style={{
          marginTop: 24, paddingTop: 16, borderTop: '1px solid #EEEBE2',
          font: "400 11.5px 'Noto Sans TC', sans-serif", color: '#7C7A72', textAlign: 'center',
        }}
        >
          系統版本 v{APP_VERSION} · 更新日期 {APP_UPDATED_AT}
        </div>
      </div>
    </div>
  );
}
