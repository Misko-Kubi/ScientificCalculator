/**
 * Datový model jednoho záznamu historie výpočtů.
 * id slouží k jednoznačné identifikaci, expression uchovává vstup,
 * result vypočtený výsledek a createdAt čas vytvoření záznamu.
 */
export interface CalculationRecord {
  id: string;
  expression: string;
  result: string;
  createdAt: string;
}

/** Povolené režimy úhlů pro goniometrické funkce. */
export type AngleMode = 'DEG' | 'RAD';
