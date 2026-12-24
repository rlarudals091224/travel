import { useState } from 'react';
import { ArrowDown, ArrowUp, MapPin, Trash2, X } from 'lucide-react';
import { PLACE_MAP } from '../data/places';
import { formatWon } from '../utils/format';
import { CATEGORY_ICONS } from '../utils/icons';

// view: 'plan'이면 일정 타임라인, 'expense'이면 경비 입력과 합계를 보여줍니다.
export default function DayPlanner({
  view,
  dayNumber,
  date,
  day,
  onMove,
  onRemovePlace,
  onAddExpense,
  onRemoveExpense,
}) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');

  const placeCost = day.placeIds.reduce((sum, id) => sum + (PLACE_MAP[id]?.cost ?? 0), 0);
  const expenseSum = day.expenses.reduce((sum, e) => sum + e.amount, 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const value = Number(amount);
    if (!name.trim() || !value || value < 0) return;
    onAddExpense({ name: name.trim(), amount: value });
    setName('');
    setAmount('');
  };

  if (view === 'plan') {
    return (
      <div className="day-planner">
        <h3>{dayNumber}일차 · {date}</h3>
        <h4>일정</h4>
        {day.placeIds.length === 0 ? (
          <p className="muted empty">검색 탭에서 관광지를 골라 일정에 추가해 보세요.</p>
        ) : (
          <ol className="timeline">
            {day.placeIds.map((id, i) => {
              const place = PLACE_MAP[id];
              if (!place) return null;
              const Icon = CATEGORY_ICONS[place.category] ?? MapPin;
              return (
                <li key={id} className="timeline-item">
                  <span className="order">{i + 1}</span>
                  <Icon size={20} className="timeline-icon" aria-hidden="true" />
                  <div className="timeline-body">
                    <strong>{place.name}</strong>
                    <small>{place.time} · {formatWon(place.cost)}</small>
                  </div>
                  <div className="timeline-actions">
                    <button type="button" aria-label="위로 이동" onClick={() => onMove(i, -1)} disabled={i === 0}>
                      <ArrowUp size={16} aria-hidden="true" />
                    </button>
                    <button type="button" aria-label="아래로 이동" onClick={() => onMove(i, 1)} disabled={i === day.placeIds.length - 1}>
                      <ArrowDown size={16} aria-hidden="true" />
                    </button>
                    <button type="button" className="danger" aria-label="일정에서 삭제" onClick={() => onRemovePlace(i)}>
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    );
  }

  return (
    <div className="day-planner">
      <h3>{dayNumber}일차 · {date}</h3>
      <h4>추가 경비</h4>
      <form className="expense-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="항목 (예: 점심, 교통비)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label="경비 항목"
        />
        <input
          type="number"
          min="0"
          placeholder="금액"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          aria-label="경비 금액"
        />
        <button type="submit" className="primary">추가</button>
      </form>

      {day.expenses.length > 0 && (
        <ul className="expense-list">
          {day.expenses.map((e) => (
            <li key={e.id}>
              <span>{e.name}</span>
              <span>{formatWon(e.amount)}</span>
              <button type="button" className="danger" aria-label={`${e.name} 삭제`} onClick={() => onRemoveExpense(e.id)}>
                <X size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="budget-summary">
        <div><span>관광지 비용</span><strong>{formatWon(placeCost)}</strong></div>
        <div><span>추가 경비</span><strong>{formatWon(expenseSum)}</strong></div>
        <div className="sum"><span>이날 합계</span><strong>{formatWon(placeCost + expenseSum)}</strong></div>
      </div>
    </div>
  );
}
