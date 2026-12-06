// Kořenová komponenta drží hlavní Ionic router outlet stále vytvořený.
import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet, IonSpinner } from '@ionic/angular';
import { FirebaseAuthService } from './services/firebase-auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [IonApp, IonRouterOutlet, IonSpinner],
  template: `
    <ion-app>
      <!--
        Router outlet zůstává v DOM po celou dobu života aplikace.
        Jeho podmíněné vytváření a rušení při změně uživatele by mohlo
        narušit navigační historii a přepínání vnořených Ionic záložek.
      -->
      <ion-router-outlet
        [style.visibility]="auth.ready() ? 'visible' : 'hidden'">
      </ion-router-outlet>

      <!-- Překryv se zobrazuje pouze při prvotním obnovení / vytvoření relace. -->
      @if (!auth.ready()) {
        <div class="startup-overlay" role="status" aria-live="polite">
          <ion-spinner aria-hidden="true"></ion-spinner>
          <p>Spouštím kalkulačku…</p>
        </div>
      }
    </ion-app>
  `,
  styles: [`
    /* Překryv zabrání práci s kalkulačkou, než bude připravené UID pro Firestore. */
    .startup-overlay {
      position: fixed;
      inset: 0;
      z-index: 10000;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      background: var(--app-bg, #10131c);
      color: var(--app-text, #f3f5fb);
    }

    .startup-overlay p {
      margin: 0;
      color: var(--app-muted, #929caf);
    }
  `],
})
export class AppComponent {
  // Kořenová komponenta sleduje pouze připravenost autentizace.
  // Anonymní i e-mailový uživatel mají přístup ke všem obrazovkám.
  readonly auth = inject(FirebaseAuthService);
}
