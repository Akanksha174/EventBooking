import type { ReactNode } from 'react';
import { TicketArt } from './Art';

/** The signature look: a purple gradient with soft glows. Used on every page. */
export function Panel({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-[#8b5cf6] via-[#5b3fc4] to-[#251d55] text-white ${className}`}>
      <div aria-hidden="true" className="absolute -right-16 -top-16 size-64 rounded-full bg-lime/30 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-20 -left-10 size-72 rounded-full bg-[#ff8fb1]/40 blur-3xl" />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

/** Page heading used by the Events and My Bookings pages. */
export function PageBanner({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return (
    <Panel className="mb-8 rounded-3xl p-8 sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-white/80">{subtitle}</p>
          {action && <div className="mt-5">{action}</div>}
        </div>
        <TicketArt message="get" className="hidden w-48 drop-shadow-2xl motion-safe:animate-float sm:block" />
      </div>
    </Panel>
  );
}
