export class AnimalEndpoints {
  // Animals
  static getCatalog = (farmId: string) =>
    `/me/animals/${encodeURIComponent(farmId)}/catalog`;
  static getList = (farmId: string, page: number, pageSize: number) =>
    `/me/animals/${farmId}?${new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    })}`;
  static getListBySpecies = (
    farmId: string,
    speciesId: string | number,
    page: number,
    pageSize: number,
  ) =>
    `/me/animals/${encodeURIComponent(farmId)}/species/${encodeURIComponent(String(speciesId))}?${new URLSearchParams(
      {
        page: String(page),
        page_size: String(pageSize),
      },
    )}`;
  static getSpeciesCounts = (farmId: string) =>
    `/me/animals/${encodeURIComponent(farmId)}/species-counts`;
  static createLifecycleEvent = (animalId: string) =>
    `/me/animals/${encodeURIComponent(animalId)}/lifecycle-events`;
  static readonly create = "/me/animals";

  static getById = (animalId: string) => `/me/animals/id/${animalId}`;
  static update = (animalId: string) => `/me/animals/${animalId}`;
  static delete = (animalId: string) => `/me/animals/${animalId}`;

  // Animal groups
  static getGroupList = (farmId: string, page: number, pageSize: number) =>
    `/me/animal-groups/${farmId}?${new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    })}`;
  static getGroupCatalog = (farmId: string) =>
    `/me/animal-groups/${encodeURIComponent(farmId)}/catalog`;
  static getGroupSpeciesCounts = (farmId: string) =>
    `/me/animal-groups/${encodeURIComponent(farmId)}/species-counts`;
  static readonly createGroup = "/me/animal-groups";

  static getGroupById = (groupId: string) => `/me/animal-groups/id/${groupId}`;
  static updateGroup = (groupId: string) => `/me/animal-groups/${groupId}`;
  static deleteGroup = (groupId: string) => `/me/animal-groups/${groupId}`;
}

export class SpeciesEndpoints {
  static readonly getList = "/species";
  static getById = (speciesId: string | number) => `/species/${speciesId}`;
}
