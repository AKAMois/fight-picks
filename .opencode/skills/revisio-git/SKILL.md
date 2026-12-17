---
name: revisio-git
description: Revisa el codi abans de fer commit buscant errors de seguretat, mala aplicació de patrons i falta de tests.
---

Quan l'usuari demani revisar la feina o preparar un commit:

1. Executa `git status` i `git diff` per veure els canvis pendents.
2. Comprova que es compleixen els patrons de `AGENTS.md` (cap component importa `firebase/firestore`).
3. Verifica que no hi hagi claus API ni dades sensibles exposades (`.env.local` ignorat).
4. Comprova que la lògica nova de `src/lib/` té tests i que `npm run test` passa.
5. Si tot és correcte, proposa un missatge amb Conventional Commits i espera confirmació.
