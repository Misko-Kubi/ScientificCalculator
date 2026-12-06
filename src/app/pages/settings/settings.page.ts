// Component vytváří stránku, inject získává služby a signal uchovává stav formuláře.
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, type NgForm } from '@angular/forms';

// FirebaseError umožňuje zobrazit srozumitelné zprávy místo technických kódů.
import { FirebaseError } from 'firebase/app';

// Ionic komponenty pro nastavení a přihlašovací formulář.
import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/angular';

import { CalculatorSettingsService } from '../../services/calculator-settings.service';
import { FirebaseAuthService } from '../../services/firebase-auth.service';
import type { AngleMode } from '../../models/calculation.model';

/** Obrazovka pro nastavení kalkulačky a správu anonymního/e-mailového účtu. */
@Component({
  standalone: true,
  imports: [
    FormsModule,
    IonButton,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonSegment,
    IonSegmentButton,
    IonSpinner,
    IonTitle,
    IonToggle,
    IonToolbar,
  ],
  templateUrl: './settings.page.html',
  styleUrl: './settings.page.scss',
})
export class SettingsPage implements OnInit {
  // Stávající služba ukládá motiv, haptiku a úhlovou jednotku lokálně.
  readonly settings = inject(CalculatorSettingsService);

  // Autentizační služba automaticky vytvoří anonymního uživatele při prvním spuštění.
  readonly auth = inject(FirebaseAuthService);

  // Stav uzamkne formulář během registrace, přihlášení nebo odhlášení.
  readonly authBusy = signal(false);

  // Chyby autentizace zobrazíme přímo na stránce Nastavení.
  readonly authError = signal('');

  // Ve výchozím stavu nabízíme vytvoření účtu, které zachová anonymní historii.
  registering = true;
  email = '';
  password = '';

  /** Načte uložené hodnoty před zobrazením přepínačů. */
  async ngOnInit(): Promise<void> {
    await this.settings.initialize();
  }

  /** Převede hodnotu segmentového přepínače na typ DEG/RAD a uloží ji. */
  async changeAngle(event: CustomEvent): Promise<void> {
    await this.settings.setAngleMode(event.detail.value as AngleMode);
  }

  /** Zpracuje přepnutí haptické odezvy. */
  async changeHaptics(event: CustomEvent): Promise<void> {
    await this.settings.setHaptics(Boolean(event.detail.checked));
  }

  /** Zpracuje přepnutí světlého/tmavého motivu. */
  async changeTheme(event: CustomEvent): Promise<void> {
    await this.settings.setDarkTheme(Boolean(event.detail.checked));
  }

  /** Přepne mezi propojením hostovského účtu a přihlášením k existujícímu účtu. */
  toggleAuthMode(): void {
    this.registering = !this.registering;
    this.authError.set('');
    this.password = '';
  }

  /** Odešle formulář a podle zvoleného režimu propojí nebo přihlásí účet. */
  async submitAuth(form: NgForm): Promise<void> {
    const email = this.email.trim();
    if (form.invalid || !email || this.authBusy()) {
      return;
    }

    this.authError.set('');
    this.authBusy.set(true);

    try {
      if (this.registering) {
        // Registrace propojí e-mail s aktuálním anonymním UID a zachová jeho historii.
        await this.auth.register(email, this.password);
      } else {
        // Přihlášení přepne aplikaci na historii již existujícího e-mailového účtu.
        await this.auth.login(email, this.password);
      }

      this.password = '';
      this.registering = true;
    } catch (error) {
      this.authError.set(this.messageFor(error));
    } finally {
      this.authBusy.set(false);
    }
  }

  /** Odhlásí e-mailový účet a pokračuje v novém anonymním režimu. */
  async logout(): Promise<void> {
    if (this.authBusy()) {
      return;
    }

    this.authError.set('');
    this.authBusy.set(true);

    try {
      await this.auth.logout();
      this.email = '';
      this.password = '';
      this.registering = true;
    } catch (error) {
      this.authError.set(this.messageFor(error));
    } finally {
      this.authBusy.set(false);
    }
  }

  /** Převede známé chyby Firebase Authentication na české zprávy. */
  private messageFor(error: unknown): string {
    const code = error instanceof FirebaseError ? error.code : '';

    switch (code) {
      case 'auth/invalid-email':
        return 'Zadejte platnou e-mailovou adresu.';
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'Zkontrolujte e-mail a heslo.';
      case 'auth/email-already-in-use':
      case 'auth/credential-already-in-use':
        return 'Tento e-mail už má účet. Přepněte na přihlášení.';
      case 'auth/weak-password':
      case 'auth/password-does-not-meet-requirements':
        return 'Zvolte silnější heslo podle požadavků Firebase.';
      case 'auth/network-request-failed':
        return 'Zkontrolujte připojení k internetu a zkuste to znovu.';
      case 'auth/operation-not-allowed':
        return 'Požadovaný způsob přihlášení není povolený ve Firebase Console.';
      case 'auth/requires-recent-login':
        return 'Z bezpečnostních důvodů se znovu přihlaste a akci opakujte.';
      default:
        return 'Akci se nepodařilo dokončit. Zkuste to znovu.';
    }
  }
}
