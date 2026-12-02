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
import type { AnimalSpeciesCount } from "../../model/entities/Animal";
import type { AnimalGroupSpeciesCount } from "../../../animalGroup/model/entities/AnimalGroup";
import {
  speciesNameForId,
  type SpeciesRecord,
} from "../../model/entities/Species";
import { tokens } from "../../../../../shared/theme/tokens";

interface AnimalType {
  key: string;
  name: string;
  animalCount: number;
  animalGroupCount: number;
}

interface Props {
  speciesCounts: AnimalSpeciesCount[];
  groupSpeciesCounts: AnimalGroupSpeciesCount[];
  totalAnimalCount: number;
  totalAnimalGroupCount: number;
  species: SpeciesRecord[];
  onAddAnimal: () => void;
  onSelectSpecies: (speciesId: string, speciesName: string) => void;
  children?: ReactNode;
}

function getAnimalTypes(
  speciesCounts: AnimalSpeciesCount[],
  groupSpeciesCounts: AnimalGroupSpeciesCount[],
  speciesList: SpeciesRecord[],
): AnimalType[] {
  const groupCountsBySpecies = new Map(
    groupSpeciesCounts.map((item) => [
      String(item.species_id),
      item.animal_group_count,
    ]),
  );

  return speciesCounts
    .filter((item) => item.animal_count > 0)
    .map((item) => {
      const key = String(item.species_id);
      return {
        key,
        name: speciesNameForId(speciesList, key) ?? `Species ${key}`,
        animalCount: item.animal_count,
        animalGroupCount: groupCountsBySpecies.get(key) ?? 0,
      };
    })
    .sort((left, right) => {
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
  speciesCounts,
  groupSpeciesCounts,
  totalAnimalCount,
  totalAnimalGroupCount,
  species,
  onAddAnimal,
  onSelectSpecies,
  children,
}: Props) {
  const animalTypes = useMemo(
    () => getAnimalTypes(speciesCounts, groupSpeciesCounts, species),
    [speciesCounts, groupSpeciesCounts, species],
  );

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
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {totalAnimalCount} {totalAnimalCount === 1 ? "animal" : "animals"} total
            {" · "}
            {totalAnimalGroupCount}{" "}
            {totalAnimalGroupCount === 1 ? "group" : "groups"} total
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
                    {type.animalCount}{" "}
                    {type.animalCount === 1 ? "animal" : "animals"}
                    {type.animalGroupCount > 0 &&
                      ` · ${type.animalGroupCount} ${
                        type.animalGroupCount === 1 ? "group" : "groups"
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
