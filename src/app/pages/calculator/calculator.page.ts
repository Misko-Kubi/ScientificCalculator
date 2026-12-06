import { Component, OnInit, inject, signal } from '@angular/core';
import { IonButton, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { ExpressionEvaluatorService } from '../../services/expression-evaluator.service';
import { CalculationHistoryService } from '../../services/calculation-history.service';
import { CalculatorSettingsService } from '../../services/calculator-settings.service';

/**
 * Obrazovka kalkulačky: přijímá stisky tlačítek, skládá výraz,
 * předává jej matematickému parseru a ukládá úspěšné výpočty do historie.
 */
@Component({
  standalone: true,
  selector: 'app-calculator',
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButton],
  templateUrl: './calculator.page.html',
  styleUrl: './calculator.page.scss',
})
export class CalculatorPage implements OnInit {
  // Služby jsou sdílené s ostatními obrazovkami aplikace.
  private readonly evaluator = inject(ExpressionEvaluatorService);
  private readonly history = inject(CalculationHistoryService);
  readonly settings = inject(CalculatorSettingsService);
  // Reaktivní stav displeje: právě zadávaný výraz, výsledek a chybová zpráva.
  readonly expression = signal('');
  readonly result = signal('0');
  readonly error = signal('');
  // Po výpočtu první nová číslice začne nový výraz místo připojení k výsledku.
  private justCalculated = false;

  /** Před prvním použitím načte nastavení a historii z lokálního úložiště. */
  async ngOnInit(): Promise<void> {
    await Promise.all([this.settings.initialize(), this.history.initialize()]);
  }

  /**
   * Zpracuje stisk klávesy. Speciální příkazy (AC, mazání a =) mají
   * vlastní větev; ostatní znaky se připojí k aktuálnímu výrazu.
   */
  async press(value: string): Promise<void> {
    // Haptická odezva běží nezávisle, aby případné zpoždění vibrace nezablokovalo UI.
    void this.feedback();

    this.error.set('');

    if (value === 'AC') {
      this.clear();
      return;
    }

    if (value === '⌫') {
      this.backspace();
      return;
    }

    if (value === '=') {
      await this.calculate();
      return;
    }

    if (this.justCalculated && /[0-9.(πe]/.test(value)) {
      this.expression.set('');
    }

    this.justCalculated = false;
    this.expression.update((current) => current + value);
  }

  /** Vrátí displej do počátečního stavu. */
  private clear(): void {
    this.expression.set('');
    this.result.set('0');
    this.error.set('');
    this.justCalculated = false;
  }

  /** Odstraní poslední znak zadávaného výrazu. */
  private backspace(): void {
    this.expression.update((value) => value.slice(0, -1));
    this.error.set('');
  }

  /**
   * Vyhodnotí aktuální výraz, naformátuje výsledek a uloží výpočet do historie.
   * Chyby parseru se zobrazí uživateli místo pádu aplikace.
   */
  async calculate(): Promise<void> {
    if (!this.expression().trim()) return;
    try {
      const numeric = this.evaluator.evaluate(this.expression(), this.settings.angleMode());
      const formatted = this.formatResult(numeric);
      await this.history.add({
        id: crypto.randomUUID(),
        expression: this.expression(),
        result: formatted,
        createdAt: new Date().toISOString(),
      });
      this.result.set(formatted);
      this.error.set('');
      this.justCalculated = true;
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Výraz se nepodařilo vypočítat');
    }
  }

  /** Zkrátí zobrazení výsledku: celá čísla vypíše přímo, ostatní na 12 platných číslic. */
  private formatResult(value: number): string {
    if (Number.isInteger(value) && Math.abs(value) < 1e15) return String(value);
    return Number(value.toPrecision(12)).toString();
  }

  /**
   * Vyvolá jemnou nativní vibraci, pokud ji uživatel povolil.
   * V běžném webovém prohlížeči nemusí být nativní haptika dostupná.
   */
  private async feedback(): Promise<void> {
    if (!this.settings.hapticsEnabled()) return;
    try { await Haptics.impact({ style: ImpactStyle.Light }); } catch { /* Webový prohlížeč nemusí mít nativní haptiku. */ }
  }
}
