import type {
  AnimalApiResponse,
  AnimalDetailApiResponse,
  AnimalLifecycleEvent,
  AnimalListApiResponse,
  AnimalRecord,
  AnimalSpeciesCountsApiResponse,
  CreateAnimalLifecycleEventPayload,
  CreateAnimalPayload,
  UpdateAnimalPayload,
} from "../entities/Animal";

export interface AnimalRepository {
  getMyAnimals(
    farmId: string,
    page: number,
    pageSize: number,
  ): Promise<AnimalListApiResponse>;
  getAllMyAnimals(
    farmId: string,
    pageSize: number,
  ): Promise<AnimalRecord[]>;
  getAllMyAnimalsBySpecies(
    farmId: string,
    speciesId: string | number,
    pageSize: number,
  ): Promise<AnimalRecord[]>;
  getAnimalSpeciesCounts(
    farmId: string,
  ): Promise<AnimalSpeciesCountsApiResponse>;
  getAnimalById(animalId: string): Promise<AnimalDetailApiResponse>;
  createAnimalLifecycleEvent(
    animalId: string,
    payload: CreateAnimalLifecycleEventPayload,
  ): Promise<AnimalLifecycleEvent>;
  createAnimal(payload: CreateAnimalPayload): Promise<AnimalApiResponse>;
  updateAnimal(
    animalId: string,
    payload: UpdateAnimalPayload,
  ): Promise<AnimalApiResponse>;
  deleteAnimal(animalId: string): Promise<void>;
}

export type AnimalGateway = AnimalRepository;
