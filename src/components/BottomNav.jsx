import { CalendarDays, Home, Search, Wallet } from 'lucide-react';

const ITEMS = [
  { id: 'home', label: '홈', Icon: Home },
  { id: 'search', label: '검색', Icon: Search },
  { id: 'plan', label: '일정', Icon: CalendarDays },
  { id: 'expense', label: '경비', Icon: Wallet },
];

// 화면 하단에 고정되는 메뉴. 선택된 메뉴는 메인 색으로 강조됩니다.
export default function BottomNav({ current, onChange }) {
  return (
    <nav className="bottom-nav" aria-label="하단 메뉴">
      {ITEMS.map(({ id, label, Icon }) => {
        const active = current === id;
        return (
          <button
            key={id}
            type="button"
            className={`nav-item ${active ? 'active' : ''}`}
            aria-current={active ? 'page' : undefined}
            onClick={() => onChange(id)}
          >
            <Icon size={22} aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
