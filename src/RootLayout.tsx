import { Link, Outlet } from '@tanstack/react-router';

export function RootLayout() {
  return (
    <>
      <nav>
        <Link to="/" search={{ page: 1 }}>
          Catalog
        </Link>
        <Link to="/about">About</Link>
      </nav>
      <Outlet></Outlet>
    </>
  );
}
