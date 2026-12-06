/**
 * Kořenová komponenta celé aplikace.
 * IonApp poskytuje základní prostředí Ionicu a IonRouterOutlet
 * je místo, do kterého Angular Router vkládá právě zvolenou stránku.
 */
import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';

// Standalone komponenta – její závislosti se uvádějí přímo v poli imports.
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [IonApp, IonRouterOutlet],
  // Kořenový outlet zobrazuje hlavní navigační strukturu aplikace.
  template: '<ion-app><ion-router-outlet /></ion-app>',
})
export class AppComponent {}
