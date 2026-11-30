import { apiClient } from "../../../../../app/providers/clients/api_client";
import { AnimalEndpoints } from "../../../../../app/providers/endpoints/animal_endpoints";
import type {
  AnimalApiResponse,
  AnimalListApiResponse,
  CreateAnimalPayload,
  UpdateAnimalPayload,
} from "../entities/Animal";
import type { AnimalRepository } from "./AnimalRepository";

export const supabaseAnimalRepository: AnimalRepository = {
  getMyAnimals() {
    return apiClient.get<AnimalListApiResponse>(AnimalEndpoints.getList);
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
