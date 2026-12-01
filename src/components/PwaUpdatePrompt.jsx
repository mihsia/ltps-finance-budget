import { useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import { btnPrimary } from '../styles';

/**
 * Surfaces a new service-worker version as a dismissible-only-by-action
 * toast instead of reloading automatically (registerType: 'prompt' in
 * vite.config.js) — this app has multi-user, per-year-locked forms, so a
 * background reload mid-edit would be actively harmful.
 */
export default function PwaUpdatePrompt() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [updateSW, setUpdateSW] = useState(null);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    const update = registerSW({ onNeedRefresh: () => setNeedRefresh(true) });
    setUpdateSW(() => update);
  }, []);

  if (!needRefresh) return null;

  return (
    <div className="app-pwa-toast" role="status" aria-live="polite">
      <span>有新版本可用</span>
      <button
        type="button"
        className="app-pwa-toast-btn"
        onClick={() => updateSW?.(true)}
      >
        立即更新
      </button>
    </div>
  );
}

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="app-offline-bar" role="status">
      目前處於離線狀態：可檢視已快取資料，請恢復網路連線後再儲存異動。
    </div>
  );
}

export function IosInstallGuideModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      className="app-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="安裝到主畫面說明"
      onClick={onClose}
    >
      <div className="app-modal" onClick={(e) => e.stopPropagation()}>
        <div className="app-modal-header">
          <strong style={{ fontSize: 15, color: '#1F2421' }}>安裝至 iPhone / iPad 主畫面</strong>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉"
            style={{
              width: 30, height: 30, borderRadius: 8, background: '#F5F3EE',
              border: '1px solid #E5E1D8', color: '#454B45', fontSize: 13, fontWeight: 700,
            }}
          >
            ✕
          </button>
        </div>
        <div className="app-modal-body">
          <ol style={{ margin: 0, paddingLeft: 20 }}>
            <li>請確認使用 <strong>Safari</strong> 瀏覽器開啟本頁。</li>
            <li>點選畫面下方工具列的 <strong>「分享」</strong> 按鈕（方框向上箭頭）。</li>
            <li>向下滑動選單，點選 <strong>「加入主畫面」</strong>。</li>
            <li>點選右上角 <strong>「新增」</strong>，即可像原生 App 一樣從桌面快速開啟！</li>
          </ol>
        </div>
        <div className="app-modal-footer">
          <button type="button" style={btnPrimary} onClick={onClose}>
            我知道了
          </button>
        </div>
      </div>
    </div>
  );
}
