import { apiClient } from "../../../../../app/providers/clients/api_client";
import { AnimalEndpoints } from "../../../../../app/providers/endpoints/animal_endpoints";
import type {
  AnimalApiResponse,
  AnimalDetailApiResponse,
  AnimalListApiResponse,
  CreateAnimalPayload,
  UpdateAnimalPayload,
} from "../entities/Animal";
import type { AnimalRepository } from "./AnimalRepository";

export const supabaseAnimalRepository: AnimalRepository = {
  getMyAnimals(
    farmId: string,
    speciesId: string | number,
    page: number,
    pageSize: number,
  ) {
    return apiClient.get<AnimalListApiResponse>(
      AnimalEndpoints.getList(farmId, speciesId, page, pageSize),
    );
  },

  async getAllMyAnimals(
    farmId: string,
    speciesId: string | number,
    pageSize: number,
  ) {
    const firstPage = await this.getMyAnimals(farmId, speciesId, 1, pageSize);
    const animals = [...firstPage.data];

    for (let page = 2; page <= firstPage.meta.total_pages; page += 1) {
      const result = await this.getMyAnimals(
        farmId,
        speciesId,
        page,
        pageSize,
      );
      animals.push(...result.data);
    }

    return animals;
  },

  getAnimalById(animalId: string) {
    return apiClient.get<AnimalDetailApiResponse>(
      AnimalEndpoints.getById(animalId),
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
