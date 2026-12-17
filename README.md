# Fight Picks

Aplicació web multiusuari per fer pronòstics de combats d'arts marcials mixtes. Cada usuari inicia sessió amb Google, registra els seus pronòstics (guanyador, mètode i assalt), hi afegeix el resultat real i consulta les seves estadístiques d'encert.

- **Producció:** https://fight-picks-rouge.vercel.app

## Stack

- **Framework:** Next.js (App Router) + React
- **Llenguatge:** TypeScript estricte
- **Estils:** Tailwind CSS (tema fosc, estètica esportiva vermell/negre/blanc)
- **Autenticació i BD:** Firebase Auth (Google) + Cloud Firestore
- **Tests:** Vitest
- **Desplegament:** Vercel (connectat a GitHub)

## Arquitectura

- `src/lib/firebase/`: inicialització singleton de Firebase (client), llegint les claus de `NEXT_PUBLIC_FIREBASE_*`.
- `src/services/`: capa de servei amb **Repository Pattern** (`picksService.ts`). Totes les crides a Firestore viuen aquí; els components no importen mai `firebase/firestore` directament.
- `src/lib/stats.ts`: càlcul d'estadístiques amb **funcions pures** (sense Firebase), testejades amb Vitest (`src/lib/stats.test.ts`).
- `src/context/` + `src/hooks/`: `AuthContext` / `useAuth` per a l'estat d'autenticació.
- `src/types/`: interfícies de domini (`Pick`, `PickMethod`, `Stats`, etc.).
- `src/components/`: components de UI reutilitzables sense lògica de negoci (formulari, llistat, targeta, panell d'estadístiques, pantalla de login).

## Execució en local

1. Instal·la dependències:
   ```bash
   npm install
   ```
2. Crea `.env.local` a partir de l'exemple i omple les claus de Firebase:
   ```bash
   copy .env.local.example .env.local
   ```
3. Arrenca el servidor de desenvolupament:
   ```bash
   npm run dev
   ```
   Obre http://localhost:3000.
4. Executa els tests:
   ```bash
   npm run test
   ```

Altres comandes útils: `npm run lint`, `npx tsc --noEmit`, `npm run build`.

## Configuració de Firebase

1. Crea un projecte a [Firebase Console](https://console.firebase.google.com/).
2. **Authentication:** habilita el proveïdor **Google** i afegeix `localhost` i el domini de Vercel com a dominis autoritzats.
3. **Firestore:** crea una base de dades i publica les regles de `firestore.rules` (cada usuari només pot llegir/crear/editar/esborrar els seus picks):
   ```
   allow read, update, delete: if request.auth != null && request.auth.uid == resource.data.userId;
   allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
   ```
4. A *Project settings > General > Your apps* crea una app web i copia les claus al `.env.local` (`NEXT_PUBLIC_FIREBASE_*`).

## Desplegament a Vercel

1. Importa el repositori a [Vercel](https://vercel.com/).
2. Defineix les variables d'entorn `NEXT_PUBLIC_FIREBASE_*` a *Project Settings > Environment Variables*.
3. Desplega. A Firebase, afegeix el domini de producció (`fight-picks-rouge.vercel.app`) als dominis autoritzats d'Authentication.

## Desenvolupament amb agents d'IA

Aquest projecte s'ha desenvolupat amb suport d'agents d'IA (opencode) seguint unes regles estrictes:

- **`AGENTS.md`:** defineix l'arquitectura, el model de dades, les convencions (TypeScript estricte, cap `any`, components sense imports directes de Firestore, funcions pures per a lògica) i les ordres de verificació obligatòries. L'agent el llegeix per treballar de manera coherent amb el projecte.
- **Skill `revisio-git`:** revisió abans de cada commit (seguretat/secrets, arquitectura Repository Pattern, tests de `stats.ts`, qualitat TypeScript i accessibilitat bàsica) executant lint, tsc, tests i build.
- **Commits atòmics:** cada pas és un commit independent amb Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`), facilitant revisar l'historial i revertir canvis concrets.
- **Ús de `/new`:** s'inicia una conversa nova per tasca per mantenir el context net i focalitzat, evitant arrossegar decisions o errors d'una tasca anterior.

> Cap clau secreta es versiona: `.env.local` és al `.gitignore` i només es publica `.env.local.example`.
