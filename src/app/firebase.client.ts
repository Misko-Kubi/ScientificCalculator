// Import funkce pro inicializaci Firebase aplikace.
import { initializeApp } from 'firebase/app';

// Import služby Firebase Authentication.
import { getAuth } from 'firebase/auth';

// Import služby Firebase Firestore.
import { getFirestore } from 'firebase/firestore';

// Import konfigurace našeho prostředí.
import { environment } from '../environments/environment';

// Inicializace Firebase aplikace pomocí naší konfigurace.
const app = initializeApp(environment.firebase);

// Vytvoření a export společné instance Firebase Authentication.
// Tuto instanci budeme využívat pro přihlašování uživatelů.
export const firebaseAuth = getAuth(app);

// Vytvoření a export společné instance Firestore.
// Databázi využijeme v následujícím cvičení CV08.
export const firestore = getFirestore(app);
