import { useState, type ReactElement } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { loadSession, saveSession, type Session } from './api';
import { AuthPage } from './pages/AuthPage';
import { BookingsPage } from './pages/BookingsPage';
import { EventsPage } from './pages/EventsPage';
import { HomePage } from './pages/HomePage';

export function App() {
  const [session, setSession] = useState(loadSession);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const update = (next: Session | null) => {
    saveSession(next);
    setSession(next);
  };
  const logOut = () => {
    update(null);
    navigate('/');
  };

  /** Shows the login form first if needed, then the page the user asked for. */
  const protect = (page: ReactElement) => (session ? page : <AuthPage onLogin={update} />);

  const link = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-4 py-2 text-sm font-medium ${isActive ? 'bg-indigo-50 text-indigo-800' : 'text-slate-600 hover:text-slate-900'}`;

  // Logged out, every page except Home is the sign-in screen, shown on its own.
  if (!session && ['/login', '/events', '/bookings'].includes(pathname)) {
    return (
      <main className="grid min-h-screen place-items-center px-4 py-8">
        <AuthPage onLogin={update} />
      </main>
    );
  }

  return (
    <>
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-4">
        <span className="mr-4 text-xl font-extrabold">Show<span className="text-lime">time</span></span>
        <NavLink to="/" className={link} end>Home</NavLink>
        <NavLink to="/events" className={link}>Events</NavLink>
        <NavLink to="/bookings" className={link}>My Bookings</NavLink>
        {session ? (
          <>
            <span className="ml-auto text-sm text-slate-500">
              {session.user.name}{session.user.role === 'admin' && ' (admin)'}
            </span>
            <button className="btn-ghost" onClick={logOut}>Log out</button>
          </>
        ) : (
          <NavLink to="/login" className="btn-lime ml-auto">Log in</NavLink>
        )}
      </nav>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<HomePage loggedIn={!!session} />} />
          <Route path="/events" element={protect(<EventsPage isAdmin={session?.user.role === 'admin'} />)} />
          <Route path="/bookings" element={protect(<BookingsPage />)} />
          <Route path="/login" element={session ? <Navigate to="/events" /> : <AuthPage onLogin={update} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <footer className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-400">Showtime · Event ticket booking</footer>
    </>
  );
}
