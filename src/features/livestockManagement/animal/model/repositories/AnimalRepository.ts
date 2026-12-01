import type {
  AnimalApiResponse,
  AnimalListApiResponse,
  CreateAnimalPayload,
  UpdateAnimalPayload,
} from "../entities/Animal";

export interface AnimalRepository {
  getMyAnimals(
    farmId: string,
    page: number,
    pageSize: number,
  ): Promise<AnimalListApiResponse>;
  createAnimal(payload: CreateAnimalPayload): Promise<AnimalApiResponse>;
  updateAnimal(
    animalId: string,
    payload: UpdateAnimalPayload,
  ): Promise<AnimalApiResponse>;
  deleteAnimal(animalId: string): Promise<void>;
}

export type AnimalGateway = AnimalRepository;
