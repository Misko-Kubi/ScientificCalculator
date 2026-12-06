// Component vytváří stránku Historie.
import { Component, inject } from '@angular/core';

// DatePipe převádí ISO datum uložené u výpočtu na čitelný místní čas.
import { DatePipe } from '@angular/common';

// Ionic komponenty použité v šabloně Historie.
import {
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

// Cloudová služba automaticky sleduje historii aktuálního uživatele.
import { FirebaseCalculationService } from '../../services/firebase-calculation.service';

// Autentizace poskytuje informaci, zda uživatel pracuje anonymně nebo pod e-mailem.
import { FirebaseAuthService } from '../../services/firebase-auth.service';

@Component({
  standalone: true,
  imports: [
    DatePipe,
    IonButton,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './history.page.html',
  styleUrl: './history.page.scss',
})
export class HistoryPage {
  // Cloudová historie reaguje automaticky na změnu UID a nové dokumenty.
  readonly calculations = inject(FirebaseCalculationService);

  // Zobrazíme, zda se historie ukládá pod anonymním nebo e-mailovým účtem.
  readonly auth = inject(FirebaseAuthService);

  /** Předá ID vybraného záznamu cloudové službě k odstranění. */
  async remove(id: string): Promise<void> {
    await this.calculations.remove(id);
  }
}
