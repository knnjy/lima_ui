export class HealthCatalogEndpoint {
  private static readonly BASE_URL = "/me/health";

  // SYMPTOMS
  static readonly SYMPTOMS = `${this.BASE_URL}/symptoms`;
  static readonly SYMPTOM = (symptomId: string) =>
    `${this.BASE_URL}/symptoms/${encodeURIComponent(symptomId)}`;

  // VACCINES
  static readonly VACCINES = `${this.BASE_URL}/vaccines`;
  static readonly VACCINE = (vaccineId: string) =>
    `${this.BASE_URL}/vaccines/${encodeURIComponent(vaccineId)}`;

  // MEDICINES
  static readonly MEDICINES = `${this.BASE_URL}/medicines`;
  static readonly MEDICINE = (medicineId: string) =>
    `${this.BASE_URL}/medicines/${encodeURIComponent(medicineId)}`;
}

