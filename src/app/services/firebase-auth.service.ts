// Import Injectable pro zpřístupnění služby v celé aplikaci.
// Import signal pro reaktivní uchovávání UID uživatele.
import { Injectable, signal } from '@angular/core';

// Import funkce pro anonymní přihlášení do Firebase.
import { signInAnonymously } from 'firebase/auth';

// Import společné instance Firebase Authentication.
import { firebaseAuth } from '../firebase.client';

@Injectable({
  providedIn: 'root',
})
export class FirebaseAuthService {

  // Interní signal, který uchovává UID aktuálního uživatele.
  // Na začátku je null, protože uživatel ještě nemusí být přihlášen.
  private readonly userIdState = signal<string | null>(null);

  // Veřejný read-only signal, pomocí kterého mohou ostatní
  // části aplikace sledovat UID uživatele.
  readonly userId = this.userIdState.asReadonly();

  // Uchovává rozpracované přihlášení.
  // Zabraňuje opakovanému spouštění přihlášení při více voláních.
  private signInPromise: Promise<string> | null = null;

  // Metoda zajišťující přihlášení uživatele.
  private async signIn(): Promise<string> {

    // Počkáme na obnovení případné existující Firebase relace.
    await firebaseAuth.authStateReady();

    // Zjistíme, zda už je nějaký uživatel přihlášený.
    let user = firebaseAuth.currentUser;

    // Pokud není, vytvoříme nový anonymní účet.
    if (user === null) {
      const result = await signInAnonymously(firebaseAuth);

      // Získáme informace o nově vytvořeném uživateli.
      user = result.user;
    }

    // Uložíme UID uživatele do našeho signalu.
    this.userIdState.set(user.uid);

    // Vrátíme UID přihlášeného uživatele.
    return user.uid;
  }

  // Veřejná metoda, kterou budou volat jednotlivé stránky aplikace.
  initialize(): Promise<string> {

    // Pokud přihlášení ještě nebylo spuštěno,
    // zahájíme ho a uložíme jeho Promise.
    if (this.signInPromise === null) {
      this.signInPromise = this.signIn();
    }

    // Vracíme stejný Promise všem dalším voláním.
    return this.signInPromise;
  }
}