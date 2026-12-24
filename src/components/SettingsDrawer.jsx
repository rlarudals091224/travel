import { Monitor, Moon, Sun, X } from 'lucide-react';

const MODES = [
  { id: 'light', label: '밝은 모드', Icon: Sun },
  { id: 'dark', label: '다크 모드', Icon: Moon },
  { id: 'auto', label: '자동 모드', Icon: Monitor },
];

// 햄버거 버튼을 누르면 오른쪽에서 열리는 설정 메뉴
export default function SettingsDrawer({ open, onClose, mode, onModeChange }) {
  if (!open) return null;

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="설정"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-head">
          <h2>설정</h2>
          <button type="button" aria-label="설정 닫기" onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <h4>화면 모드</h4>
        <div className="mode-list">
          {MODES.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`mode-btn ${mode === id ? 'active' : ''}`}
              aria-pressed={mode === id}
              onClick={() => onModeChange(id)}
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <p className="muted hint">자동 모드는 기기의 밝기 설정을 따라갑니다.</p>
      </aside>
    </div>
  );
}
