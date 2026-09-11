import { useProjetsQuery } from './useProjetsQuery';

/** Opportunités page — all filters via backend API. */
export function useProjetsCatalogue() {
  return useProjetsQuery();
}
