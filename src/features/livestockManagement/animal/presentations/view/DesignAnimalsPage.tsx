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
import duckImage from "../assets/ducks.png";
import goatImage from "../assets/goats.png";
import pigImage from "../assets/pigs.png";
import type { AnimalSpeciesCount } from "../../model/entities/Animal";
import type { AnimalGroupSpeciesCount } from "../../../animalGroup/model/entities/AnimalGroup";
import {
  speciesNameForId,
  type SpeciesRecord,
} from "../../model/entities/Species";
import { tokens } from "../../../../../shared/theme/tokens";
import dashboardContentBackground from "../../../../dashboard/presentation/assets/dashboard-content-background.png";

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
  if (/\b(duck|ducks)\b/.test(species)) {
    return duckImage;
  }
  if (/\b(goat|goats)\b/.test(species)) {
    return goatImage;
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

function getSpeciesName(name: string, count: number): string {
  const species = name.toLowerCase();
  const speciesForms: Record<string, [string, string]> = {
    cattle: ["cow", "cattle"],
    chicken: ["chicken", "chickens"],
    pig: ["pig", "pigs"],
    swine: ["pig", "pigs"],
    sheep: ["sheep", "sheep"],
  };
  const [singular, plural] = speciesForms[species] ?? [
    species,
    species.startsWith("species ") ? species : `${species}s`,
  ];

  return count === 1 ? singular : plural;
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
        backgroundImage: `linear-gradient(rgba(247, 248, 242, 0.78), rgba(247, 248, 242, 0.88)), url(${dashboardContentBackground})`,
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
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
        minHeight={{ xs: 160, md: 174 }}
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
                  borderRadius: 2.5,
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  bgcolor: "background.paper",
                  borderColor: "#E3E9DF",
                  boxShadow: "0 3px 12px rgba(22, 61, 41, 0.06)",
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
                  <Box sx={{ position: "relative" }}>
                    {getSpeciesImage(type.name) ? (
                      <Box
                        component="img"
                        src={getSpeciesImage(type.name) ?? undefined}
                        alt={`${type.name} on a farm`}
                        loading="lazy"
                        sx={{
                          display: "block",
                          width: "100%",
                          height: { xs: 210, md: 230 },
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      <Box
                        role="img"
                        aria-label={`${type.name} icon`}
                        sx={{
                          height: { xs: 210, md: 230 },
                          display: "grid",
                          placeItems: "center",
                          bgcolor: tokens.colors.background.subtle,
                          color: "primary.main",
                        }}
                      >
                        <PetsOutlinedIcon sx={{ fontSize: 56 }} />
                      </Box>
                    )}
                    <Box
                      sx={{
                        position: "absolute",
                        top: 12,
                        left: 12,
                        px: 1,
                        py: 0.45,
                        borderRadius: 999,
                        bgcolor: "rgba(255,255,255,0.94)",
                        color: "primary.main",
                        fontSize: 8,
                        fontWeight: 700,
                        letterSpacing: 0.5,
                        textTransform: "uppercase",
                      }}
                    >
                      {type.name}
                    </Box>
                  </Box>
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
                    <Typography
                      variant="h5"
                      component="h2"
                      fontWeight={700}
                      sx={{ color: "primary.main", fontFamily: "Georgia, serif" }}
                    >
                      {type.name}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ mt: 0.65, color: "#657267", fontSize: 11 }}
                    >
                      {type.animalCount} {getSpeciesName(type.name, type.animalCount)}
                      {type.animalGroupCount > 0 &&
                        ` · ${type.animalGroupCount} ${
                          type.animalGroupCount === 1 ? "group" : "groups"
                        }`}
                    </Typography>
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={0.75}
                      sx={{ mt: 1.25, color: "#4A7448" }}
                    >
                      <Box
                        aria-hidden="true"
                        sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "currentColor" }}
                      />
                      <Typography sx={{ fontSize: 9, fontWeight: 600 }}>
                        Registered
                      </Typography>
                    </Stack>
                    <Box
                      sx={{
                        mt: 1.25,
                        minHeight: 40,
                        px: 1.5,
                        py: 1,
                        borderRadius: 1,
                        bgcolor: "primary.main",
                        color: "common.white",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: 0.75,
                        transition: "background-color 150ms ease",
                        ".MuiCardActionArea-root:hover &": {
                          bgcolor: "primary.dark",
                        },
                      }}
                    >
                      <Typography sx={{ fontSize: 10, fontWeight: 700 }}>
                        View {getSpeciesName(type.name, 2)}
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
