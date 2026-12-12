/** Reads a required setting from the environment (see .env). */
export function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Run "npm run setup" first.`);
  return value;
}
