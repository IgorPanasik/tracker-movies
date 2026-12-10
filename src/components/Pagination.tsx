import { Link, useSearchParams } from "react-router";

interface PaginationProps {
  page: number;
  totalPages: number;
}

function getPageItems(
  page: number,
  totalPages: number,
): Array<number | "ellipsis"> {
  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((item) => item >= 1 && item <= totalPages)
    .sort((a, b) => a - b);

  return pages.reduce<Array<number | "ellipsis">>((items, item, index) => {
    const previous = pages[index - 1];
    if (index > 0 && item - previous > 1) items.push("ellipsis");
    items.push(item);
    return items;
  }, []);
}

function Pagination({ page, totalPages }: PaginationProps) {
  const [searchParams] = useSearchParams();

  const getHref = (nextPage: number) => {
    const params = new URLSearchParams(searchParams);

    if (nextPage === 1) params.delete("page");
    else params.set("page", String(nextPage));

    const search = params.toString();
    return search ? `/?${search}` : "/";
  };

  const items = getPageItems(page, totalPages);

  return (
    <nav className="pagination" aria-label="Pagination">
      {page > 1 ? (
        <Link
          to={getHref(page - 1)}
          className="pagination__link"
          aria-label="Previous page"
        >
          ←
        </Link>
      ) : (
        <span
          aria-hidden="true"
          className="pagination__link pagination__link--disabled"
        >
          ←
        </span>
      )}

      <ol className="pagination__list">
        {items.map((item, index) =>
          item === "ellipsis" ? (
            <li
              key={`ellipsis-${index}`}
              aria-hidden="true"
              className="pagination__ellipsis"
            >
              …
            </li>
          ) : (
            <li key={item}>
              {item === page ? (
                <span
                  aria-current="page"
                  className="pagination__link pagination__link--current"
                >
                  {item}
                </span>
              ) : (
                <Link
                  to={getHref(item)}
                  className="pagination__link"
                  aria-label={`Go to page ${item}`}
                >
                  {item}
                </Link>
              )}
            </li>
          ),
        )}
      </ol>

      {page < totalPages ? (
        <Link
          to={getHref(page + 1)}
          className="pagination__link"
          aria-label="Next page"
        >
          →
        </Link>
      ) : (
        <span
          aria-hidden="true"
          className="pagination__link pagination__link--disabled"
        >
          →
        </span>
      )}
    </nav>
  );
}

export default Pagination;
