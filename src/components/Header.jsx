import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useYearMeta } from '../hooks/useYearData';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { daysUntilDeadline, getDeadlineState } from '../lib/fixedFieldEditing';
import BrandMark from './BrandMark';
import { IosInstallGuideModal } from './PwaUpdatePrompt';

// Keeps the header's quick year-switcher from growing forever as fiscal
// years pile up — only the most recent few are offered here, plus whichever
// older year is currently selected (reached via 歷史歸檔) so it still shows
// as the active chip instead of silently disappearing from the row.
const RECENT_YEARS_SHOWN = 3;

// Overdue/due-today reads as urgent (red); within a week as a heads-up
// (amber, same hue as the per-module deadlineBanner elsewhere); anything
// further out as "still plenty of time" (green) rather than demanding
// attention yet.
function deadlineStatus(days) {
  if (days <= 0) {
    return {
      text: days === 0 ? '今天截止' : `已截止 ${-days} 天`,
      color: '#A93F2C',
      bg: '#FBEAE6',
      border: '#F2C7BE',
      dot: '#C64730',
    };
  }
  if (days <= 7) {
    return {
      text: `剩 ${days} 天`,
      color: '#8A5A1E',
      bg: '#FDF3E7',
      border: '#EFD9B3',
      dot: '#C9832F',
    };
  }
  return {
    text: `剩 ${days} 天`,
    color: '#1F6A44',
    bg: '#EAF6EE',
    border: '#C6E4D1',
    dot: '#2F8F5B',
  };
}

export default function Header({ year, setYear, years, latestYear, onMenuClick, onBrandClick }) {
  const { profile, user, logout } = useAuth();
  const initial = (profile?.name || user?.email || '?').trim().charAt(0);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const showPhoto = Boolean(user?.photoURL) && !photoFailed;
  const showInstallBtn = !isInstalled && (isInstallable || isIOS);

  // The one system-wide 填報截止日 always lives on the latest (currently
  // editable) year's doc, regardless of which year is selected above — so
  // this reminder stays visible and correct even while browsing an older,
  // archived year via 歷史歸檔.
  const yearMetaState = useYearMeta(latestYear);
  const deadlineState = getDeadlineState(yearMetaState.meta?.deadline);
  const deadlineReminder = deadlineState.configured && !deadlineState.invalid
    ? deadlineStatus(daysUntilDeadline(deadlineState.deadline))
    : null;

  const recentYears = years.slice(-RECENT_YEARS_SHOWN);
  const displayYears = recentYears.includes(year)
    ? recentYears
    : [...recentYears, year].sort((a, b) => Number(a) - Number(b));

  const handleInstallClick = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setIosGuideOpen(true);
    }
  };

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-header-left">
            {onMenuClick && (
              <button
                type="button"
                aria-label="開啟選單"
                className="app-hamburger"
                onClick={onMenuClick}
              >
                <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M1.5 3H14.5V4.5H1.5ZM1.5 7.25H14.5V8.75H1.5ZM1.5 11.5H14.5V13H1.5Z" />
                </svg>
              </button>
            )}
            <button
              type="button"
              className="app-brand-btn"
              onClick={onBrandClick}
              title="回到總覽儀表"
            >
              <BrandMark size={34} />
              <span className="app-brand-title">利澤國小基金預算管理系統</span>
            </button>
          </div>

          <div className="app-header-tools">
            {deadlineReminder && (
              <div
                className="app-deadline-pill"
                title={`填報截止日：${yearMetaState.meta.deadline}`}
                style={{
                  color: deadlineReminder.color,
                  background: deadlineReminder.bg,
                  border: `1px solid ${deadlineReminder.border}`,
                }}
              >
                <span className="app-deadline-dot" style={{ background: deadlineReminder.dot }} aria-hidden="true" />
                <span>填報截止：{yearMetaState.meta.deadline}</span>
                <span>· {deadlineReminder.text}</span>
              </div>
            )}

            <div className="app-year-segmented" role="group" aria-label="切換會計年度">
              {displayYears.map((y) => {
                const active = year === y;
                return (
                  <button
                    key={y}
                    type="button"
                    className={`app-year-btn${active ? ' is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => setYear(y)}
                  >
                    {y}年度
                  </button>
                );
              })}
            </div>
          </div>

          <div className="app-header-right">
            {showInstallBtn && (
              <button
                type="button"
                className="app-pwa-btn"
                onClick={handleInstallClick}
                title="安裝至主畫面"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M7.2 2H8.8V8.6L11 6.4L12.1 7.5L8 11.6L3.9 7.5L5 6.4L7.2 8.6ZM2.5 12.5H13.5V14H2.5Z" />
                </svg>
                <span className="app-pwa-btn-text">安裝 App</span>
              </button>
            )}

            <div className="app-user-pill">
              <div className="app-user-avatar">
                {showPhoto ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoFailed(true)}
                  />
                ) : (
                  initial
                )}
              </div>
              <div className="app-user-meta">
                <span className="app-user-name">{profile?.name || user?.email}</span>
                <span className="app-user-role">
                  {profile?.isSuperAdmin ? '校級超管' : (profile?.role === 'admin' ? '管理者' : '填報人員')}
                </span>
              </div>
              <button
                type="button"
                className="app-logout-btn"
                onClick={logout}
                title="登出"
              >
                登出
              </button>
            </div>
          </div>
        </div>
      </header>

      <IosInstallGuideModal open={iosGuideOpen} onClose={() => setIosGuideOpen(false)} />
    </>
  );
}
