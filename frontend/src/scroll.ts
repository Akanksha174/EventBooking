/** Smoothly scrolls to a section on the current page. Nothing is navigated or reloaded. */
export const scrollToSection = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
