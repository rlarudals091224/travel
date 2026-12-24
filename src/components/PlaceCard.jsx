import { Check, Clock, MapPin, Plus } from 'lucide-react';
import { formatWon } from '../utils/format';
import { CATEGORY_ICONS } from '../utils/icons';

export default function PlaceCard({ place, added, onAdd }) {
  const Icon = CATEGORY_ICONS[place.category] ?? MapPin;

  return (
    <article className="place-card">
      <div className="place-icon" aria-hidden="true">
        <Icon size={24} />
      </div>
      <div className="place-body">
        <span className="badge">{place.category}</span>
        <h3>{place.name}</h3>
        <p className="muted meta">
          <MapPin size={14} aria-hidden="true" /> {place.region}
          <Clock size={14} aria-hidden="true" /> 약 {place.time}
        </p>
        <p className="place-desc">{place.description}</p>
      </div>
      <div className="place-footer">
        <strong>{formatWon(place.cost)}</strong>
        <button type="button" className="primary" onClick={() => onAdd(place.id)} disabled={added}>
          {added ? <><Check size={16} aria-hidden="true" /> 담김</> : <><Plus size={16} aria-hidden="true" /> 일정에 추가</>}
        </button>
      </div>
    </article>
  );
}
