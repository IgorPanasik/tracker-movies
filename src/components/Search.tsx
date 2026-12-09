import { MAX_QUERY_LENGTH } from "../constants";

interface SearchProps {
  searchTerm: string;
  setSearchTerm: (query: string) => void;
}

const Search = ({ searchTerm, setSearchTerm }: SearchProps) => {
  return (
    <div className="search">
      <div>
        <img src="/search.svg" alt="" />

        <input
          type="search"
          name="search"
          aria-label="Search movies"
          placeholder="Search through thousands of movies... "
          value={searchTerm}
          maxLength={MAX_QUERY_LENGTH}
          autoComplete="off"
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
    </div>
  );
};

export default Search;
