export interface SpeciesRecord {
  species_id: number;
  species_name: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number") return String(value);
  return null;
}

export function readSpeciesList(response: unknown): SpeciesRecord[] {
  let items: unknown;
  if (Array.isArray(response)) items = response;
  else if (isRecord(response)) {
    items = response.data ?? response.species ?? response.items;
  }
  if (!Array.isArray(items)) return [];

  return items.flatMap((item) => {
    if (!isRecord(item)) return [];
    const id = readText(item.species_id) ?? readText(item.id);
    const name =
      readText(item.species_name) ?? readText(item.name) ?? readText(item.label);
    if (!id || !name) return [];
    const numericId = Number(id);
    return Number.isInteger(numericId)
      ? [{ species_id: numericId, species_name: name }]
      : [];
  });
}

export function speciesNameForId(
  species: SpeciesRecord[],
  speciesId: unknown,
): string | null {
  const id = Number(speciesId);
  if (!Number.isInteger(id)) return null;
  const displayNames: Record<number, string> = {
    1: "Swine",
    2: "Chicken",
    3: "Cattle",
  };
  if (displayNames[id]) return displayNames[id];
  return species.find((item) => item.species_id === id)?.species_name ?? null;
}

export function speciesIdForName(
  species: SpeciesRecord[],
  speciesName: unknown,
): string | null {
  if (typeof speciesName !== "string") return null;
  const name = speciesName.trim();
  if (!name) return null;

  const knownIds: Record<string, number> = {
    swine: 1,
    chicken: 2,
    cattle: 3,
  };
  const knownId = knownIds[name.toLowerCase()];
  if (knownId) return String(knownId);

  const match = species.find(
    (item) => item.species_name.toLowerCase() === name.toLowerCase(),
  );
  return match ? String(match.species_id) : null;
}
