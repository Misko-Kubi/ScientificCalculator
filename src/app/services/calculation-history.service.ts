/**
 * Služba pro ukládání historie výpočtů.
 * Angular ji vytváří jako singleton pro celou aplikaci (providedIn: root).
 * Capacitor Preferences ukládá data lokálně v zařízení, takže historie
 * zůstane dostupná i po zavření a opětovném spuštění aplikace.
 */
import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import type { CalculationRecord } from '../models/calculation.model';

// Klíč, pod kterým je historie uložena v lokálním úložišti.
const HISTORY_KEY = 'scientific-calculator.history';
// Ochrana před neomezeným růstem historie. Uchováváme posledních 100 záznamů.
const MAX_RECORDS = 100;

@Injectable({ providedIn: 'root' })
export class CalculationHistoryService {
  // Signál obsahuje aktuální seznam záznamů a automaticky aktualizuje UI.
  readonly records = signal<CalculationRecord[]>([]);
  readonly ready = signal(false);

  /** Načte uložená data. Příznak ready brání opakované inicializaci. */
  async initialize(): Promise<void> {
    if (this.ready()) return;
    try {
      const { value } = await Preferences.get({ key: HISTORY_KEY });
      if (value) {
        const parsed: unknown = JSON.parse(value);
        if (Array.isArray(parsed)) this.records.set(parsed as CalculationRecord[]);
      }
    } catch (error) {
      console.error('Historii se nepodařilo načíst:', error);
      this.records.set([]);
    } finally {
      this.ready.set(true);
    }
  }

  /** Přidá nový výpočet na začátek seznamu a uloží upravenou historii. */
  async add(record: CalculationRecord): Promise<void> {
    const updated = [record, ...this.records()].slice(0, MAX_RECORDS);
    this.records.set(updated);
    await this.persist(updated);
  }

  /** Odstraní jediný záznam podle jeho jedinečného ID. */
  async remove(id: string): Promise<void> {
    const updated = this.records().filter((record) => record.id !== id);
    this.records.set(updated);
    await this.persist(updated);
  }

  /** Vymaže všechny záznamy i jejich uloženou kopii v zařízení. */
  async clear(): Promise<void> {
    this.records.set([]);
    await Preferences.remove({ key: HISTORY_KEY });
  }

  /** Pomocná metoda centralizuje zápis seznamu do Preferences. */
  private async persist(records: CalculationRecord[]): Promise<void> {
    await Preferences.set({ key: HISTORY_KEY, value: JSON.stringify(records) });
  }
}
