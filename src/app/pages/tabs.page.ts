/**
 * Komponenta spodní navigace.
 * IonTabs si v aktuální verzi Ionicu vytváří vlastní router outlet,
 * proto sem nepřidáváme další IonRouterOutlet ručně.
 * Každé tlačítko identifikuje svou cestu vlastností tab.
 */
import { Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';

@Component({
  standalone: true,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="calculator">
          <ion-icon name="calculator-outline"></ion-icon>
          <ion-label>Kalkulačka</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="history">
          <ion-icon name="time-outline"></ion-icon>
          <ion-label>Historie</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="settings">
          <ion-icon name="settings-outline"></ion-icon>
          <ion-label>Nastavení</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {}
