// Component vytváří stránku, OnInit spouští její inicializaci a inject získá služby.
import { Component, OnInit, inject } from '@angular/core';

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

// Cloudová služba načítá a synchronizuje výpočty přes Firestore.
import { FirebaseCalculationService } from '../../services/firebase-calculation.service';

// Autentizační služba poskytuje UID, které zobrazujeme na stránce.
import { FirebaseAuthService } from '../../services/firebase-auth.service';

@Component({
  standalone: true,

  // Registrace všech komponent a pipe použitých v HTML šabloně.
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
export class HistoryPage implements OnInit {
  // Veřejná vlastnost je přístupná také z HTML šablony.
  readonly calculations = inject(FirebaseCalculationService);

  // Zachováváme zobrazení UID uživatele z předchozího cvičení CV07.
  readonly auth = inject(FirebaseAuthService);

  /** Při otevření stránky spustíme nebo znovu použijeme cloudový posluchač. */
  async ngOnInit(): Promise<void> {
    await this.calculations.initialize();
  }

  /** Předá ID vybraného záznamu cloudové službě k odstranění. */
  async remove(id: string): Promise<void> {
    await this.calculations.remove(id);
  }
}
