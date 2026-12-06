import { Component, OnInit, inject } from '@angular/core';
import { IonContent, IonHeader, IonItem, IonLabel, IonList, IonNote, IonSegment, IonSegmentButton, IonTitle, IonToggle, IonToolbar } from '@ionic/angular';
import { CalculatorSettingsService } from '../../services/calculator-settings.service';
import type { AngleMode } from '../../models/calculation.model';

/** Obrazovka, na které uživatel mění úhlovou jednotku, haptiku a motiv. */
@Component({
  standalone: true,
  imports: [IonContent, IonHeader, IonItem, IonLabel, IonList, IonNote, IonSegment, IonSegmentButton, IonTitle, IonToggle, IonToolbar],
  templateUrl: './settings.page.html',
  styleUrl: './settings.page.scss',
})
export class SettingsPage implements OnInit {
  // Používá stejnou instanci nastavení jako kalkulačka.
  readonly settings = inject(CalculatorSettingsService);
  /** Načte uložené hodnoty před zobrazením přepínačů. */
  async ngOnInit(): Promise<void> { await this.settings.initialize(); }
  /** Převede hodnotu segmentového přepínače na typ DEG/RAD a uloží ji. */
  async changeAngle(event: CustomEvent): Promise<void> { await this.settings.setAngleMode(event.detail.value as AngleMode); }
  /** Zpracuje přepnutí haptické odezvy. */
  async changeHaptics(event: CustomEvent): Promise<void> { await this.settings.setHaptics(Boolean(event.detail.checked)); }
  /** Zpracuje přepnutí světlého/tmavého motivu. */
  async changeTheme(event: CustomEvent): Promise<void> { await this.settings.setDarkTheme(Boolean(event.detail.checked)); }
}
