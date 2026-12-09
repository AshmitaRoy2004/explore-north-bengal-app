import { Heart, MapPin, Clock, ArrowRight, ImageOff } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Destination } from '../data/types';
import { isFavorite, toggleFavorite } from '../lib/storage';

const TAG_COLORS: Record<string, string> = {
  Mountains: 'bg-mountain-100 text-mountain-600',
  Forests: 'bg-forest-100 text-forest-600',
  Wildlife: 'bg-amber-100 text-amber-700',
  'Tea Gardens': 'bg-emerald-100 text-emerald-700',
  Rivers: 'bg-sky-100 text-sky-700',
  Waterfalls: 'bg-cyan-100 text-cyan-700',
  Adventure: 'bg-orange-100 text-orange-700',
  Trekking: 'bg-rose-100 text-rose-700',
  Photography: 'bg-violet-100 text-violet-700',
  'Peaceful Getaways': 'bg-sage-100 text-forest-600',
};

export function DestinationCard({ d }: { d: Destination }) {
  const [imgError, setImgError] = useState(false);
  const [fav, setFav] = useState(() => isFavorite(d.id));

  const onFav = () => {
    const { list, isFav } = toggleFavorite({ id: d.id, name: d.name, district: d.district, image: d.image, addedAt: Date.now() });
    setFav(isFav);
  };

  return (
    <article className="clay group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-glass-lg">
      <div className="relative h-52 overflow-hidden">
        {imgError ? (
          <div className="grid h-full w-full place-items-center bg-gradient-to-br from-forest-100 to-sage-200 text-forest-400">
            <ImageOff className="h-8 w-8" />
          </div>
        ) : (
          <img
            src={d.image}
            alt={d.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-forest-700 backdrop-blur">
          {d.category}
        </span>
        {d.offbeat && (
          <span className="absolute right-3 top-3 rounded-full bg-forest-600 px-3 py-1 text-[11px] font-bold text-white shadow">
            Hidden Gem
          </span>
        )}
        <button
          onClick={onFav}
          aria-label={fav ? 'Remove from favourites' : 'Add to favourites'}
          className={`absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full backdrop-blur transition-all hover:scale-110 ${
            fav ? 'bg-rose-500 text-white' : 'bg-white/85 text-charcoal/60 hover:text-rose-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${fav ? 'fill-current' : ''}`} />
        </button>
        <span className="pointer-events-none absolute bottom-3 left-3 translate-y-2 rounded-full bg-sage-300 px-3 py-1 text-[11px] font-bold text-forest-800 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          Explore →
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <div>
          <h3 className="font-display text-xl font-bold text-charcoal">{d.name}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-mountain-500">
            <MapPin className="h-3.5 w-3.5" /> {d.district} · {d.area}
          </p>
        </div>
        <p className="line-clamp-2 flex-1 text-sm leading-relaxed text-charcoal/70">{d.shortDescription}</p>
        <div className="flex flex-wrap gap-1.5">
          {d.tags.slice(0, 3).map((t) => (
            <span key={t} className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-clay-sm ${TAG_COLORS[t] ?? 'bg-forest-100 text-forest-600'}`}>
              {t}
            </span>
          ))}
        </div>
        <p className="flex items-center gap-1.5 border-t border-forest-50 pt-3 text-xs text-charcoal/60">
          <Clock className="h-3.5 w-3.5 text-sage-500" /> Best: {d.bestTime}
        </p>
        <Link
          to={`/destination/${d.id}`}
          className="btn-primary mt-1 w-full !py-2.5 text-sm"
        >
          View Details <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
