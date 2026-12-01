import type { SpeciesRecord } from "../entities/Species";

export interface SpeciesRepository {
  getSpecies(): Promise<SpeciesRecord[]>;
}
