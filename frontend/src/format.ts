const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export const formatPrice = (rupees: number) => money.format(rupees);
export const formatDate = (iso: string) => date.format(new Date(iso));
export const hasStarted = (iso: string) => new Date(iso).getTime() <= Date.now();
