import { Link } from '@tanstack/react-router';

export function NotFoundPage() {
  return (
    <>
      <h1>404 — Page not found</h1>
      <Link to="/">Back to catalog</Link>
    </>
  );
}
