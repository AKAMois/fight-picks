# AGENTS.md - Regles i Arquitectura del Projecte

## 1. Descripció del Projecte

"Fight Picks": aplicació web multiusuari per fer pronòstics de combats d'arts marcials mixtes (UFC).
Cada usuari inicia sessió amb Google, registra els seus pronòstics (guanyador, mètode i assalt),
després hi afegeix el resultat real i consulta les seves estadístiques d'encert.
Desplegament continu a Vercel.

## 2. Stack Tecnològic Obligatori

- **Framework:** Next.js (App Router, versió estable més recent).
- **Llenguatge:** TypeScript estricte (`"strict": true`). Prohibit `any`.
- **Estils:** Tailwind CSS. Tema fosc, estètica esportiva (vermell, negre i blanc).
- **Autenticació i BD:** Firebase (Auth amb Google Provider + Cloud Firestore).
- **Tests:** Vitest per a la lògica de negoci.
- **Desplegament:** Vercel connectat a GitHub.
- **Idioma de la interfície:** català. Codi (variables, funcions) en anglès.
- No facis servir logotips ni marques registrades (UFC): només text.

## 3. Model de dades (Firestore)

Col·lecció `picks`. Cada document:

- `userId` (string, uid de Firebase Auth) — obligatori
- `event` (string, ex: "UFC 312"), `eventDate` (string ISO)
- `fighterA`, `fighterB` (string), `weightClass` (string)
- `pickWinner` ("A" | "B"), `pickMethod` ("KO/TKO" | "Submission" | "Decision"), `pickRound` (1-5 | null)
- `confidence` (1-5)
- `status` ("pending" | "resolved")
- `resultWinner` ("A" | "B" | null), `resultMethod` (mateix tipus | null), `resultRound` (number | null)
- `createdAt` (timestamp)

## 4. Funcionalitats

- Login/logout amb Google. Rutes protegides: sense sessió només es veu la pàgina d'inici.
- Crear, editar i esborrar pronòstics.
- Marcar el resultat d'un combat (passa a `resolved`).
- Llistat agrupat per esdeveniment, amb filtre per estat (pendents / resolts).
- Panell d'estadístiques: total, % d'encert del guanyador, % de mètode exacte,
  ratxa actual d'encerts, encerts per mètode i nombre de pendents.

## 5. Arquitectura i Patrons

- `src/lib/firebase/`: inicialització singleton de Firebase (client).
- `src/services/`: Repository Pattern. Totes les crides a Firestore aquí.
  Els components **mai** importen `firebase/firestore` directament.
- `src/lib/stats.ts`: càlcul d'estadístiques amb **funcions pures** (sense Firebase), testejades amb Vitest.
- `src/context/` o `src/hooks/`: `AuthContext` / `useAuth`.
- `src/types/`: interfícies (`Pick`, `PickMethod`, `Stats`...).
- `src/components/`: components reutilitzables sense lògica de negoci.
- `'use client'` només als components que ho necessitin.

## 6. Seguretat

- Claus de Firebase a `.env.local` amb prefix `NEXT_PUBLIC_FIREBASE_*`. Mai hardcode.
- Fitxer `firestore.rules` a l'arrel: només llegir/editar/esborrar si
  `request.auth != null && request.auth.uid == resource.data.userId`
  (i `request.resource.data.userId` en crear).

## 7. Git

- Commits atòmics amb Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`).
- `.env.local` i `.env*.local` sempre al `.gitignore`.
- No facis `git push` sense confirmació explícita de l'usuari.

## 8. Verificació abans de cada commit

1. `npm run lint`
2. `npx tsc --noEmit`
3. `npm run test` (Vitest)
4. `npm run build` si hi ha canvis estructurals
