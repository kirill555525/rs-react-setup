import { Link } from '@tanstack/react-router';

export function NotFoundPage() {
  return (
    <>
      <h1>404 — Page not found</h1>
      <Link to="/" search={{ page: 1 }}>
        Back to catalog
      </Link>
    </>
  );
}
