import { formatWon } from '../utils/format';

export default function PlaceCard({ place, added, onAdd }) {
  return (
    <article className="place-card">
      <div className="place-emoji" aria-hidden="true">{place.emoji}</div>
      <div className="place-body">
        <span className="badge">{place.category}</span>
        <h3>{place.name}</h3>
        <p className="muted">{place.region} · 약 {place.time}</p>
        <p className="place-desc">{place.description}</p>
      </div>
      <div className="place-footer">
        <strong>{formatWon(place.cost)}</strong>
        <button type="button" onClick={() => onAdd(place.id)} disabled={added}>
          {added ? '담김 ✓' : '일정에 추가'}
        </button>
      </div>
    </article>
  );
}
