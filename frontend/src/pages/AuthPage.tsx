import { useState, type FormEvent } from 'react';
import { api, type Session } from '../api';
import { useNotice } from '../useNotice';

export function AuthPage({ onLogin }: { onLogin: (s: Session) => void }) {
  const [registering, setRegistering] = useState(false);
  const { run, banner } = useNotice();

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    run(async () => onLogin(await api<Session>(`/auth/${registering ? 'register' : 'login'}`, 'POST', fields)));
  };

  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-[#dfe9e1] via-[#f6f3ec] to-[#e7e4ef] p-4">
      <div className="card w-full max-w-sm p-10">
        <h1 className="text-4xl italic text-indigo-800">Showtime</h1>
        <p className="mb-6 text-sm text-slate-500">{registering ? 'Create your account' : 'Log in to book tickets'}</p>
        {banner}
        <form onSubmit={submit} className="space-y-4">
          {registering && (
            <label className="label">Name<input className="input mt-1" name="name" required maxLength={80} /></label>
          )}
          <label className="label">Email<input className="input mt-1" name="email" type="email" required /></label>
          <label className="label">
            Password
            <input className="input mt-1" name="password" type="password" required minLength={registering ? 8 : 1} />
          </label>
          <button className="btn-primary w-full">{registering ? 'Register' : 'Log in'}</button>
        </form>
        <button className="mt-4 cursor-pointer text-sm text-indigo-600 hover:underline" onClick={() => setRegistering(!registering)}>
          {registering ? 'I already have an account' : 'Create an account'}
        </button>
      </div>
    </main>
  );
}
