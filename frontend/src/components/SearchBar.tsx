import type { FormEvent } from 'react';
import { CATEGORIES } from '../types';

/** Builds the query string for /events/search; empty means "show everything". */
export function SearchBar({ onSearch }: { onSearch: (query: string) => void }) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(e.currentTarget) as unknown as Iterable<[string, string]>) {
      if (!value) continue;
      // Date pickers give a day in the user's time zone; send its first or last moment.
      if (key === 'from') params.set(key, new Date(`${value}T00:00:00`).toISOString());
      else if (key === 'to') params.set(key, new Date(`${value}T23:59:59.999`).toISOString());
      else params.set(key, value);
    }
    onSearch(params.toString());
  };

  const input = (label: string, name: string, type = 'text') => (
    <label className="label">
      {label}
      <input className="input mt-1" name={name} type={type} min={type === 'number' ? 0 : undefined} />
    </label>
  );

  return (
    <form onSubmit={submit} onReset={() => onSearch('')} className="card mb-6 grid grid-cols-2 gap-3 p-4 md:grid-cols-4">
      {input('Name', 'name')}
      {input('Venue', 'venue')}
      <label className="label">
        Category
        <select className="input mt-1" name="category">
          <option value="">All</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      {input('From date', 'from', 'date')}
      {input('To date', 'to', 'date')}
      {input('Min price', 'minPrice', 'number')}
      {input('Max price', 'maxPrice', 'number')}
      <div className="flex items-end gap-2">
        <button className="btn-primary flex-1">Search</button>
        <button type="reset" className="btn-ghost">Clear</button>
      </div>
    </form>
  );
}
