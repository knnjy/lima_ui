import { apiClient } from "../../../../../app/providers/clients/api_client";
import { AnimalEndpoints } from "../../../../../app/providers/endpoints/animal_endpoints";
import type {
  AnimalCatalogResponse,
  AnimalApiResponse,
  AnimalDetailApiResponse,
  AnimalLifecycleEvent,
  AnimalListApiResponse,
  AnimalSpeciesCountsApiResponse,
  CreateAnimalLifecycleEventPayload,
  CreateAnimalPayload,
  UpdateAnimalPayload,
} from "../entities/Animal";
import type { AnimalRepository } from "./AnimalRepository";

export const supabaseAnimalRepository: AnimalRepository = {
  async getAnimalCatalog(farmId: string) {
    const response = await apiClient.get<AnimalCatalogResponse>(
      AnimalEndpoints.getCatalog(farmId),
    );
    return response.data;
  },

  getMyAnimals(
    farmId: string,
    page: number,
    pageSize: number,
  ) {
    return apiClient.get<AnimalListApiResponse>(
      AnimalEndpoints.getList(farmId, page, pageSize),
    );
  },

  async getAllMyAnimals(
    farmId: string,
    pageSize: number,
  ) {
    const firstPage = await this.getMyAnimals(farmId, 1, pageSize);
    const animals = [...firstPage.data];

    for (let page = 2; page <= firstPage.meta.total_pages; page += 1) {
      const result = await this.getMyAnimals(
        farmId,
        page,
        pageSize,
      );
      animals.push(...result.data);
    }

    return animals;
  },

  async getAllMyAnimalsBySpecies(farmId: string, speciesId: string | number, pageSize: number) {
    const loadPage = (page: number) => apiClient.get<AnimalListApiResponse>(
      AnimalEndpoints.getListBySpecies(farmId, speciesId, page, pageSize),
    );
    const firstPage = await loadPage(1);
    const animals = [...firstPage.data];
    for (let page = 2; page <= firstPage.meta.total_pages; page += 1) {
      const result = await loadPage(page);
      animals.push(...result.data);
    }
    return animals;
  },

  getAnimalSpeciesCounts(farmId: string) {
    return apiClient.get<AnimalSpeciesCountsApiResponse>(
      AnimalEndpoints.getSpeciesCounts(farmId),
    );
  },

  getAnimalById(animalId: string) {
    return apiClient.get<AnimalDetailApiResponse>(
      AnimalEndpoints.getById(animalId),
    );
  },

  createAnimalLifecycleEvent(
    animalId: string,
    payload: CreateAnimalLifecycleEventPayload,
  ) {
    return apiClient.post<AnimalLifecycleEvent>(
      AnimalEndpoints.createLifecycleEvent(animalId),
      payload,
    );
  },

  createAnimal(payload: CreateAnimalPayload) {
    return apiClient.post<AnimalApiResponse>(AnimalEndpoints.create, payload);
  },

  updateAnimal(animalId: string, payload: UpdateAnimalPayload) {
    return apiClient.patch<AnimalApiResponse>(
      AnimalEndpoints.update(animalId),
      payload,
    );
  },

  deleteAnimal(animalId: string) {
    return apiClient.delete<void>(AnimalEndpoints.delete(animalId));
  },
};

export const supabaseAnimalGateway = supabaseAnimalRepository;
