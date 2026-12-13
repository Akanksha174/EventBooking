import { useState } from 'react';
import { loadSession, saveSession, type Session } from './api';
import { AuthPage } from './pages/AuthPage';
import { LandingPage } from './pages/LandingPage';
import { Hero } from './sections/Hero';
import { JoinSection } from './sections/JoinSection';

/** A single-page app: React state decides what is on screen, so there are no routes or reloads. */
export function App() {
  const [session, setSession] = useState(loadSession);
  const [preview, setPreview] = useState(false); // "Back to home" before logging in

  const update = (next: Session | null) => {
    saveSession(next);
    setSession(next);
    setPreview(false);
    window.scrollTo?.(0, 0);
  };

  if (session) return <LandingPage user={session.user} onLogOut={() => update(null)} />;

  if (!preview) {
    return (
      <main className="grid min-h-screen place-items-center px-4 py-8">
        <AuthPage onLogin={update} onHome={() => setPreview(true)} />
      </main>
    );
  }

  // Events are only available to logged-in users, so the preview stops above them.
  const signIn = () => setPreview(false);
  return (
    <main className="mx-auto max-w-6xl space-y-16 px-4 py-8">
      <Hero now={Date.now()} onBook={signIn} />
      <JoinSection onGetTickets={signIn} />
    </main>
  );
}
