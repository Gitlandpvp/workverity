import type { Profile } from './types';

// Ruta de inicio según el rol del usuario.
export function homeHref(profile: Profile | null): '/(company)/jobs' | '/(candidate)/explore' {
  return profile?.role === 'company' ? '/(company)/jobs' : '/(candidate)/explore';
}
