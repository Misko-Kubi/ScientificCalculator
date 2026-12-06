/**
 * Definice URL cest aplikace.
 * Hlavní skupina /tabs obsahuje tři podstránky a načítá je až při návštěvě
 * (lazy loading), takže se jejich kód nemusí načíst hned při startu.
 */
import { Routes } from '@angular/router';

// Každá položka children představuje jednu obrazovku spodní navigace.
export const routes: Routes = [
  {
    path: 'tabs',
    loadComponent: () => import('./pages/tabs.page').then((m) => m.TabsPage),
    children: [
      { path: 'calculator', loadComponent: () => import('./pages/calculator/calculator.page').then((m) => m.CalculatorPage) },
      { path: 'history', loadComponent: () => import('./pages/history/history.page').then((m) => m.HistoryPage) },
      { path: 'settings', loadComponent: () => import('./pages/settings/settings.page').then((m) => m.SettingsPage) },
      // Prázdná cesta uvnitř /tabs otevře jako výchozí obrazovku kalkulačku.
      { path: '', redirectTo: '/tabs/calculator', pathMatch: 'full' },
    ],
  },
  // Kořenová adresa aplikace vede na kalkulačku.
  { path: '', redirectTo: '/tabs/calculator', pathMatch: 'full' },
  // Neznámá URL se bezpečně vrátí na výchozí obrazovku.
  { path: '**', redirectTo: '/tabs/calculator' },
];
