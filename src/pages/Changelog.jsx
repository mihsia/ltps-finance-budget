import { useState } from 'react';
import { CHANGELOG } from '../lib/appInfo';
import { pageTitle, pageSubtitle, input } from '../styles';

// Soft entry backgrounds cycled by position (newest first) purely so
// consecutive releases are easy to tell apart at a glance while scanning —
// the version badge itself stays a fixed brand color for identity.
const ENTRY_BACKGROUNDS = ['#EFF6F3', '#FBF3E9', '#F3EEF8', '#EDF4F8', '#FBEFF0', '#F1F6EC'];

// No canEditModule check here on purpose — release notes are visible to
// every signed-in user regardless of their module permissions.
export default function Changelog() {
  const [query, setQuery] = useState('');
  const entries = [...CHANGELOG].reverse();
  const needle = query.trim().toLowerCase();
  const filtered = needle
    ? entries.filter((entry) => (
      `v${entry.version}`.toLowerCase().includes(needle)
      || entry.date.toLowerCase().includes(needle)
      || entry.notes.toLowerCase().includes(needle)
    ))
    : entries;

  return (
    <div>
      <h1 style={{ ...pageTitle, margin: '0 0 4px' }}>更新日誌</h1>
      <div style={pageSubtitle}>系統每次修正或新增功能的紀錄，由新到舊排列（共 {entries.length} 個版本）</div>

      <div className="doc-toolbar">
        <div style={{ fontSize: 12.5, fontWeight: 600, color: '#5C615C' }}>
          {needle ? `符合「${query.trim()}」共 ${filtered.length} 筆` : `目前版本：v${entries[0]?.version}（${entries[0]?.date}）`}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜尋版本號、日期或功能關鍵字…"
          aria-label="搜尋更新日誌"
          style={{ ...input, maxWidth: 280, minHeight: 36, fontSize: 13 }}
        />
      </div>

      {filtered.length === 0 ? (
        <div style={{ padding: 28, textAlign: 'center', color: '#7C7A72', fontSize: 13.5, maxWidth: 820, background: '#FFFFFF', borderRadius: 14, border: '1px solid #E5E1D8' }}>
          找不到符合條件的更新紀錄。
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 820 }}>
          {filtered.map((entry, i) => {
            const isLatest = !needle && i === 0;
            return (
              <div
                key={entry.version}
                className="changelog-card"
                style={{ background: ENTRY_BACKGROUNDS[i % ENTRY_BACKGROUNDS.length] }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '0 0 auto' }}>
                  <div
                    className="tabular-nums"
                    style={{
                      minWidth: 64, height: 38, padding: '0 12px', borderRadius: 10,
                      background: '#1F5F52', color: '#FFFFFF', display: 'inline-flex',
                      alignItems: 'center', justifyContent: 'center',
                      font: "800 14px Inter, sans-serif", letterSpacing: '0.2px',
                      boxShadow: '0 2px 6px rgba(31, 95, 82, 0.2)',
                    }}
                  >
                    v{entry.version}
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span className="tabular-nums" style={{ font: "600 12.5px Inter, 'Noto Sans TC', sans-serif", color: '#7C7A72' }}>
                      {entry.date}
                    </span>
                    {isLatest && (
                      <span style={{
                        padding: '2px 9px', borderRadius: 999,
                        background: 'rgba(31, 95, 82, 0.12)', color: '#1F5F52',
                        fontSize: 11, fontWeight: 700,
                      }}
                      >
                        最新版本
                      </span>
                    )}
                  </div>
                  <div style={{ font: "400 13.5px/1.85 'Noto Sans TC', sans-serif", color: '#3A3F3B' }}>{entry.notes}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
