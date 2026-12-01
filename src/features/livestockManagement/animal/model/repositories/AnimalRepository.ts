import type {
  AnimalApiResponse,
  AnimalDetailApiResponse,
  AnimalListApiResponse,
  AnimalRecord,
  CreateAnimalPayload,
  UpdateAnimalPayload,
} from "../entities/Animal";

export interface AnimalRepository {
  getMyAnimals(
    farmId: string,
    speciesId: string | number,
    page: number,
    pageSize: number,
  ): Promise<AnimalListApiResponse>;
  getAllMyAnimals(
    farmId: string,
    speciesId: string | number,
    pageSize: number,
  ): Promise<AnimalRecord[]>;
  getAnimalById(animalId: string): Promise<AnimalDetailApiResponse>;
  createAnimal(payload: CreateAnimalPayload): Promise<AnimalApiResponse>;
  updateAnimal(
    animalId: string,
    payload: UpdateAnimalPayload,
  ): Promise<AnimalApiResponse>;
  deleteAnimal(animalId: string): Promise<void>;
}

export type AnimalGateway = AnimalRepository;
