import { useState } from 'react';
import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { loadSession, saveSession, type Session } from './api';
import { AuthPage } from './pages/AuthPage';
import { BookingsPage } from './pages/BookingsPage';
import { EventsPage } from './pages/EventsPage';

export function App() {
  const [session, setSession] = useState(loadSession);

  const update = (next: Session | null) => {
    saveSession(next);
    setSession(next);
  };

  if (!session) return <AuthPage onLogin={update} />;

  const link = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-4 py-2 text-sm font-medium ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:text-slate-900'}`;

  return (
    <>
      <nav className="border-b border-slate-200/60 bg-white/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
          <span className="mr-4 font-[family-name:var(--font-display)] text-xl italic text-indigo-800">Showtime</span>
          <NavLink to="/" className={link} end>Events</NavLink>
          <NavLink to="/bookings" className={link}>My Bookings</NavLink>
          <span className="ml-auto text-sm text-slate-500">
            {session.user.name}{session.user.role === 'admin' && ' (admin)'}
          </span>
          <button className="btn-ghost" onClick={() => update(null)}>Log out</button>
        </div>
      </nav>
      <main className="mx-auto max-w-6xl px-4 py-10">
        <Routes>
          <Route path="/" element={<EventsPage isAdmin={session.user.role === 'admin'} />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}
