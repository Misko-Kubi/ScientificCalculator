/**
 * Centrální správa uživatelských nastavení kalkulačky.
 * Aktuální hodnoty jsou uloženy v Angular signálech a jejich trvalé
 * kopie v Capacitor Preferences. Všechny obrazovky tak pracují
 * se stejnými hodnotami nastavení.
 */
import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import type { AngleMode } from '../models/calculation.model';

// Samostatné klíče umožňují načítat a ukládat jednotlivé volby.
const MODE_KEY = 'calculator.angle-mode';
const HAPTICS_KEY = 'calculator.haptics';
const THEME_KEY = 'calculator.theme';

@Injectable({ providedIn: 'root' })
export class CalculatorSettingsService {
  // Výchozí režim je DEG; uživatel jej může změnit na RAD.
  readonly angleMode = signal<AngleMode>('DEG');
  readonly hapticsEnabled = signal(true);
  readonly darkTheme = signal(true);
  readonly ready = signal(false);

  /** Načte všechna nastavení najednou a po načtení aplikuje zvolený motiv. */
  async initialize(): Promise<void> {
    if (this.ready()) return;
    const [mode, haptics, theme] = await Promise.all([
      Preferences.get({ key: MODE_KEY }), Preferences.get({ key: HAPTICS_KEY }), Preferences.get({ key: THEME_KEY }),
    ]);
    if (mode.value === 'DEG' || mode.value === 'RAD') this.angleMode.set(mode.value);
    if (haptics.value !== null) this.hapticsEnabled.set(haptics.value === 'true');
    if (theme.value !== null) this.darkTheme.set(theme.value === 'dark');
    this.applyTheme();
    this.ready.set(true);
  }

  /** Změní úhlovou jednotku a současně ji trvale uloží. */
  async setAngleMode(mode: AngleMode): Promise<void> {
    this.angleMode.set(mode);
    await Preferences.set({ key: MODE_KEY, value: mode });
  }

  /** Zapne nebo vypne haptickou odezvu a uloží volbu uživatele. */
  async setHaptics(enabled: boolean): Promise<void> {
    this.hapticsEnabled.set(enabled);
    await Preferences.set({ key: HAPTICS_KEY, value: String(enabled) });
  }

  /** Změní světlý/tmavý motiv, uloží jej a ihned aktualizuje dokument. */
  async setDarkTheme(enabled: boolean): Promise<void> {
    this.darkTheme.set(enabled);
    await Preferences.set({ key: THEME_KEY, value: enabled ? 'dark' : 'light' });
    this.applyTheme();
  }

  /** Třída na kořenovém HTML elementu aktivuje odpovídající CSS proměnné. */
  private applyTheme(): void {
    document.documentElement.classList.toggle('light-theme', !this.darkTheme());
  }
}
