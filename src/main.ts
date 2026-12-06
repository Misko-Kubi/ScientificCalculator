/**
 * Vstupní bod Angular aplikace.
 * Zaregistruje používané Ionicons a spustí kořenovou komponentu.
 * Poskytovatelé (providers) zpřístupní Ionic komponenty a Angular Router.
 */
import { bootstrapApplication } from '@angular/platform-browser';
import { provideIonicAngular } from '@ionic/angular';
import { provideRouter } from '@angular/router';
import { addIcons } from 'ionicons';
import { calculatorOutline, timeOutline, settingsOutline, trashOutline, copyOutline, backspaceOutline, moonOutline, sunnyOutline } from 'ionicons/icons';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

// Registrace ikon podle jejich názvů použitých v navigaci a dalších obrazovkách.
addIcons({ calculatorOutline, timeOutline, settingsOutline, trashOutline, copyOutline, backspaceOutline, moonOutline, sunnyOutline });

// Spuštění samostatné (standalone) Angular aplikace bez klasického AppModule.
bootstrapApplication(AppComponent, {
  providers: [provideIonicAngular(), provideRouter(routes)],
// Případná chyba při startu se vypíše do konzole, aby šla diagnostikovat.
}).catch((error) => console.error(error));
