import type { Bilingual } from './recipes';
/** Only insert records after producer/location confirmation. No mock coordinates or licensed clips. */
export interface FilmLocation {
  filmId: string; placeSlug: string; name: Bilingual; city: string;
  latitude: number; longitude: number; description: Bilingual;
  plaqueId?: string; confirmedAt: string; sourceUrl: string;
}
export const FILM_LOCATIONS: readonly FilmLocation[] = [];
export const locationsForFilm = (id: string) => FILM_LOCATIONS.filter(location => location.filmId === id);
