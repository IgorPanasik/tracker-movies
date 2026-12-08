import { useEffect } from "react";
import { useState } from "react";

function useDebounce(query) {
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [query]);
  return debouncedQuery;
}

export default useDebounce;
