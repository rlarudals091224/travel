import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Check, Clock, Plus } from 'lucide-react';
import { formatWon } from '../utils/format';
import { CATEGORY_ICONS } from '../utils/icons';

// 지역별 추천 관광지를 마우스 드래그(또는 터치 스와이프)로 넘겨 보는 슬라이드
export default function RegionCarousel({ places, addedIds, onAdd }) {
  const regions = [...new Set(places.map((p) => p.region))];
  const [region, setRegion] = useState(regions[0]);
  const [dragging, setDragging] = useState(false);
  const trackRef = useRef(null);
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false });

  const list = places.filter((p) => p.region === region);

  // 마우스 드래그 시작 (터치는 브라우저 기본 스와이프를 그대로 사용)
  const handlePointerDown = (e) => {
    if (e.pointerType !== 'mouse') return;
    drag.current = {
      active: true,
      startX: e.clientX,
      startScroll: trackRef.current.scrollLeft,
      moved: false,
    };
    setDragging(true);
  };

  const handlePointerMove = (e) => {
    const d = drag.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 5) d.moved = true;
    trackRef.current.scrollLeft = d.startScroll - dx;
  };

  // 손을 떼면 가장 가까운 슬라이드 위치로 부드럽게 맞춥니다.
  const endDrag = () => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    setDragging(false);

    const track = trackRef.current;
    const slides = Array.from(track.children);
    let best = slides[0];
    slides.forEach((slide) => {
      if (Math.abs(slide.offsetLeft - track.scrollLeft) < Math.abs(best.offsetLeft - track.scrollLeft)) {
        best = slide;
      }
    });
    track.scrollTo({ left: best.offsetLeft, behavior: 'smooth' });
  };

  // 드래그한 직후에는 카드의 '추가' 버튼이 잘못 눌리지 않도록 클릭을 막습니다.
  const handleClickCapture = (e) => {
    if (drag.current.moved) {
      e.stopPropagation();
      e.preventDefault();
      drag.current.moved = false;
    }
  };

  // 화살표 버튼으로 한 장씩 넘기기 (마우스 드래그가 어려운 경우용)
  const step = (direction) => {
    const track = trackRef.current;
    const width = track.children[0]?.offsetWidth ?? 260;
    track.scrollBy({ left: direction * (width + 12), behavior: 'smooth' });
  };

  return (
    <div className="carousel">
      <div className="chips">
        {regions.map((r) => (
          <button
            key={r}
            type="button"
            className={`chip ${region === r ? 'active' : ''}`}
            onClick={() => {
              setRegion(r);
              trackRef.current.scrollTo({ left: 0 });
            }}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="carousel-head">
        <h3>{region} 추천 관광지</h3>
        <div className="carousel-nav">
          <button type="button" aria-label="이전 관광지" onClick={() => step(-1)}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button type="button" aria-label="다음 관광지" onClick={() => step(1)}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className={`carousel-track ${dragging ? 'is-dragging' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={handleClickCapture}
      >
        {list.map((place) => {
          const Icon = CATEGORY_ICONS[place.category] ?? CATEGORY_ICONS['역사'];
          const added = addedIds.includes(place.id);
          return (
            <article key={place.id} className="carousel-slide">
              {/* 사진 자리: 실제 이미지를 넣기 전까지 카테고리 아이콘으로 대신합니다 */}
              <div className="slide-cover" aria-hidden="true">
                <Icon size={44} />
                <span className="slide-cost">{formatWon(place.cost)}</span>
              </div>
              <div className="slide-body">
                <span className="badge">{place.category}</span>
                <h3>{place.name}</h3>
                <p className="muted"><Clock size={14} aria-hidden="true" /> 약 {place.time}</p>
                <p className="place-desc">{place.description}</p>
                <button
                  type="button"
                  className={added ? '' : 'primary'}
                  onClick={() => onAdd(place.id)}
                  disabled={added}
                >
                  {added ? <><Check size={16} aria-hidden="true" /> 담김</> : <><Plus size={16} aria-hidden="true" /> 일정에 추가</>}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
