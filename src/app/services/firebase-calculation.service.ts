// Injectable zpřístupní službu v celé Angular aplikaci.
// computed vytváří odvozený stav, effect reaguje na změnu UID a signal uchovává data.
import { Injectable, computed, effect, inject, signal } from '@angular/core';

// Funkce Firestore pro práci s kolekcemi a dokumenty.
// onSnapshot vrací funkci, kterou použijeme k odpojení posluchače.
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';

// Společná instance Firestore inicializovaná ve firebase.client.ts.
import { firestore } from '../firebase.client';

// Datový model jednoho záznamu historie kalkulačky.
import type { CalculationRecord } from '../models/calculation.model';

// Autentizační služba poskytuje UID aktuálně přihlášeného uživatele.
import { FirebaseAuthService } from './firebase-auth.service';

@Injectable({ providedIn: 'root' })
export class FirebaseCalculationService {
  // Autentizační služba určuje, ke které uživatelské kolekci se připojíme.
  private readonly auth = inject(FirebaseAuthService);

  // UID vlastníka, pro kterého jsou právě načtené záznamy platné.
  private readonly owner = signal<string | null>(null);

  // Interní signály uchovávají data, stav prvního načtení a případnou chybu.
  private readonly recordsState = signal<CalculationRecord[]>([]);
  private readonly initializedState = signal(false);
  private readonly errorState = signal('');

  // Historie je připravená pouze tehdy, pokud její vlastník odpovídá aktuálnímu UID.
  // Při přepnutí účtu se tak předchozí historie ihned skryje.
  readonly initialized = computed(
    () => this.owner() === this.auth.userId() && this.initializedState(),
  );

  // Záznamy zobrazujeme jen po načtení historie pro aktuální účet.
  readonly records = computed(() => (this.initialized() ? this.recordsState() : []));

  // Chybovou zprávu zobrazujeme pouze účtu, u kterého chyba vznikla.
  readonly errorMessage = computed(
    () => (this.owner() === this.auth.userId() ? this.errorState() : ''),
  );

  constructor() {
    // Efekt sleduje UID přihlášeného uživatele a při jeho změně přepne Firestore posluchač.
    effect((onCleanup) => {
      const uid = this.auth.userId();

      // Označíme vlastníka nového stavu a okamžitě vyčistíme předchozí historii.
      this.owner.set(uid);
      this.recordsState.set([]);
      this.initializedState.set(false);
      this.errorState.set('');

      // Bez přihlášeného uživatele se ke kolekci Firestore nepřipojujeme.
      if (uid !== null) {
        const unsubscribe = this.connect(uid);

        // Při odhlášení, změně účtu nebo zničení efektu odpojíme starého posluchače.
        if (unsubscribe) {
          onCleanup(unsubscribe);
        }
      }
    });
  }

  /** Vrátí kolekci výpočtů konkrétního uživatele. */
  private userCalculations(uid: string) {
    // UID je součástí cesty, takže každý účet má vlastní podkolekci.
    return collection(firestore, 'users', uid, 'calculations');
  }

  /** Připojí živého posluchače pro zadané UID a vrátí funkci pro jeho odpojení. */
  private connect(uid: string): (() => void) | undefined {
    this.errorState.set('');

    try {
      // Odkaz na kolekci aktuálního uživatele získáme synchronně.
      const calculations = this.userCalculations(uid);

      // Výpočty seřadíme od nejnovějšího po nejstarší.
      const calculationsQuery = query(calculations, orderBy('createdAt', 'desc'));

      // onSnapshot vrací funkci unsubscribe, kterou uklidí konstruktor při změně UID.
      return onSnapshot(
        calculationsQuery,
        (snapshot) => {
          // Ignorujeme případnou opožděnou událost z předchozího účtu.
          if (this.auth.userId() !== uid) {
            return;
          }

          // ID dokumentu použijeme jako jednoznačné ID záznamu v aplikaci.
          const items = snapshot.docs.map((item) => ({
            ...item.data(),
            id: item.id,
          }) as CalculationRecord);

          // Aktualizujeme historii a označíme první načtení za dokončené.
          this.recordsState.set(items);
          this.initializedState.set(true);
          this.errorState.set('');
        },
        (error) => {
          // Chybu starého účtu po přepnutí ignorujeme.
          if (this.auth.userId() !== uid) {
            return;
          }

          // Zobrazíme chybu pouze aktuálnímu účtu a označíme první načtení za dokončené.
          console.error('Živou historii se nepodařilo načíst:', error);
          this.errorState.set('Živou historii se nepodařilo načíst.');
          this.initializedState.set(true);
        },
      );
    } catch (error) {
      // Zachytíme synchronní chybu při sestavení kolekce nebo dotazu.
      if (this.auth.userId() === uid) {
        console.error('Připojení ke cloudové historii se nezdařilo:', error);
        this.errorState.set('Připojení k historii se nezdařilo.');
        this.initializedState.set(true);
      }

      // Pokud posluchač nevznikl, není co odpojovat.
      return undefined;
    }
  }

  /** Uloží nový výpočet do dokumentu pojmenovaného jeho ID. */
  async add(record: CalculationRecord): Promise<void> {
    // UID zachytíme na začátku operace a nepoužijeme anonymní ani odhlášený účet.
    const uid = this.auth.userId();
    if (uid === null) {
      return;
    }

    this.errorState.set('');

    try {
      const calculations = this.userCalculations(uid);

      // setDoc vytvoří dokument, případně přepíše dokument se stejným ID.
      await setDoc(doc(calculations, record.id), record);

      // Seznam neobnovujeme ručně; změnu doručí posluchač onSnapshot.
    } catch (error) {
      // Opožděnou chybu předchozího účtu nezobrazujeme novému uživateli.
      if (this.auth.userId() === uid) {
        console.error('Záznam se nepodařilo uložit:', error);
        this.errorState.set('Záznam se nepodařilo uložit.');
      }
    }
  }

  /** Odstraní jeden výpočet podle ID jeho Firestore dokumentu. */
  async remove(id: string): Promise<void> {
    // UID zachytíme před asynchronní operací, aby se použila správná cesta.
    const uid = this.auth.userId();
    if (uid === null) {
      return;
    }

    this.errorState.set('');

    try {
      const calculations = this.userCalculations(uid);

      // Odstraníme pouze dokument v kolekci aktuálního uživatele.
      await deleteDoc(doc(calculations, id));

      // Aktualizaci seznamu automaticky zajistí onSnapshot.
    } catch (error) {
      // Opožděnou chybu předchozího účtu nezobrazujeme novému uživateli.
      if (this.auth.userId() === uid) {
        console.error('Záznam se nepodařilo odstranit:', error);
        this.errorState.set('Záznam se nepodařilo odstranit.');
      }
    }
  }
}
