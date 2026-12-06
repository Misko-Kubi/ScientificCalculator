# Vědecká kalkulačka

Závěrečný týmový projekt do předmětu **Programování mobilních aplikací (AP5PM)**. Vědecká kalkulačka je hybridní aplikace vytvořená pomocí Ionicu a Angularu. Lze ji spouštět ve webovém prohlížeči a připravovat pro Android prostřednictvím Capacitoru.

Aplikace nabízí základní i vybrané vědecké matematické operace, přepínání úhlových jednotek, historii výpočtů synchronizovanou přes cloud a správu uživatelského účtu. Při prvním spuštění se uživatel přihlásí anonymně, takže může kalkulačku používat bez registrace. V Nastavení může anonymní účet propojit s e-mailovou adresou a heslem, přihlásit se k existujícímu účtu nebo se odhlásit zpět do anonymního režimu.

## Funkce aplikace

### Kalkulačka

- Základní operace: sčítání, odčítání, násobení, dělení a modulo.
- Závorky, desetinná čísla, mocniny a faktoriál.
- Vědecké funkce dostupné na klávesnici: `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `sqrt`, `log` a `ln`.
- Konstanty π a e.
- Přepínání úhlových jednotek **DEG/RAD**.
- Bezpečný parser matematických výrazů typu recursive-descent. Uživatelský vstup se nespouští jako JavaScript; parser nepoužívá `eval()` ani `Function()`.
- Parser podporuje také funkce `cbrt`, `abs`, `sinh`, `cosh`, `tanh`, `log2`, `exp`, `floor`, `ceil` a `round`.
- Chybové stavy, například dělení nulou nebo neplatný výraz, se zobrazují v uživatelském rozhraní.

### Historie a cloudové ukládání

- Každý úspěšný výpočet se ukládá do Cloud Firestore.
- Historie je oddělena podle UID uživatele v cestě `users/{uid}/calculations/{calculationId}`.
- Změny historie se sledují v reálném čase pomocí `onSnapshot()`.
- Přidání nebo odstranění výpočtu se automaticky projeví i v dalších otevřených oknech přihlášených ke stejnému účtu.
- Bezpečnostní pravidla Firestore povolují uživateli přístup pouze k jeho vlastní kolekci výpočtů.

### Uživatelský účet

- Při prvním spuštění aplikace se automaticky vytvoří anonymní Firebase účet.
- Uživatel může v Nastavení vytvořit účet pomocí e-mailu a hesla nebo se přihlásit k existujícímu účtu.
- Při vytvoření účtu z anonymního režimu se použije `linkWithCredential()`. Tím se zachová původní UID a dosavadní cloudová historie.
- Odhlášení e-mailového účtu automaticky vytvoří novou anonymní relaci.
- Přihlášení ke stejnému e-mailovému účtu na jiném zařízení zpřístupní historii tohoto účtu.

### Nastavení a uživatelské rozhraní

- Tři hlavní obrazovky: **Kalkulačka**, **Historie** a **Nastavení**.
- Ukládání úhlové jednotky, tmavého/světlého vzhledu a volby haptické odezvy lokálně pomocí Capacitor Preferences.
- Volitelná haptická odezva pomocí Capacitor Haptics; dostupnost závisí na platformě a zařízení.
- Responzivní rozhraní založené na komponentách Ionic.

## Použité technologie

| Technologie / knihovna | Využití |
|---|---|
| **Ionic 9** | Uživatelské rozhraní a navigační komponenty |
| **Angular 22** | Struktura aplikace, komponenty, směrování a reaktivní stav |
| **TypeScript 6** | Implementace aplikační logiky |
| **Capacitor 8.5** | Propojení webové aplikace s nativním Android prostředím |
| **Firebase JavaScript SDK 12** | Klientská integrace Firebase |
| **Firebase Authentication** | Anonymní účty a přihlášení e-mailem a heslem |
| **Cloud Firestore** | Cloudová historie výpočtů a synchronizace v reálném čase |
| **Capacitor Preferences 8** | Lokální ukládání nastavení aplikace |
| **Capacitor Haptics 8** | Haptická odezva na podporovaných zařízeních |
| **Ionicons 8** | Ikony v uživatelském rozhraní |
| **RxJS 7** | Reaktivní nástroje používané v Angular/Ionic ekosystému |

Konkrétní rozsahy verzí závislostí jsou uvedeny v `package.json` a přesné nainstalované verze jsou uzamčeny v `package-lock.json`. Požadovaná hlavní verze Node.js je uvedena v souboru `.nvmrc` (26).

## Požadavky na prostředí

### Pro vývoj a webové spuštění

- Node.js **26** (verze uvedená v `.nvmrc`).
- npm dodávaný s instalací Node.js.
- Git.
- Připojení k internetu pro instalaci balíčků a používání Firebase.

### Pro sestavení Android aplikace

- Android SDK, včetně platformy **Android API 36** a potřebných Build Tools a Platform Tools.
- JDK kompatibilní s použitou verzí Android Gradle Pluginu; pro projekt je doporučen JDK 21.
- Android Studio je doporučeno pro správu SDK, emulátoru a spuštění aplikace. Samotné sestavení lze provést také pomocí Gradle Wrapperu v adresáři `android/`.

Projekt používá Gradle Wrapper **8.14.3**, Android Gradle Plugin **8.13.0**, `minSdkVersion` 24 a `targetSdkVersion` 36. Tyto hodnoty jsou definovány v Android části projektu.

## Instalace a spuštění ve webovém prohlížeči

V kořenovém adresáři projektu spusťte:

```bash
# Přepnutí na požadovanou hlavní verzi Node.js
nvm install 26
nvm use 26

# Instalace přesné sady závislostí podle package-lock.json
npm ci

# Spuštění vývojového serveru
npm start
```

Aplikace se standardně otevře na adrese:

```text
http://localhost:4200
```

Příkaz `npm start` spouští Angular vývojový server pro projekt `scientific-calculator`. Během vývoje se změny zdrojových souborů průběžně promítají do prohlížeče.

### Produkční webový build

```bash
npm run build
```

Alternativně lze použít:

```bash
npm run build:ionic
```

Sestavená webová aplikace se ukládá do adresáře `www/`.

## Sestavení Android aplikace

Adresář `android/` je již součástí repozitáře. Při běžném sestavení proto znovu nespouštějte `npx cap add android` – tento příkaz slouží pouze k přidání Android platformy do projektu, ve kterém ještě není vytvořena.

### 1. Sestavení webové části a synchronizace s Androidem

V kořenovém adresáři projektu spusťte:

```bash
npm ci
npm run android:sync
```

Skript `android:sync` nejprve sestaví webovou aplikaci a poté pomocí `cap sync android` zkopíruje výsledné soubory do Android projektu a synchronizuje Capacitor pluginy.

### 2. Sestavení debug APK

Ve Windows PowerShellu:

```powershell
cd android
.\gradlew.bat assembleDebug
```

V Linuxu nebo macOS:

```bash
cd android
./gradlew assembleDebug
```

Výsledný instalační soubor bude uložen zde:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

Po změně webového zdrojového kódu znovu spusťte `npm run android:sync` a poté sestavte APK.

### Otevření projektu v Android Studiu

Pokud je Android Studio nainstalované, lze projekt otevřít příkazem z kořenového adresáře:

```bash
npm run android:open
```

## Struktura projektu

```text
ScientificCalculator/
├── android/                          # Nativní Android projekt a Gradle Wrapper
├── assets/                           # Zdrojové ikony aplikace
├── firestore.rules                   # Bezpečnostní pravidla Cloud Firestore
├── src/
│   ├── app/
│   │   ├── models/
│   │   │   └── calculation.model.ts  # Datový model výpočtu a úhlové jednotky
│   │   ├── pages/
│   │   │   ├── calculator/           # Obrazovka a klávesnice kalkulačky
│   │   │   ├── history/              # Cloudová historie výpočtů
│   │   │   ├── settings/             # Nastavení a správa uživatelského účtu
│   │   │   └── tabs.page.ts          # Spodní navigace
│   │   ├── services/
│   │   │   ├── expression-evaluator.service.ts
│   │   │   ├── calculator-settings.service.ts
│   │   │   ├── firebase-auth.service.ts
│   │   │   ├── firebase-calculation.service.ts
│   │   │   └── calculation-history.service.ts 
│   │   ├── app.component.ts          # Kořenová komponenta
│   │   ├── app.routes.ts             # Konfigurace navigace
│   │   └── firebase.client.ts        # Inicializace Firebase Auth a Firestore
│   ├── environments/                 # Konfigurace Firebase pro prostředí
│   ├── assets/                       # Grafické prostředky webové aplikace
│   ├── global.scss                   # Globální styly a motivy
│   ├── index.html
│   └── main.ts                       # Vstupní bod Angular aplikace
├── capacitor.config.ts               # Konfigurace Capacitoru
├── angular.json                      # Konfigurace Angular CLI
├── ionic.config.json                 # Konfigurace Ionic CLI
├── package.json                      # Závislosti a npm skripty
├── package-lock.json                 # Uzamčené verze závislostí
└── tsconfig.json                     # Konfigurace TypeScriptu
```

Poznámka: `CalculationHistoryService` je v projektu ponechána jako původní lokální implementace. Aktivní historie používaná kalkulačkou a obrazovkou Historie je v aktuální verzi zajišťována službou `FirebaseCalculationService` prostřednictvím Cloud Firestore.

## Rozdělení práce v týmu


- **Denis Bruštík – kalkulačka a uživatelské rozhraní:** návrh obrazovek a spodní navigace, klávesnice kalkulačky, parser matematických výrazů, vědecké funkce, volba DEG/RAD, vzhled aplikace a lokální ukládání nastavení.
- **Michal Kubiš – cloudové funkce a integrace:** konfigurace Firebase, anonymní autentizace, registrace a přihlášení e-mailem a heslem, propojení anonymního účtu se zachováním UID, ukládání a synchronizace historie ve Firestore, bezpečnostní pravidla a Android synchronizace přes Capacitor.

## Testování a známá omezení

- Základní funkčnost kalkulačky, cloudového ukládání, přepínání účtů a synchronizace historie byla ověřována manuálně.
- Haptická odezva závisí na podpoře platformy a zařízení; v běžném webovém prohlížeči nemusí být dostupná.

## Licence a zdroje

Projekt je studentská práce vytvořená pro předmět AP5PM. Použité knihovny a jejich licence jsou uvedeny v metadatech příslušných balíčků a v `package.json` / `package-lock.json`.
