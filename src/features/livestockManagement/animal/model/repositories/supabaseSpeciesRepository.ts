import { apiClient } from "../../../../../app/providers/clients/api_client";
import { SpeciesEndpoints } from "../../../../../app/providers/endpoints/animal_endpoints";
import { readSpeciesList } from "../entities/Species";
import type { SpeciesRepository } from "./SpeciesRepository";

export const supabaseSpeciesRepository: SpeciesRepository = {
  async getSpecies() {
    const response: unknown = await apiClient.get(SpeciesEndpoints.getList);
    return readSpeciesList(response);
  },
};
