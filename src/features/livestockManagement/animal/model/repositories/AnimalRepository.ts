import type {
  AnimalApiResponse,
  AnimalListApiResponse,
  CreateAnimalPayload,
} from "../entities/Animal";

export interface AnimalRepository {
  getMyAnimals(
    farmId: string,
    page: number,
    pageSize: number,
  ): Promise<AnimalListApiResponse>;
  createAnimal(payload: CreateAnimalPayload): Promise<AnimalApiResponse>;
}

export type AnimalGateway = AnimalRepository;
