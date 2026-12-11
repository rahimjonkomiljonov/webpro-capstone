import { useEffect, useRef } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { profile } from './data.js';

const PAGES = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/contact', label: 'Contact' },
];

// NavBar + the current page (<Outlet />) + Footer.
function Layout() {
  const { pathname } = useLocation();
  const main = useRef(null);
  const first = useRef(true);

  // After changing page: scroll to the top and move focus to the content, so keyboard and
  // screen reader users notice the new page. (Not on the very first load.)
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    main.current.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="app">
      <a className="skip" href="#content" onClick={(e) => { e.preventDefault(); main.current.focus(); }}>Skip to content</a>
      <header className="bar">
        <Link to="/" className="brand">{profile.name}</Link>
        <nav aria-label="Main">
          {PAGES.map((p) => (
            // NavLink adds the "active" class (and aria-current) to the page you are on
            <NavLink key={p.to} to={p.to} end={p.end}>{p.label}</NavLink>
          ))}
        </nav>
      </header>
      <main id="content" ref={main} tabIndex="-1">
        <Outlet />
      </main>
      <footer>
        <p>{profile.name} · Student ID {profile.studentId}</p>
        <p>
          <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>{' · '}
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </p>
      </footer>
    </div>
  );
}

export default Layout;
