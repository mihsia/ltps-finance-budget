import { navGroups, icons } from '../lib/nav';
import { APP_UPDATED_AT, APP_VERSION } from '../lib/appInfo';
import { ACCOUNT_HUB_URL } from '../firebase';
import BrandMark from './BrandMark';

export default function Sidebar({
  nav,
  setNav,
  open = false,
  onClose,
  userName = '',
  userRoleLabel = '',
  onLogout,
}) {
  const select = (key) => {
    setNav(key);
    if (onClose) onClose();
  };

  return (
    <aside className={`app-sidebar${open ? ' is-open' : ''}`} aria-label="主導覽選單">
      <div className="app-sidebar-drawer-head">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
            <BrandMark size={30} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: '#1F2421', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                基金預算管理系統
              </div>
              <div style={{ fontSize: 11, color: '#7C7A72' }}>利澤國小校務系統</div>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉選單"
              style={{
                width: 32, height: 32, borderRadius: 8, background: '#F5F3EE',
                border: '1px solid #E5E1D8', color: '#454B45', fontSize: 14, fontWeight: 700,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none',
              }}
            >
              ✕
            </button>
          )}
        </div>
        {userName && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
            padding: '8px 10px', borderRadius: 10, background: '#FAF8F4', border: '1px solid #E5E1D8',
          }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1F2421', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {userName}
              </div>
              {userRoleLabel && (
                <div style={{ fontSize: 11, color: '#7C7A72' }}>{userRoleLabel}</div>
              )}
            </div>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="app-logout-btn"
              >
                登出
              </button>
            )}
          </div>
        )}
      </div>

      <div className="app-sidebar-scroll">
        {navGroups.map((grp) => (
          <div key={grp.label} className="app-nav-group">
            <div className="app-nav-group-label">{grp.label}</div>
            <div className="app-nav-list">
              {grp.items.map((it) => {
                const active = nav === it.key;
                return (
                  <button
                    key={it.key}
                    type="button"
                    onClick={() => select(it.key)}
                    className={`app-nav-item${active ? ' is-active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    style={{ '--nav-soft': it.soft, '--nav-ink': it.ink }}
                  >
                    <span className="app-nav-chip" aria-hidden="true">
                      <svg width="15" height="15" viewBox="0 0 16 16" fill={active ? '#FFFFFF' : it.ink}>
                        <path d={icons[it.icon]} />
                      </svg>
                    </span>
                    <span>{it.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="app-nav-group" style={{ paddingTop: 10, borderTop: '1px solid #EAE6DC' }}>
          <div className="app-nav-group-label">快速連結</div>
          <div className="app-nav-list">
            <a
              href="/board"
              target="_blank"
              rel="noopener noreferrer"
              className="app-nav-item"
              style={{ '--nav-soft': '#E6F2EE', '--nav-ink': '#1F5F52' }}
            >
              <span className="app-nav-chip" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="#1F5F52">
                  <path d={icons.grid} />
                </svg>
              </span>
              <span>校長儀表板</span>
              <span className="app-nav-external-badge" aria-hidden="true">↗</span>
            </a>
            <a
              href={ACCOUNT_HUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="app-nav-item"
              style={{ '--nav-soft': '#EEF0F7', '--nav-ink': '#364480' }}
            >
              <span className="app-nav-chip" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="#364480">
                  <path d={icons.user} />
                </svg>
              </span>
              <span>校級帳號中心</span>
              <span className="app-nav-external-badge" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => select('changelog')}
        className="app-sidebar-footer"
        title="檢視系統更新日誌"
      >
        <span style={{ fontWeight: 700 }}>系統版本 v{APP_VERSION}</span>
        <span className="tabular-nums">{APP_UPDATED_AT}</span>
      </button>
    </aside>
  );
}
