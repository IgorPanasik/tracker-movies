import { Link } from "react-router";

const NotFoundPage = () => {
  return (
    <section className="page-state">
      <p className="page-state__code">404</p>
      <h1>Page not found</h1>
      <p className="page-state__text">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="page-state__actions">
        <Link to="/" className="button button--primary">
          Back to movies
        </Link>
      </div>
    </section>
  );
};

export default NotFoundPage;
