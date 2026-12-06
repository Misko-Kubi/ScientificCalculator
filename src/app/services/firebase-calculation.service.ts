// Injectable zpřístupní službu v celé Angular aplikaci.
// inject umožňuje získat jiné služby bez konstruktoru.
// signal uchovává reaktivní stav cloudové historie.
import { Injectable, inject, signal } from '@angular/core';

// Funkce Firebase Firestore pro práci s kolekcemi a dokumenty.
// onSnapshot průběžně oznamuje změny v databázi.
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

// Datový model záznamu historie naší vědecké kalkulačky.
import type { CalculationRecord } from '../models/calculation.model';

// Služba z CV07 zajistí anonymní přihlášení a poskytne UID uživatele.
import { FirebaseAuthService } from './firebase-auth.service';

@Injectable({ providedIn: 'root' })
export class FirebaseCalculationService {
  // Autentizační služba určí, do které uživatelské kolekce smíme zapisovat.
  private readonly auth = inject(FirebaseAuthService);

  // Interní signál obsahuje aktuální záznamy načtené z Firestore.
  private readonly recordsState = signal<CalculationRecord[]>([]);

  // Signal označuje, zda dorazila první odpověď posluchače nebo chyba.
  private readonly initializedState = signal(false);

  // Signal uchovává případnou chybovou zprávu pro obrazovku Historie.
  private readonly errorState = signal('');

  // Promise zajistí, že se posluchač vytvoří pouze jednou.
  private connectionPromise: Promise<void> | null = null;

  // Veřejné read-only signály může používat šablona, ale nemůže je měnit.
  readonly records = this.recordsState.asReadonly();
  readonly initialized = this.initializedState.asReadonly();
  readonly errorMessage = this.errorState.asReadonly();

  /**
   * Vrátí kolekci výpočtů aktuálně přihlášeného uživatele.
   * UID získáme až po dokončení anonymního přihlášení.
   */
  private async userCalculations() {
    const uid = await this.auth.initialize();

    // Každý uživatel má vlastní podkolekci calculations.
    return collection(firestore, 'users', uid, 'calculations');
  }

  /**
   * Připojí živého posluchače ke kolekci aktuálního uživatele.
   * První i všechny další změny aktualizují Angular signal.
   */
  private async connect(): Promise<void> {
    // Před novým připojením odstraníme případnou starou chybovou zprávu.
    this.errorState.set('');

    try {
      // Nejprve získáme odkaz na kolekci konkrétního uživatele.
      const calculations = await this.userCalculations();

      // Výpočty zobrazíme od nejnovějšího po nejstarší.
      const calculationsQuery = query(
        calculations,
        orderBy('createdAt', 'desc'),
      );

      // Posluchač dostává úvodní stav i každou následnou změnu kolekce.
      onSnapshot(
        calculationsQuery,
        (snapshot) => {
          // ID dokumentu použijeme jako jednoznačné ID záznamu v aplikaci.
          const items = snapshot.docs.map((item) => ({
            ...item.data(),
            id: item.id,
          }) as CalculationRecord);

          // Stav historie mění výhradně callback onSnapshot.
          this.recordsState.set(items);
          this.initializedState.set(true);
          this.errorState.set('');
        },
        (error) => {
          // Například permission-denied při pokusu o přístup k cizím datům.
          console.error('Živou historii se nepodařilo načíst:', error);
          this.errorState.set('Živou historii se nepodařilo načíst.');
          this.initializedState.set(true);
        },
      );
    } catch (error) {
      // Zachytíme také chybu při získávání UID nebo vytváření dotazu.
      console.error('Připojení ke cloudové historii se nezdařilo:', error);
      this.errorState.set('Připojení k historii se nezdařilo.');
      this.initializedState.set(true);
    }
  }

  /**
   * Spustí posluchače pouze při prvním volání.
   * Další návštěvy stránky Historie použijí stejný Promise.
   */
  initialize(): Promise<void> {
    if (this.connectionPromise === null) {
      this.connectionPromise = this.connect();
    }

    return this.connectionPromise;
  }

  /** Uloží nový výpočet do dokumentu pojmenovaného jeho ID. */
  async add(record: CalculationRecord): Promise<void> {
    this.errorState.set('');

    try {
      const calculations = await this.userCalculations();

      // setDoc vytvoří dokument, případně přepíše dokument se stejným ID.
      await setDoc(doc(calculations, record.id), record);

      // Seznam neobnovujeme ručně; změnu doručí posluchač onSnapshot.
    } catch (error) {
      console.error('Záznam se nepodařilo uložit:', error);
      this.errorState.set('Záznam se nepodařilo uložit.');
    }
  }

  /** Odstraní jeden výpočet podle ID jeho Firestore dokumentu. */
  async remove(id: string): Promise<void> {
    this.errorState.set('');

    try {
      const calculations = await this.userCalculations();

      // Odstraníme pouze dokument v kolekci aktuálně přihlášeného uživatele.
      await deleteDoc(doc(calculations, id));

      // Aktualizaci seznamu opět automaticky zajistí onSnapshot.
    } catch (error) {
      console.error('Záznam se nepodařilo odstranit:', error);
      this.errorState.set('Záznam se nepodařilo odstranit.');
    }
  }
}
