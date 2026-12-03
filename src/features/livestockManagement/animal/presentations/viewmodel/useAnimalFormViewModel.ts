import { useCallback, useState } from "react";
import type {
  CreateAnimalPayload,
  UpdateAnimalPayload,
} from "../../model/entities/Animal";
import { supabaseAnimalRepository } from "../../model/repositories/supabaseAnimalRepository";

export type AnimalFormMode = "add" | "update";

export interface AnimalFormValues {
  name: string;
  identifier_number: string;
  species_id: string;
  sex: string;
  birth_date: string;
  remarks: string;
  animal_group_id: string;
  breed_id: string;
  current_status: string;
}

interface Options {
  mode: AnimalFormMode;
  farmId: string;
  animalId?: string;
  onSaved: () => Promise<void>;
  onClose: () => void;
}

export function useAnimalFormViewModel({
  mode,
  farmId,
  animalId,
  onSaved,
  onClose,
}: Options) {
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const clearError = useCallback(() => setFormError(null), []);
  const reportError = useCallback((message: string) => setFormError(message), []);

  const saveAnimal = useCallback(
    async (form: AnimalFormValues) => {
      setSaving(true);
      setFormError(null);

      try {
        if (mode === "add") {
          const payload: CreateAnimalPayload = {
            farm_id: farmId,
            species_id: Number(form.species_id),
            breed_id: form.breed_id ? Number(form.breed_id) : null,
            animal_group_id: form.animal_group_id || null,
            identifier_number: form.identifier_number.trim(),
            name: form.name.trim(),
            sex: form.sex,
            birth_date: form.birth_date,
            current_status: form.current_status,
            remarks: form.remarks.trim() || null,
          };
          await supabaseAnimalRepository.createAnimal(payload);
        } else {
          if (!animalId) {
            throw new Error("This animal is missing an ID and cannot be updated.");
          }
          const payload: UpdateAnimalPayload = {
            breed_id: form.breed_id ? Number(form.breed_id) : null,
            animal_group_id: form.animal_group_id || null,
            name: form.name.trim(),
            birth_date: form.birth_date,
            current_status: form.current_status,
            remarks: form.remarks.trim(),
          };
          await supabaseAnimalRepository.updateAnimal(animalId, payload);
        }

        await onSaved();
        onClose();
      } catch (error) {
        setFormError(
          error instanceof Error
            ? error.message
            : mode === "add"
              ? "We couldn't add the animal."
              : "We couldn't update this animal.",
        );
      } finally {
        setSaving(false);
      }
    },
    [animalId, farmId, mode, onClose, onSaved],
  );

  return { saving, formError, saveAnimal, clearError, reportError };
}
