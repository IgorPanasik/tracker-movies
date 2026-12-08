import type { Movie } from "../types/tmdb";
import { getPosterUrl } from "../api/tmdb";

interface MovieCardsProps {
  movie: Movie;
}

function MovieCards({
  movie: { title, vote_average, poster_path, release_date, original_language },
}: MovieCardsProps) {
  return (
    <div className="movie-card">
      <img
        src={getPosterUrl(poster_path)}
        width={500}
        height={750}
        className="aspect-[2/3] object-cover"
        loading="lazy"
        decoding="async"
        alt={`Poster of ${title}`}
      />
      <div className="mt-4">
        <h3>{title}</h3>

        <div className="content">
          <div className="rating">
            <img src="/star.svg" alt="" />
            <p>{vote_average ? vote_average.toFixed(1) : "N/A"}</p>
          </div>
          <span>•</span>
          <p className="lang">{original_language}</p>
          <span>•</span>
          <p className="year">
            {release_date ? release_date.split("-")[0] : "N/A"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default MovieCards;
