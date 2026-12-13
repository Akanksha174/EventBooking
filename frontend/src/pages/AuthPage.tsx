import { useState, type FormEvent } from 'react';
import { api, type Session } from '../api';
import { TicketArt } from '../components/Art';
import { Panel } from '../components/Panel';
import { useNotice } from '../useNotice';

/** Decorative left half of the sign-in card. */
function Showcase() {
  return (
    <aside className="hidden md:block">
      <Panel className="h-full p-10">
        <div className="flex h-full flex-col justify-between">
          <p className="text-xl font-extrabold">Show<span className="text-lime">time</span></p>
          <div className="relative h-64">
            <TicketArt message="get" className="absolute left-0 top-0 w-60 drop-shadow-2xl motion-safe:animate-float" />
            <TicketArt message="book" className="absolute bottom-0 right-0 w-44 rotate-12 motion-safe:animate-float [animation-delay:-3s]" />
          </div>
          <div>
            <p className="text-3xl font-extrabold leading-tight">Your next great night starts here.</p>
            <p className="mt-3 text-sm text-white/80">Concerts, conferences, sports and theatre in one place.</p>
          </div>
        </div>
      </Panel>
    </aside>
  );
}

export function AuthPage({ onLogin, onHome }: { onLogin: (s: Session) => void; onHome: () => void }) {
  const [registering, setRegistering] = useState(false);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const { run, banner } = useNotice();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true); // prevents sending the form twice
    await run(async () => onLogin(await api<Session>(`/auth/${registering ? 'register' : 'login'}`, 'POST', fields)));
    setBusy(false);
  };

  const tab = (label: string, forRegister: boolean) => (
    <button
      type="button" aria-pressed={registering === forRegister} onClick={() => setRegistering(forRegister)}
      className={`flex-1 cursor-pointer rounded-full py-2 text-sm font-semibold transition ${registering === forRegister ? 'bg-lime text-night' : 'text-slate-500 hover:text-slate-900'}`}
    >
      {label}
    </button>
  );
  const input = 'input mt-1.5 !py-3';

  return (
    <div className="card mx-auto grid min-h-[36rem] w-full max-w-4xl overflow-hidden shadow-2xl shadow-indigo-600/20 md:grid-cols-2">
      <Showcase />
      <div className="flex flex-col justify-center p-8 sm:p-12">
        {/* <button type="button" onClick={onHome} className="mb-6 cursor-pointer self-start text-sm text-slate-500 hover:text-slate-900">← Back to home</button> */}
        <h1 className="text-3xl font-extrabold">{registering ? 'Join Showtime' : 'Welcome back'}</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500">
          {registering ? 'Create an account to start booking.' : 'Sign in to book your tickets.'}
        </p>
        <div className="mb-6 flex gap-1 rounded-full bg-night p-1">
          {tab('Sign in', false)}
          {tab('Create account', true)}
        </div>
        {banner}
        <form onSubmit={submit} className="space-y-4">
          {registering && (
            <label className="label">Name<input className={input} name="name" autoComplete="name" placeholder="Your name" required maxLength={80} /></label>
          )}
          <label className="label">Email<input className={input} name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>
          <div className="relative">
            <label className="label">
              Password
              <input
                className={`${input} pr-16`} name="password" type={visible ? 'text' : 'password'} required
                autoComplete={registering ? 'new-password' : 'current-password'}
                placeholder={registering ? 'At least 8 characters' : 'Your password'}
                minLength={registering ? 8 : 1}
              />
            </label>
            <button
              type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'}
              className="absolute bottom-3 right-4 cursor-pointer text-xs font-semibold text-indigo-800"
            >
              {visible ? 'Hide' : 'Show'}
            </button>
          </div>
          <button className="btn-primary !mt-6 w-full !py-3" disabled={busy}>
            {busy ? 'Please wait…' : registering ? 'Register' : 'Log in'}
          </button>
        </form>
      </div>
    </div>
  );
}
