// DestroyRef uklidí Firebase posluchač při zničení služby.
// computed a signal zpřístupňují stav autentizace ostatním částem aplikace.
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

// Firebase Auth zajišťuje anonymní účet, registraci, přihlášení a odhlášení.
import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  linkWithCredential,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';

// Použijeme jedinou společnou instanci Firebase Authentication.
import { firebaseAuth } from '../firebase.client';

@Injectable({
  providedIn: 'root',
})
export class FirebaseAuthService {
  // Aktuální uživatel včetně anonymního účtu.
  // Anonymní uživatel je plnohodnotnou identitou pro ukládání cloudové historie.
  private readonly userState = signal<User | null>(null);

  // Určuje, zda Firebase obnovil relaci a případně vytvořil anonymní účet.
  private readonly readyState = signal(false);

  // Chyba se zobrazí například tehdy, když nelze vytvořit anonymní relaci.
  private readonly initializationErrorState = signal('');

  // Veřejné read-only signály může používat Nastavení i cloudová služba.
  readonly user = this.userState.asReadonly();
  readonly ready = this.readyState.asReadonly();
  readonly initializationError = this.initializationErrorState.asReadonly();

  // UID existuje pro anonymního i e-mailového uživatele.
  readonly userId = computed(() => this.user()?.uid ?? null);

  // Společný Promise zabrání vytvoření více anonymních účtů při souběžných voláních.
  private anonymousSignInPromise: Promise<User> | null = null;

  constructor() {
    // Posloucháme obnovení relace, registraci, přihlášení i odhlášení.
    const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
      void this.handleAuthState(user);
    });

    // Při zničení služby odpojíme Firebase posluchač.
    inject(DestroyRef).onDestroy(unsubscribe);
  }

  /**
   * Zpracuje změnu relace. Pokud Firebase nevrátí žádného uživatele,
   * automaticky vytvoří anonymní účet, aby kalkulačka fungovala i bez registrace.
   */
  private async handleAuthState(user: User | null): Promise<void> {
    if (user !== null) {
      this.userState.set(user);
      this.initializationErrorState.set('');
      this.readyState.set(true);
      return;
    }

    // Během vytvoření anonymní relace zatím UID není k dispozici.
    this.userState.set(null);

    try {
      const anonymousUser = await this.ensureAnonymousUser();
      this.userState.set(anonymousUser);
      this.initializationErrorState.set('');
    } catch (error) {
      console.error('Anonymní přihlášení se nezdařilo:', error);
      this.initializationErrorState.set(
        'Nepodařilo se vytvořit anonymní relaci. Zkontrolujte připojení a nastavení Firebase.',
      );
    } finally {
      // Aplikace může pokračovat i v případě chyby autentizace.
      this.readyState.set(true);
    }
  }

  /** Vytvoří anonymní relaci, pokud žádný uživatel právě přihlášený není. */
  private ensureAnonymousUser(): Promise<User> {
    // Pokud již existuje relace, použijeme ji místo vytváření dalšího účtu.
    const currentUser = firebaseAuth.currentUser;
    if (currentUser !== null) {
      return Promise.resolve(currentUser);
    }

    // Souběžná volání sdílejí jeden požadavek na vytvoření anonymního účtu.
    const activePromise = this.anonymousSignInPromise;
    if (activePromise !== null) {
      return activePromise;
    }

    const signInPromise = signInAnonymously(firebaseAuth)
      .then((result) => result.user)
      .finally(() => {
        // Promise uvolníme až po dokončení, aby bylo možné relaci později obnovit.
        if (this.anonymousSignInPromise === signInPromise) {
          this.anonymousSignInPromise = null;
        }
      });

    this.anonymousSignInPromise = signInPromise;
    return signInPromise;
  }

  /**
   * Zaregistruje e-mail a heslo.
   * Pokud je právě aktivní anonymní účet, pouze k němu připojí přihlašovací údaje.
   * UID se tím nezmění, takže uživatel nepřijde o dosavadní cloudovou historii.
   */
  async register(email: string, password: string): Promise<void> {
    await firebaseAuth.authStateReady();

    const currentUser = firebaseAuth.currentUser;
    const credential = EmailAuthProvider.credential(email, password);

    if (currentUser?.isAnonymous) {
      // Propojení anonymního účtu zachová stejné UID i přístup k jeho Firestore datům.
      const result = await linkWithCredential(currentUser, credential);
      this.userState.set(result.user);
      return;
    }

    // Záložní cesta pro případ, že aplikace nemá aktivní anonymní relaci.
    const result = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    this.userState.set(result.user);
  }

  /** Přihlásí existující účet; cloudová historie se přepne na UID tohoto účtu. */
  async login(email: string, password: string): Promise<void> {
    const result = await signInWithEmailAndPassword(firebaseAuth, email, password);
    this.userState.set(result.user);
  }

  /**
   * Odhlásí e-mailový účet a automaticky vytvoří nový anonymní účet.
   * Uživatel tak zůstane v kalkulačce a může ji dál používat jako host.
   */
  async logout(): Promise<void> {
    await signOut(firebaseAuth);

    // Posluchač onAuthStateChanged používá stejný Promise, takže nevzniknou dva účty.
    const anonymousUser = await this.ensureAnonymousUser();
    this.userState.set(anonymousUser);
    this.initializationErrorState.set('');
  }
}
