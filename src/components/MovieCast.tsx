import { getPosterUrl } from "../api/tmdb";
import type { CastMember } from "../types/tmdb";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

interface MovieCastProps {
  cast: CastMember[];
}

function MovieCast({ cast }: MovieCastProps) {
  if (cast.length === 0) return null;

  return (
    <section className="mt-12">
      <h2>Cast</h2>
      <ul className="cast-list">
        {cast.slice(0, 8).map((actor) => (
          <li key={actor.id} className="cast-card">
            {actor.profile_path ? (
              <img
                src={getPosterUrl(actor.profile_path, "w185")}
                width={56}
                height={56}
                alt={`Photo of ${actor.name}`}
                loading="lazy"
                decoding="async"
                className="cast-card__avatar"
              />
            ) : (
              <div aria-hidden="true" className="cast-card__avatar--empty">
                {getInitials(actor.name)}
              </div>
            )}
            <div className="cast-card__info">
              <p className="cast-card__name">{actor.name}</p>
              <p className="cast-card__role">{actor.character}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default MovieCast;
