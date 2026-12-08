const API_BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const API_OPTIONS = {
  method: "GET",
  headers: {
    accept: "application/json",
    authorization: `Bearer ${API_KEY}`,
  },
};

export const fetchMovies = async (query, signal) => {
  const endpoint = query
    ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
    : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;

  const response = await fetch(endpoint, { ...API_OPTIONS, signal });

  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

  const data = await response.json();
  return data.results ?? [];
};

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

export function getPosterUrl(path, size = "w500") {
  return path ? `${IMAGE_BASE_URL}/${size}${path}` : "/no-movie.png";
}
