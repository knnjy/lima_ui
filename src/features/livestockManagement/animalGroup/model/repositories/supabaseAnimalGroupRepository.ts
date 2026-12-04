import { apiClient } from "../../../../../app/providers/clients/api_client";
import { AnimalEndpoints } from "../../../../../app/providers/endpoints/animal_endpoints";
import type {
  AnimalGroupApiResponse,
  AnimalGroupCatalogResponse,
  AnimalGroupDetailApiResponse,
  AnimalGroupListApiResponse,
  AnimalGroupSpeciesCountsApiResponse,
  CreateAnimalGroupPayload,
  UpdateAnimalGroupPayload,
} from "../entities/AnimalGroup";
import type { AnimalGroupRepository } from "./AnimalGroupRepository";

export const supabaseAnimalGroupRepository: AnimalGroupRepository = {
  async getAnimalGroupCatalog(farmId: string) {
    const response = await apiClient.get<AnimalGroupCatalogResponse>(
      AnimalEndpoints.getGroupCatalog(farmId),
    );
    return response.data;
  },

  getMyAnimalGroups(farmId: string, page: number, pageSize: number) {
    return apiClient.get<AnimalGroupListApiResponse>(
      AnimalEndpoints.getGroupList(farmId, page, pageSize),
    );
  },

  getAnimalGroupSpeciesCounts(farmId: string) {
    return apiClient.get<AnimalGroupSpeciesCountsApiResponse>(
      AnimalEndpoints.getGroupSpeciesCounts(farmId),
    );
  },

  getAnimalGroup(groupId: string) {
    return apiClient.get<AnimalGroupDetailApiResponse>(
      AnimalEndpoints.getGroupById(groupId),
    );
  },

  createAnimalGroup(payload: CreateAnimalGroupPayload) {
    return apiClient.post<AnimalGroupApiResponse>(
      AnimalEndpoints.createGroup,
      payload,
    );
  },

  updateAnimalGroup(groupId: string, payload: UpdateAnimalGroupPayload) {
    return apiClient.patch<AnimalGroupApiResponse>(
      AnimalEndpoints.updateGroup(groupId),
      payload,
    );
  },

  deleteAnimalGroup(groupId: string) {
    return apiClient.delete<void>(AnimalEndpoints.deleteGroup(groupId));
  },
};

export const supabaseAnimalGroupGateway = supabaseAnimalGroupRepository;
