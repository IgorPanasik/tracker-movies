import { Link } from "react-router";

interface MovieStatusProps {
  code?: string;
  title: string;
  text: string;
  from: string;
}

function MovieStatus({ code, title, text, from }: MovieStatusProps) {
  return (
    <section className="page-state">
      {code && <p className="page-state__code">{code}</p>}
      <h1>{title}</h1>
      <p className="page-state__text">{text}</p>
      <div className="page-state__actions">
        <Link to={from} className="button button--primary">
          Back to movies
        </Link>
      </div>
    </section>
  );
}

export default MovieStatus;
