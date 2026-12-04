import type {
  AnimalGroupApiResponse,
  AnimalGroupCatalogItem,
  AnimalGroupDetailApiResponse,
  AnimalGroupListApiResponse,
  AnimalGroupSpeciesCountsApiResponse,
  CreateAnimalGroupPayload,
  UpdateAnimalGroupPayload,
} from "../entities/AnimalGroup";

export interface AnimalGroupRepository {
  getAnimalGroupCatalog(
    farmId: string,
  ): Promise<AnimalGroupCatalogItem[]>;
  getMyAnimalGroups(
    farmId: string,
    page: number,
    pageSize: number,
  ): Promise<AnimalGroupListApiResponse>;
  getAnimalGroupSpeciesCounts(
    farmId: string,
  ): Promise<AnimalGroupSpeciesCountsApiResponse>;
  getAnimalGroup(groupId: string): Promise<AnimalGroupDetailApiResponse>;
  createAnimalGroup(
    payload: CreateAnimalGroupPayload,
  ): Promise<AnimalGroupApiResponse>;
  updateAnimalGroup(
    groupId: string,
    payload: UpdateAnimalGroupPayload,
  ): Promise<AnimalGroupApiResponse>;
  deleteAnimalGroup(groupId: string): Promise<void>;
}

export type AnimalGroupGateway = AnimalGroupRepository;
