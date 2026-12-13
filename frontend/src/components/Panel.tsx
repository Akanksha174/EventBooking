import type { ReactNode } from 'react';

/** The signature look: a purple gradient with soft glows. Used by the hero and sign-in panel. */
export function Panel({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-[#8b52f0] via-[#5b3fc4] to-[#211d40] text-white ${className}`}>
      <div aria-hidden="true" className="absolute -right-16 -top-16 size-64 rounded-full bg-lime/30 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-20 -left-10 size-72 rounded-full bg-[#ff8fb1]/40 blur-3xl" />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
