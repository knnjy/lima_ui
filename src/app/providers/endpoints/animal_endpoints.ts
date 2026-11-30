export class AnimalEndpoints {
  // Animals
  static readonly getList = '/me/animals';
  static readonly create = '/me/animals';

  static getById = (animalId: string) => `/me/animals/${animalId}`;
  static update = (animalId: string) => `/me/animals/${animalId}`;
  static delete = (animalId: string) => `/me/animals/${animalId}`;

  // Animal groups
  static readonly getGroupList = '/me/animal-groups';
  static readonly createGroup = '/me/animal-groups';

  static getGroupById = (groupId: string) => `/me/animal-groups/${groupId}`;
  static updateGroup = (groupId: string) => `/me/animal-groups/${groupId}`;
}

export class SpeciesEndpoints {
  static readonly getList = "/species";
  static getById = (speciesId: string | number) => `/species/${speciesId}`;
}
