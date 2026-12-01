import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { useAvailableYears } from './hooks/useYearData';
import { useCurrentYearGuard } from './hooks/useCurrentYearGuard';
import { resolveEffectiveYear } from './lib/yearSelection';
import { genericModuleKeys } from './lib/nav';
import { ACCOUNT_HUB_URL } from './firebase';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MobileBottomNav from './components/MobileBottomNav';
import PwaUpdatePrompt, { OfflineBanner } from './components/PwaUpdatePrompt';
import BrandMark from './components/BrandMark';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Basic from './pages/Basic';
import Budget from './pages/Budget';
import Library from './pages/Library';
import Language from './pages/Language';
import LanguageCert from './pages/LanguageCert';
import Generic from './pages/Generic';
import BudgetBook from './pages/BudgetBook';
import Report from './pages/Report';
import Archive from './pages/Archive';
import Settings from './pages/Settings';
import Manual from './pages/Manual';
import Changelog from './pages/Changelog';
import { btnOutline, btnPrimary } from './styles';

function Shell() {
  const { profile, user, logout } = useAuth();
  const years = useAvailableYears();
  const latestYear = years[years.length - 1];
  // null means "the user hasn't explicitly picked a year this session" —
  // see src/lib/yearSelection.js for why this isn't seeded from latestYear.
  const [year, setYear] = useState(null);
  const [nav, setNav] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const effectiveYear = resolveEffectiveYear(years, year);
  const hasCurrentYear = useCurrentYearGuard(effectiveYear, latestYear);

  const pageProps = { year: effectiveYear, years, latestYear, setYear, setNav, hasCurrentYear };
  const userName = profile?.name || user?.email || '';
  const userRoleLabel = profile?.isSuperAdmin
    ? '校級超級管理員'
    : (profile?.role === 'admin' ? '系統管理者' : '填報人員');

  const renderPage = () => {
    if (nav === 'dashboard') return <Dashboard {...pageProps} />;
    if (nav === 'basic') return <Basic {...pageProps} />;
    if (nav === 'budget') return <Budget {...pageProps} />;
    if (nav === 'library') return <Library {...pageProps} />;
    if (nav === 'language') return <Language {...pageProps} />;
    if (nav === 'languageCert') return <LanguageCert {...pageProps} />;
    if (genericModuleKeys.includes(nav)) return <Generic {...pageProps} moduleKey={nav} />;
    if (nav === 'budgetbook') return <BudgetBook {...pageProps} />;
    if (nav === 'report') return <Report {...pageProps} />;
    if (nav === 'archive') return <Archive {...pageProps} />;
    if (nav === 'settings') return <Settings {...pageProps} />;
    if (nav === 'manual') return <Manual {...pageProps} />;
    if (nav === 'changelog') return <Changelog {...pageProps} />;
    return null;
  };

  return (
    <div className="app-shell">
      <OfflineBanner />
      <Header
        year={effectiveYear}
        setYear={setYear}
        years={years}
        latestYear={latestYear}
        onMenuClick={() => setSidebarOpen(true)}
        onBrandClick={() => setNav('dashboard')}
      />
      <div className="app-body">
        <div
          className={`app-sidebar-backdrop${sidebarOpen ? ' is-open' : ''}`}
          onClick={() => setSidebarOpen(false)}
        />
        <Sidebar
          nav={nav}
          setNav={setNav}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          userName={userName}
          userRoleLabel={userRoleLabel}
          onLogout={logout}
        />
        <main className="app-main">
          <div className="app-main-inner">
            {renderPage()}
          </div>
        </main>
      </div>
      <MobileBottomNav
        nav={nav}
        setNav={setNav}
        onOpenMenu={() => setSidebarOpen(true)}
      />
    </div>
  );
}

function Gate() {
  const { user, loading, access, accessDeniedReason, logout } = useAuth();
  if (loading) {
    return (
      <div className="auth-screen">
        <div style={{ textAlign: 'center' }}>
          <div className="auth-spinner" aria-hidden="true" />
          <div style={{ fontSize: 13.5, fontWeight: 600, color: '#5C615C' }}>
            正在驗證全校統一帳號與系統權限…
          </div>
        </div>
      </div>
    );
  }
  if (!user) return <Login />;
  if (!access?.allowed) {
    return (
      <div className="auth-screen">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
            <BrandMark size={44} />
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#B5533E', marginBottom: 8 }}>
            此帳號無法進入系統
          </div>
          {user?.email && (
            <div style={{
              display: 'inline-block', padding: '4px 12px', borderRadius: 999,
              background: '#F5F3EE', border: '1px solid #E5E1D8',
              fontSize: 12.5, fontWeight: 600, color: '#454B45', marginBottom: 14,
            }}
            >
              {user.email}
            </div>
          )}
          <div style={{ fontSize: 13.5, lineHeight: 1.75, color: '#454B45', marginBottom: 22 }}>
            {accessDeniedReason}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
            <a
              href={ACCOUNT_HUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ ...btnOutline, textDecoration: 'none' }}
            >
              前往帳號管理中心 ↗
            </a>
            <button type="button" onClick={logout} style={btnPrimary}>
              登出並切換帳號
            </button>
          </div>
        </div>
      </div>
    );
  }
  return <Shell />;
}

export default function App() {
  return (
    <>
      <PwaUpdatePrompt />
      <AuthProvider>
        <Gate />
      </AuthProvider>
    </>
  );
}
