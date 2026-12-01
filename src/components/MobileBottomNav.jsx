import { icons } from '../lib/nav';

const PRIMARY_TABS = [
  { key: 'dashboard', label: '總覽', icon: 'grid' },
  { key: 'basic', label: '基本', icon: 'school' },
  { key: 'budget', label: '歲入出', icon: 'coin' },
  { key: 'report', label: '報表', icon: 'download' },
];

export default function MobileBottomNav({ nav, setNav, onOpenMenu }) {
  const isPrimary = PRIMARY_TABS.some((t) => t.key === nav);

  return (
    <nav className="app-bottom-nav" aria-label="行動端快速導覽">
      {PRIMARY_TABS.map((tab) => {
        const active = nav === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            className={`app-bottom-tab${active ? ' is-active' : ''}`}
            aria-current={active ? 'page' : undefined}
            onClick={() => setNav(tab.key)}
          >
            <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d={icons[tab.icon]} />
            </svg>
            <span>{tab.label}</span>
          </button>
        );
      })}
      <button
        type="button"
        className={`app-bottom-tab${!isPrimary ? ' is-active' : ''}`}
        onClick={onOpenMenu}
        aria-label="開啟完整功能選單"
      >
        <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M1.5 3H14.5V4.5H1.5ZM1.5 7.25H14.5V8.75H1.5ZM1.5 11.5H14.5V13H1.5Z" />
        </svg>
        <span>全部模組</span>
      </button>
    </nav>
  );
}
