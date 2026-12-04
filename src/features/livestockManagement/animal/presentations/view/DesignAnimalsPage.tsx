import { useMemo, type ReactNode } from "react";
import {
  Add as AddIcon,
  ArrowForward as ArrowForwardIcon,
  PetsOutlined as PetsOutlinedIcon,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Stack,
  Typography,
} from "@mui/material";
import { FarmOverviewBanner } from "../../../presentations/components/FarmOverviewBanner";
import { AnimalHealthReviewCard } from "../components/AnimalHealthReviewCard";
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
  animalDataStatus: "loading" | "ready" | "error";
  animalDataError: string | null;
  species: SpeciesRecord[];
  reviewCount: number;
  reviewSummary: string | null;
  reviewStatus: "loading" | "ready" | "error";
  reviewError: string | null;
  onAddAnimal: () => void;
  onRetryAnimalData: () => void;
  onSelectSpecies: (speciesId: string, speciesName: string) => void;
  onReviewHealth: () => void;
  onRetryHealthReview: () => void;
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
  animalDataStatus,
  animalDataError,
  species,
  reviewCount,
  reviewSummary,
  reviewStatus,
  reviewError,
  onAddAnimal,
  onRetryAnimalData,
  onSelectSpecies,
  onReviewHealth,
  onRetryHealthReview,
  children,
}: Props) {
  const animalTypes = useMemo(
    () => getAnimalTypes(speciesCounts, groupSpeciesCounts, species),
    [speciesCounts, groupSpeciesCounts, species],
  );

  return (
    <Box
      sx={{
        mx: { xs: -2, md: -4 },
        mt: { xs: -2, md: -4 },
        minHeight: "100%",
        bgcolor: "background.subtle",
      }}
    >
      <FarmOverviewBanner
        title="Animals"
        titleComponent="h1"
        description={
          animalDataStatus === "loading"
            ? "Loading animal records…"
            : animalDataStatus === "error"
              ? "Animal records are unavailable."
              : `${totalAnimalCount} ${
                  totalAnimalCount === 1 ? "animal" : "animals"
                } · ${animalTypes.length} ${
                  animalTypes.length === 1 ? "animal type" : "animal types"
                }`
        }
        minHeight={{ xs: 190, md: 210 }}
        fullBleed={false}
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onAddAnimal}
            sx={{ whiteSpace: "nowrap" }}
          >
            Add animal
          </Button>
        }
      />

      <Stack
        spacing={2.5}
        useFlexGap
        sx={{
          width: "100%",
          maxWidth: 1320,
          mx: "auto",
          p: { xs: 2, sm: 2.5, md: 3 },
        }}
      >
        {animalDataStatus === "error" && (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={onRetryAnimalData}
              >
                Try again
              </Button>
            }
          >
            {animalDataError
              ? `We couldn't load the animals: ${animalDataError}`
              : "We couldn't load the animals for your account."}
          </Alert>
        )}

        <AnimalHealthReviewCard
          status={reviewStatus}
          count={reviewCount}
          summary={reviewSummary}
          error={reviewError}
          onRetry={onRetryHealthReview}
          onReview={onReviewHealth}
        />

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
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  bgcolor: "background.paper",
                }}
              >
                <CardActionArea
                  onClick={() => onSelectSpecies(type.key, type.name)}
                  sx={{
                    display: "flex",
                    flex: 1,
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
                        height: 132,
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <Box
                      role="img"
                      aria-label={`${type.name} icon`}
                      sx={{
                        height: 132,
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
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      p: 2,
                      "&:last-child": { pb: 2 },
                    }}
                  >
                    <Typography variant="h6" component="h2" fontWeight={700}>
                      {type.name}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 0.5 }}
                    >
                      {type.animalCount}{" "}
                      {type.animalCount === 1 ? "animal" : "animals"}
                      {type.animalGroupCount > 0 &&
                        ` · ${type.animalGroupCount} ${
                          type.animalGroupCount === 1 ? "group" : "groups"
                        }`}
                    </Typography>
                    <Box
                      sx={{
                        mt: 2,
                        px: 1.5,
                        py: 1,
                        border: 1,
                        borderColor: "divider",
                        borderRadius: 1.5,
                        color: "primary.main",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: 0.75,
                      }}
                    >
                      <Typography variant="body2" fontWeight={700}>
                        View {type.name.toLowerCase()}
                      </Typography>
                      <ArrowForwardIcon fontSize="small" />
                    </Box>
                  </CardContent>
                </CardActionArea>
              </Card>
            ))}
          </Box>
        )}

        {children}
      </Stack>
    </Box>
  );
}
