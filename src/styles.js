// Shared style objects aligned with the unified LTPS design language
// (ltps-account-hub / campus-patrol). Every module page inherits these tokens.
export const card = {
  background: '#FFFFFF',
  border: '1px solid #E5E1D8',
  borderRadius: 14,
  padding: 20,
  boxShadow: '0 1px 2px rgba(24, 32, 26, 0.04)',
};

export const statTile = {
  background: '#FFFFFF',
  border: '1px solid #E5E1D8',
  borderRadius: 14,
  padding: '16px 18px',
  boxShadow: '0 1px 2px rgba(24, 32, 26, 0.04)',
};

export const pageTitle = {
  font: "800 22px 'Noto Sans TC', sans-serif",
  color: '#1F2421',
  letterSpacing: '-0.015em',
  marginBottom: 4,
};

export const pageSubtitle = {
  font: "400 13.5px/1.6 'Noto Sans TC', sans-serif",
  color: '#7C7A72',
  marginBottom: 22,
};

export const sectionLabel = {
  font: "700 13.5px 'Noto Sans TC', sans-serif",
  color: '#1F2421',
  marginBottom: 10,
};

export const input = {
  width: '100%',
  minHeight: 40,
  padding: '9px 12px',
  border: '1px solid #D8D3C4',
  borderRadius: 10,
  font: "500 14px 'Inter', 'Noto Sans TC', sans-serif",
  color: '#1F2421',
  background: '#FFFFFF',
};

export const label = {
  font: "600 12.5px 'Noto Sans TC', sans-serif",
  color: '#454B45',
  display: 'block',
  marginBottom: 6,
};

export const btnPrimary = {
  background: '#1F5F52',
  color: '#FFFFFF',
  font: "700 13px 'Noto Sans TC', sans-serif",
  padding: '10px 18px',
  borderRadius: 10,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  boxShadow: '0 2px 6px rgba(31, 95, 82, 0.2)',
};

export const btnSecondary = {
  background: '#F3F0E8',
  color: '#3A3F3B',
  font: "700 13px 'Noto Sans TC', sans-serif",
  padding: '10px 18px',
  borderRadius: 10,
  cursor: 'pointer',
  border: '1px solid #E5E1D8',
};

export const btnDanger = {
  background: '#B5533E',
  color: '#FFFFFF',
  font: "700 13px 'Noto Sans TC', sans-serif",
  padding: '10px 18px',
  borderRadius: 10,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  boxShadow: '0 2px 6px rgba(181, 83, 62, 0.2)',
};

export const btnOutline = {
  background: '#FFFFFF',
  color: '#1F5F52',
  font: "700 13px 'Noto Sans TC', sans-serif",
  padding: '9px 16px',
  borderRadius: 10,
  cursor: 'pointer',
  border: '1px solid #CFE0D8',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
};

export const emptyState = {
  background: '#FAF8F4',
  border: '1px dashed #D8D3C4',
  borderRadius: 14,
  padding: 36,
  textAlign: 'center',
  maxWidth: 480,
};

export const deadlineBanner = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  background: '#FDF4E6',
  border: '1px solid #EBD4AE',
  color: '#8A5A1E',
  borderRadius: 12,
  padding: '11px 16px',
  font: "600 13px/1.6 'Noto Sans TC', sans-serif",
  maxWidth: 680,
  marginBottom: 20,
};

export const lockedBanner = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  background: '#F2F0EA',
  border: '1px solid #E5E1D8',
  color: '#5C615C',
  borderRadius: 12,
  padding: '11px 16px',
  font: "600 13px/1.6 'Noto Sans TC', sans-serif",
  maxWidth: 680,
  marginBottom: 20,
};

export const tableHeadRow = (cols) => ({
  display: 'grid',
  gridTemplateColumns: cols,
  padding: '12px 18px',
  background: '#FAF8F4',
  font: "700 12px 'Noto Sans TC', sans-serif",
  color: '#5C615C',
  borderBottom: '1px solid #E5E1D8',
});

export const tableRow = (cols) => ({
  display: 'grid',
  gridTemplateColumns: cols,
  padding: '13px 18px',
  borderTop: '1px solid #EEEBE2',
  font: "500 13.5px 'Noto Sans TC', sans-serif",
  color: '#1F2421',
  alignItems: 'center',
});

// Pins a wide table's last (操作/action) cell to the right edge of its
// horizontally-scrolling container, so the edit/停用/復原 buttons stay
// reachable without the user having to notice and scroll a table that's
// wider than its card — a module with many columns (e.g. 課後社團's 8)
// otherwise scrolls those buttons out of view with no visible hint that
// there's more to the right. The left-edge shadow is the usual "there's
// scrollable content under me" affordance for a sticky column; `background`
// must be passed explicitly (not inherited) since a sticky cell paints over
// whatever scrolls underneath it.
export const stickyActionCell = (background = '#FFFFFF') => ({
  position: 'sticky',
  right: 0,
  background,
  boxShadow: '-6px 0 6px -6px rgba(30, 36, 32, 0.15)',
});

export function badge(active, activeColor = '#1F5F52', activeBg = '#E8F2EE', inactiveColor = '#7C7A72', inactiveBg = '#EFECE5') {
  return {
    font: "700 11px 'Inter', 'Noto Sans TC', sans-serif",
    padding: '3px 9px',
    borderRadius: 999,
    background: active ? activeBg : inactiveBg,
    color: active ? activeColor : inactiveColor,
  };
}

export function chip(active) {
  return {
    padding: '6px 13px',
    borderRadius: 999,
    cursor: 'pointer',
    font: "600 12.5px 'Noto Sans TC', sans-serif",
    color: active ? '#FFFFFF' : '#454B45',
    background: active ? '#1F5F52' : '#FAF8F4',
    border: `1px solid ${active ? '#1F5F52' : '#E5E1D8'}`,
  };
}

export function progressBar(pct, color) {
  return {
    track: { height: 8, background: '#F0EEE6', borderRadius: 999, overflow: 'hidden' },
    fill: { height: '100%', width: `${pct}%`, background: color, borderRadius: 999, transition: 'width 0.35s ease' },
  };
}
