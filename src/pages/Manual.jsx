import { useState } from 'react';
import { MANUAL_SECTIONS, MANUAL_LAST_REVIEWED_VERSION } from '../lib/manualContent';
import { buildManualPdf } from '../lib/manualExport';
import { APP_VERSION, APP_UPDATED_AT } from '../lib/appInfo';
import {
  pageTitle, pageSubtitle, card, sectionLabel, btnPrimary, deadlineBanner, badge,
} from '../styles';

const noteStyle = {
  ...deadlineBanner,
  display: 'block',
  marginBottom: 14,
  font: "500 13px/1.8 'Noto Sans TC', sans-serif",
};

function Block({ block }) {
  if (block.type === 'p') {
    return <p style={{ font: "400 14px/1.85 'Noto Sans TC', sans-serif", color: '#3A3F3B', margin: '0 0 12px' }}>{block.text}</p>;
  }
  if (block.type === 'steps') {
    return (
      <ol style={{
        margin: '12px 0 16px', padding: '14px 20px 14px 36px',
        background: '#FFFFFF', border: '1px solid #E5E1D8', borderRadius: 12,
        font: "400 13.5px/1.8 'Noto Sans TC', sans-serif", color: '#3A3F3B',
      }}
      >
        {block.items.map((item) => <li key={item} style={{ marginBottom: 6 }}>{item}</li>)}
      </ol>
    );
  }
  if (block.type === 'note') {
    return <div style={noteStyle}>💡 {block.text}</div>;
  }
  if (block.type === 'image') {
    return (
      <figure style={{ margin: '12px 0 20px' }}>
        <img
          src={block.src}
          alt={block.alt}
          style={{
            width: '100%', maxWidth: 780, borderRadius: 12,
            border: '1px solid #E5E1D8', display: 'block',
            boxShadow: '0 2px 10px rgba(24, 32, 26, 0.05)',
          }}
          loading="lazy"
        />
        {block.caption && (
          <figcaption style={{ font: "400 12px 'Noto Sans TC', sans-serif", color: '#7C7A72', marginTop: 8 }}>
            {block.caption}
          </figcaption>
        )}
      </figure>
    );
  }
  return null;
}

// No canEditModule check here on purpose — like 更新日誌, this is reference
// material visible to every signed-in user regardless of module permissions.
// Admin-only content (帳號管理) stays in the same manual but is flagged with
// a badge/note instead of being hidden, so any user can see what a module
// does and who to ask for it.
export default function Manual() {
  const [generating, setGenerating] = useState(false);
  const isStale = MANUAL_LAST_REVIEWED_VERSION !== APP_VERSION;

  const downloadPdf = async () => {
    if (generating) return;
    setGenerating(true);
    try {
      const doc = await buildManualPdf();
      doc.save(`利澤國小基金預算管理系統操作手冊_v${APP_VERSION}.pdf`);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div style={{ maxWidth: 840 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginBottom: 20 }}>
        <div>
          <h1 style={{ ...pageTitle, margin: '0 0 4px' }}>操作手冊</h1>
          <div style={{ ...pageSubtitle, marginBottom: 0 }}>適用系統版本 v{APP_VERSION} · {APP_UPDATED_AT}</div>
        </div>
        <button
          type="button"
          style={{ ...btnPrimary, opacity: generating ? 0.6 : 1, cursor: generating ? 'default' : 'pointer' }}
          onClick={downloadPdf}
          disabled={generating}
        >
          {generating ? '產生中…' : '⬇ 下載 PDF 手冊'}
        </button>
      </div>

      {isStale && (
        <div style={noteStyle}>
          ⚠ 本手冊內容最後確認對應版本為 v{MANUAL_LAST_REVIEWED_VERSION}，系統目前已更新至 v{APP_VERSION}，部分新功能可能尚未收錄，請一併參考左側選單的「更新日誌」。
        </div>
      )}

      <div style={{ ...card, marginBottom: 28, maxWidth: 560 }}>
        <div style={sectionLabel}>目錄</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {MANUAL_SECTIONS.map((section) => (
            <a
              key={section.id}
              href={`#manual-${section.id}`}
              style={{
                font: "600 13.5px 'Noto Sans TC', sans-serif", color: '#1F5F52',
                textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
              }}
            >
              <span>{section.title}</span>
              {section.adminOnly && <span style={badge(true, '#8F2D47', '#F6E8EC')}>管理者專屬</span>}
            </a>
          ))}
        </div>
      </div>

      <div>
        {MANUAL_SECTIONS.map((section) => (
          <section
            key={section.id}
            id={`manual-${section.id}`}
            style={{
              scrollMarginTop: 84,
              marginBottom: 32,
              paddingBottom: 26,
              borderBottom: '1px solid #E5E1D8',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, font: "800 17px 'Noto Sans TC', sans-serif", color: '#1F2421' }}>{section.title}</h2>
              {section.adminOnly && <span style={badge(true, '#8F2D47', '#F6E8EC')}>管理者專屬</span>}
            </div>
            {section.blocks.map((block, i) => <Block key={i} block={block} />)}
          </section>
        ))}
      </div>
    </div>
  );
}
