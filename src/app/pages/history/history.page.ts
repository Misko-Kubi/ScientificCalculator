// Import základních nástrojů Angularu.
// signal použijeme pro uchování případné chybové zprávy.
import { Component, OnInit, inject, signal } from '@angular/core';

// Import DatePipe pro zobrazování data výpočtu.
import { DatePipe } from '@angular/common';

// Import používaných Ionic komponent.
import {
  AlertController,
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

// Import služby pro práci s lokální historií výpočtů.
import { CalculationHistoryService } from '../../services/calculation-history.service';

// Import naší nové Firebase autentizační služby.
import { FirebaseAuthService } from '../../services/firebase-auth.service';

@Component({
  standalone: true,

  // Registrace komponent používaných v HTML šabloně.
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

  // Existující služba pro lokální ukládání historie.
  // Tuto službu ponecháváme beze změny.
  readonly history = inject(CalculationHistoryService);

  // Nová služba pro Firebase autentizaci.
  readonly auth = inject(FirebaseAuthService);

  // Kontroler pro zobrazování potvrzovacích dialogů.
  private readonly alertController = inject(AlertController);

  // Signal uchovávající případnou chybovou zprávu.
  readonly authError = signal('');

  // Inicializace obrazovky Historie.
  async ngOnInit(): Promise<void> {

    // Nejprve načteme původní lokální historii výpočtů.
    await this.history.initialize();

    try {

      // Následně inicializujeme Firebase přihlášení.
      await this.auth.initialize();

    } catch (error) {

      // Vypíšeme chybu do konzole pro případné ladění.
      console.error('Firebase přihlášení se nezdařilo:', error);

      // Nastavíme zprávu, která se zobrazí uživateli.
      this.authError.set(
        'Přihlášení se nezdařilo. Zkontrolujte konfiguraci Firebase.',
      );
    }
  }

  // Zobrazení potvrzovacího dialogu před vymazáním historie.
  async confirmClear(): Promise<void> {

    const alert = await this.alertController.create({
      header: 'Smazat historii?',
      message: 'Tuto akci nelze vrátit zpět.',

      buttons: [
        {
          text: 'Zrušit',
          role: 'cancel',
        },
        {
          text: 'Smazat',
          role: 'destructive',

          // Po potvrzení odstraníme lokální historii.
          handler: () => {
            void this.history.clear();
          },
        },
      ],
    });

    await alert.present();
  }
}