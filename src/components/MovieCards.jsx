import { getPosterUrl } from "../api/tmdb";

function MovieCards({
  movie: { title, vote_average, poster_path, release_date, original_language },
}) {
  return (
    <div className="movie-card">
      <img
        src={getPosterUrl(poster_path)}
        width="100%"
        height="100%"
        alt={`Poster of the ${title}`}
      />
      <div className="mt-4">
        <h3>{title}</h3>

        <div className="content">
          <div className="rating">
            <img
              src="/star.svg"
              width="100%"
              height="100%"
              alt="Rating of a moive"
            />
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
