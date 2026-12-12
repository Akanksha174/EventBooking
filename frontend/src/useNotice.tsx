import { useState } from 'react';

/** A success or error message shown above a page. */
export function useNotice() {
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);

  /** Runs an action and reports how it went. Returns true on success. */
  const run = async (action: () => Promise<unknown>, success?: string) => {
    setNotice(null);
    try {
      await action();
      if (success) setNotice({ text: success, ok: true });
      return true;
    } catch (error) {
      setNotice({ text: (error as Error).message, ok: false });
      return false;
    }
  };

  const banner = notice && (
    <p role="status" className={`mb-4 rounded-lg px-4 py-3 text-sm ${notice.ok ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}>
      {notice.text}
    </p>
  );

  return { run, banner };
}
