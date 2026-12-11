import { Link, useLocation } from 'react-router-dom';

// path="*": any address that matches no other route.
function NotFound() {
  const { pathname } = useLocation();
  return (
    <section className="hero">
      <p className="eyebrow">Error 404</p>
      <h1>Page not found</h1>
      <p className="lead">There is nothing at <code>{pathname}</code>.</p>
      <div className="actions">
        <Link to="/" className="button">Back to Home</Link>
      </div>
    </section>
  );
}

export default NotFound;
