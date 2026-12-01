import { useMemo, type ReactNode } from "react";
import {
  Add as AddIcon,
  ArrowForward as ArrowForwardIcon,
  ArrowOutward as ArrowOutwardIcon,
  PetsOutlined as PetsOutlinedIcon,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Stack,
  Typography,
} from "@mui/material";
import { FarmOverviewBanner } from "../../../presentations/components/FarmOverviewBanner";
import cattleImage from "../assets/cattle.png";
import chickenImage from "../assets/chickens.png";
import pigImage from "../assets/pigs.png";
import type { AnimalRecord } from "../../model/entities/Animal";
import {
  speciesIdForName,
  speciesNameForId,
  type SpeciesRecord,
} from "../../model/entities/Species";
import { tokens } from "../../../../../shared/theme/tokens";

interface AnimalType {
  key: string;
  name: string;
  animals: AnimalRecord[];
  groupCount: number;
}

interface Props {
  animals: AnimalRecord[];
  species: SpeciesRecord[];
  onAddAnimal: () => void;
  onSelectSpecies: (speciesId: string, speciesName: string) => void;
  children?: ReactNode;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number") return String(value);
  return null;
}

function getSpecies(animal: AnimalRecord, speciesList: SpeciesRecord[]) {
  const species = isRecord(animal.species) ? animal.species : null;
  const id =
    readText(animal.species_id) ??
    speciesIdForName(speciesList, animal.species_name);
  const embeddedName =
    readText(animal.species_name) ??
    readText(species?.species_name) ??
    readText(species?.name);
  const mappedSpeciesName = speciesNameForId(speciesList, id);

  return {
    key: id ?? embeddedName ?? readText(animal.species) ?? "other",
    name:
      mappedSpeciesName ??
      embeddedName ??
      readText(animal.species) ??
      (id ? `Species ${id}` : "Other animals"),
  };
}

function getAnimalTypes(animals: AnimalRecord[], speciesList: SpeciesRecord[]): AnimalType[] {
  const types = new Map<string, AnimalType>();

  for (const animal of animals) {
    const species = getSpecies(animal, speciesList);
    const type = types.get(species.key) ?? {
      key: species.key,
      name: species.name,
      animals: [],
      groupCount: 0,
    };

    type.animals.push(animal);
    types.set(species.key, type);
  }

  for (const type of types.values()) {
    type.groupCount = new Set(
      type.animals
        .map((animal) => readText(animal.animal_group_id))
        .filter((groupId): groupId is string => groupId !== null),
    ).size;
  }

  return [...types.values()].sort((left, right) => {
    const leftId = Number(left.key);
    const rightId = Number(right.key);
    const leftHasNumericId = Number.isInteger(leftId);
    const rightHasNumericId = Number.isInteger(rightId);

    if (leftHasNumericId && rightHasNumericId) return leftId - rightId;
    if (leftHasNumericId) return -1;
    if (rightHasNumericId) return 1;
    return left.name.localeCompare(right.name);
  });
}

function getSpeciesImage(name: string) {
  const species = name.toLowerCase();

  if (/\b(cattle|cow|cows|bull|bulls|calf|calves|ox|oxen)\b/.test(species)) {
    return cattleImage;
  }
  if (/\b(chicken|chickens|poultry|hen|hens|rooster|roosters)\b/.test(species)) {
    return chickenImage;
  }
  if (/\b(pig|pigs|swine|hog|hogs|boar|boars)\b/.test(species)) {
    return pigImage;
  }

  const fallbackImages: Record<string, string> = {
    "species 1": pigImage,
    "species 2": chickenImage,
    "species 3": cattleImage,
  };

  return fallbackImages[species] ?? null;
}

export function DesignAnimalsPage({
  animals,
  species,
  onAddAnimal,
  onSelectSpecies,
  children,
}: Props) {
  const animalTypes = useMemo(() => getAnimalTypes(animals, species), [animals, species]);

  return (
    <Stack spacing={3}>
      <FarmOverviewBanner />

      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Typography variant="h5" component="h1" fontWeight={700} color="primary">
            Animals on your farm
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Choose an animal type to explore its animals and records.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={onAddAnimal}
          sx={{ alignSelf: { xs: "flex-start", sm: "center" } }}
        >
          Add animal
        </Button>
      </Stack>

      {animalTypes.length > 0 && (
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(3, minmax(0, 1fr))",
            },
          }}
          aria-label="Animal types"
        >
          {animalTypes.map((type) => (
            <Card
              key={type.key}
              variant="outlined"
              sx={{
                borderRadius: 3,
                minHeight: 320,
                display: "flex",
                bgcolor: "background.paper",
              }}
            >
              <CardActionArea
                onClick={() => onSelectSpecies(type.key, type.name)}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "stretch",
                }}
              >
                {getSpeciesImage(type.name) ? (
                  <Box
                    component="img"
                    src={getSpeciesImage(type.name) ?? undefined}
                    alt={`${type.name} on a farm`}
                    loading="lazy"
                    sx={{
                      width: "100%",
                      height: 170,
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <Box
                    role="img"
                    aria-label={`${type.name} icon`}
                    sx={{
                      height: 170,
                      display: "grid",
                      placeItems: "center",
                      bgcolor: tokens.colors.background.subtle,
                      color: "primary.main",
                    }}
                  >
                    <PetsOutlinedIcon sx={{ fontSize: 56 }} />
                  </Box>
                )}
                <CardContent
                  sx={{
                    width: "100%",
                    display: "flex",
                    flexDirection: "column",
                    p: 2.5,
                    "&:last-child": { pb: 2.5 },
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="flex-start"
                    justifyContent="space-between"
                    sx={{ mb: 1.5 }}
                  >
                    <ArrowOutwardIcon
                      fontSize="small"
                      sx={{ color: "text.secondary" }}
                    />
                  </Stack>
                  <Typography variant="h6" component="h2" fontWeight={700}>
                    {type.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {type.animals.length}{" "}
                    {type.animals.length === 1 ? "animal" : "animals"}
                    {type.groupCount > 0 &&
                      ` · ${type.groupCount} ${
                        type.groupCount === 1 ? "group" : "groups"
                      }`}
                  </Typography>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={0.75}
                    sx={{ mt: "auto", pt: 2.5, color: "primary.main" }}
                  >
                    <Typography variant="body2" fontWeight={700}>
                      View {type.name.toLowerCase()}
                    </Typography>
                    <ArrowForwardIcon fontSize="small" />
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Box>
      )}

      {children}
    </Stack>
  );
}
