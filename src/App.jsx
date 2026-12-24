import { useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { CATEGORIES, PLACES, PLACE_MAP } from './data/places';
import PlaceCard from './components/PlaceCard';
import DayPlanner from './components/DayPlanner';
import { addDaysTo, formatWon, toDateString } from './utils/format';

const STORAGE_KEY = 'travel-planner-v1';

const makeId = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const createDay = () => ({ id: makeId(), placeIds: [], expenses: [] });
const createTrip = () => ({
  title: '나의 여행',
  startDate: toDateString(new Date()),
  days: [createDay()],
});

export default function App() {
  const [trip, setTrip] = useLocalStorage(STORAGE_KEY, createTrip());
  const [activeIndex, setActiveIndex] = useState(0);
  const [category, setCategory] = useState('전체');

  const index = Math.min(activeIndex, trip.days.length - 1);
  const activeDay = trip.days[index];

  const filteredPlaces =
    category === '전체' ? PLACES : PLACES.filter((p) => p.category === category);

  const totalBudget = trip.days.reduce((sum, day) => {
    const placeCost = day.placeIds.reduce((s, id) => s + (PLACE_MAP[id]?.cost ?? 0), 0);
    const expenseCost = day.expenses.reduce((s, e) => s + e.amount, 0);
    return sum + placeCost + expenseCost;
  }, 0);

  // ----- 여행 정보 -----
  const updateTrip = (patch) => setTrip((prev) => ({ ...prev, ...patch }));

  // ----- 날짜(일차) 관리 -----
  const addDay = () => {
    setTrip((prev) => ({ ...prev, days: [...prev.days, createDay()] }));
    setActiveIndex(trip.days.length);
  };

  const removeDay = () => {
    if (trip.days.length <= 1) return;
    if (!window.confirm(`${index + 1}일차 일정을 삭제할까요?`)) return;
    setTrip((prev) => ({ ...prev, days: prev.days.filter((_, i) => i !== index) }));
    setActiveIndex(Math.max(0, index - 1));
  };

  // ----- 현재 날짜의 일정·경비 변경 -----
  const updateActiveDay = (fn) =>
    setTrip((prev) => ({
      ...prev,
      days: prev.days.map((d, i) => (i === index ? fn(d) : d)),
    }));

  const addPlace = (placeId) =>
    updateActiveDay((d) =>
      d.placeIds.includes(placeId) ? d : { ...d, placeIds: [...d.placeIds, placeId] }
    );

  const removePlace = (position) =>
    updateActiveDay((d) => ({
      ...d,
      placeIds: d.placeIds.filter((_, i) => i !== position),
    }));

  const movePlace = (position, direction) =>
    updateActiveDay((d) => {
      const target = position + direction;
      if (target < 0 || target >= d.placeIds.length) return d;
      const ids = [...d.placeIds];
      [ids[position], ids[target]] = [ids[target], ids[position]];
      return { ...d, placeIds: ids };
    });

  const addExpense = (expense) =>
    updateActiveDay((d) => ({ ...d, expenses: [...d.expenses, { id: makeId(), ...expense }] }));

  const removeExpense = (expenseId) =>
    updateActiveDay((d) => ({ ...d, expenses: d.expenses.filter((e) => e.id !== expenseId) }));

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>🧳 여행 플래너</h1>
          <p className="muted">관광지를 골라 날짜별 일정과 경비를 짜보세요.</p>
        </div>
        <div className="trip-settings">
          <input
            type="text"
            value={trip.title}
            onChange={(e) => updateTrip({ title: e.target.value })}
            aria-label="여행 이름"
          />
          <input
            type="date"
            value={trip.startDate}
            onChange={(e) => updateTrip({ startDate: e.target.value })}
            aria-label="여행 시작일"
          />
          <div className="total">
            총 예상 경비 <strong>{formatWon(totalBudget)}</strong>
          </div>
        </div>
      </header>

      <main className="layout">
        <section className="panel">
          <h2>관광지 둘러보기</h2>
          <div className="chips">
            {['전체', ...CATEGORIES].map((c) => (
              <button
                key={c}
                type="button"
                className={`chip ${category === c ? 'active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="place-grid">
            {filteredPlaces.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                added={activeDay.placeIds.includes(place.id)}
                onAdd={addPlace}
              />
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>날짜별 일정</h2>
          <div className="day-tabs">
            {trip.days.map((d, i) => (
              <button
                key={d.id}
                type="button"
                className={`chip ${i === index ? 'active' : ''}`}
                onClick={() => setActiveIndex(i)}
              >
                {i + 1}일차
                <small>{addDaysTo(trip.startDate, i).slice(5)}</small>
              </button>
            ))}
            <button type="button" className="chip add" onClick={addDay}>+ 날짜 추가</button>
          </div>

          <DayPlanner
            dayNumber={index + 1}
            date={addDaysTo(trip.startDate, index)}
            day={activeDay}
            onMove={movePlace}
            onRemovePlace={removePlace}
            onAddExpense={addExpense}
            onRemoveExpense={removeExpense}
          />

          {trip.days.length > 1 && (
            <button type="button" className="danger full" onClick={removeDay}>
              이 날짜 삭제
            </button>
          )}
        </section>
      </main>
    </div>
  );
}
