import { useEffect, useState } from 'react';
import { Menu, Search } from 'lucide-react';
import Logo from './components/Logo';
import { useLocalStorage } from './hooks/useLocalStorage';
import { CATEGORIES, PLACES, PLACE_MAP } from './data/places';
import PlaceCard from './components/PlaceCard';
import DayPlanner from './components/DayPlanner';
import BottomNav from './components/BottomNav';
import RegionCarousel from './components/RegionCarousel';
import SettingsDrawer from './components/SettingsDrawer';
import { addDaysTo, formatWon, toDateString } from './utils/format';

const STORAGE_KEY = 'travel-planner-v1';

// 지역 선택 목록: '전체' + 데이터에 있는 지역 (데이터 파일은 건드리지 않음)
const REGIONS = ['전체', ...new Set(PLACES.map((p) => p.region))];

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
  const [region, setRegion] = useState('전체');
  const [query, setQuery] = useState('');
  const [view, setView] = useState('home'); // home | search | plan | expense
  const [menuOpen, setMenuOpen] = useState(false);
  const [themeMode, setThemeMode] = useLocalStorage('travel-planner-theme', 'auto'); // light | dark | auto

  // 모드에 따라 <html>에 data-theme 값을 붙입니다. auto는 기기 설정을 따릅니다.
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = themeMode === 'dark' || (themeMode === 'auto' && media.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    };
    apply();
    if (themeMode !== 'auto') return;
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [themeMode]);

  const index = Math.min(activeIndex, trip.days.length - 1);
  const activeDay = trip.days[index];

  // 지역 + 카테고리 + 검색어(이름·지역·설명)로 관광지 거르기
  const keyword = query.trim();
  const filteredPlaces = PLACES.filter(
    (p) =>
      (region === '전체' || p.region === region) &&
      (category === '전체' || p.category === category) &&
      (!keyword ||
        p.name.includes(keyword) ||
        p.region.includes(keyword) ||
        p.description.includes(keyword))
  );

  const totalBudget = trip.days.reduce((sum, day) => {
    const placeCost = day.placeIds.reduce((s, id) => s + (PLACE_MAP[id]?.cost ?? 0), 0);
    const expenseCost = day.expenses.reduce((s, e) => s + e.amount, 0);
    return sum + placeCost + expenseCost;
  }, 0);

  const activeDayTotal =
    activeDay.placeIds.reduce((s, id) => s + (PLACE_MAP[id]?.cost ?? 0), 0) +
    activeDay.expenses.reduce((s, e) => s + e.amount, 0);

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

  // 날짜 탭 + 추가/삭제 버튼 (홈·일정·경비 화면에서 공통 사용)
  const dayTabs = (
    <>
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
    </>
  );

  const viewTitle = { home: '날짜 선택', plan: '날짜별 일정', expense: '날짜별 경비' }[view];

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1><Logo size={36} /> 여행 플래너</h1>
          <p className="muted">관광지를 골라 날짜별 일정과 경비를 짜보세요.</p>
        </div>
        <button
          type="button"
          className="menu-btn"
          aria-label="메뉴 열기"
          onClick={() => setMenuOpen(true)}
        >
          <Menu size={22} aria-hidden="true" />
        </button>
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

      <SettingsDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        mode={themeMode}
        onModeChange={setThemeMode}
      />

      <main className="content">
        {view === 'home' && (
          <section className="panel">
            <h2>지역별 추천</h2>
            {dayTabs}
            <RegionCarousel
              places={PLACES}
              addedIds={activeDay.placeIds}
              onAdd={addPlace}
            />
          </section>
        )}

        {view === 'search' && (
          <section className="panel">
            <h2>관광지 검색</h2>
            {dayTabs}
            <div className="search-bar">
              <div className="search-input">
                <Search size={18} aria-hidden="true" />
                <input
                  type="search"
                  placeholder="관광지 이름이나 키워드"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="관광지 검색"
                />
              </div>
              <select value={region} onChange={(e) => setRegion(e.target.value)} aria-label="지역 선택">
                {REGIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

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

            {filteredPlaces.length === 0 ? (
              <p className="muted empty">조건에 맞는 관광지가 없어요. 검색어나 지역을 바꿔 보세요.</p>
            ) : (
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
            )}
            <p className="muted hint">카드의 '일정에 추가'는 선택한 날짜({index + 1}일차)에 담깁니다.</p>
          </section>
        )}

        {(view === 'plan' || view === 'expense') && (
          <section className="panel">
            <h2>{viewTitle}</h2>
            {dayTabs}

            {view === 'home' && (
              <div className="home-summary">
                <p>
                  <strong>{index + 1}일차</strong>에 관광지 {activeDay.placeIds.length}곳,
                  이날 합계 <strong>{formatWon(activeDayTotal)}</strong>
                </p>
                <p className="muted">하단 메뉴 '검색'에서 관광지를 고르고, '일정'과 '경비'에서 정리해 보세요.</p>
              </div>
            )}

            {view !== 'home' && (
              <DayPlanner
                view={view === 'expense' ? 'expense' : 'plan'}
                dayNumber={index + 1}
                date={addDaysTo(trip.startDate, index)}
                day={activeDay}
                onMove={movePlace}
                onRemovePlace={removePlace}
                onAddExpense={addExpense}
                onRemoveExpense={removeExpense}
              />
            )}

            {trip.days.length > 1 && (
              <button type="button" className="danger full" onClick={removeDay}>
                이 날짜 삭제
              </button>
            )}
          </section>
        )}
      </main>

      <BottomNav current={view} onChange={setView} />
    </div>
  );
}
