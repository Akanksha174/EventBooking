const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export const formatPrice = (rupees: number) => money.format(rupees);
export const formatDate = (iso: string) => date.format(new Date(iso));
export const hasStarted = (iso: string) => new Date(iso).getTime() <= Date.now();

/** Time remaining until `iso`, for the home page countdown. */
export function timeLeft(iso: string, now = Date.now()) {
  const minutes = Math.max(0, Math.floor((new Date(iso).getTime() - now) / 60_000));
  return { days: Math.floor(minutes / 1440), hours: Math.floor(minutes / 60) % 24, minutes: minutes % 60 };
}
