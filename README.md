# DAN02 - Gestió de despeses (React + Firebase)

Aplicació web per gestionar despeses en grup per projectes.  
L’usuari pot crear projectes, afegir participants (encara que no tenguin compte), afegir despeses i veure un resum amb el total i el saldo de cada participant.

## Tecnologies utilitzades

- React + Vite
- React Router (rutes i rutes protegides)
- Firebase Auth (registre / login / logout)
- Firebase Firestore (projectes, participants i despeses)
- react-hot-toast (missatges d’error/èxit)

## Requisits

- Node.js
- Un projecte creat a Firebase (Auth + Firestore)

## Instal·lació i execució en local

1. Clonar el repositori:

```bash
git clone <repo>
cd <carpeta>
```

2. Instal·lar dependències:

```bash
npm install
```

3. Crear el fitxer `.env` a partir de `.env.example` i posar les claus de Firebase:

A Firebase Console → Project settings → Your apps (web) → Firebase SDK snippet → Config

4. Arrencar el projecte:

```bash
npm run dev
```

## Variables d’entorn

Crea un `.env` a l’arrel amb:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGE_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Important: el `.env` no s’ha de pujar a GitHub (només `.env.example`).

## Funcionalitats de l’app

1. Autenticació:

- Registre i login amb email / password (Firebase Auth)
- Rutes protegides: si no hi ha sessió, redirigeix a `/login`

2. Projectes:

- Crear projecte (el creador queda com a participant automàticament)
- Llistar projectes
- Editar títol
- Eliminar projecte

3. Participants (dins del projecte):

- Afegir / editar / eliminar participants
- Participants sense compte (només guardam el nom)

4. Despeses (dins del projecte):

- Afegir / editar / eliminar despeses
- Camps: concepte, quantia, pagat per, dividir entre

5. Panell de resum:

- Total de despeses del projecte
- Saldo per participant (deu / rep) segons la divisió

## Seguretat (Firestore Rules)

- La base de dades NO està oberta.
- Les regles estan configurades perquè:
  - Només usuaris autenticats poden accedir
  - Només el propietari (`ownerUid`) pot llegir/escriure els seus projectes i subcol·leccions

## Evidències

Les captures i explicacions del procés estan dins el PDF d’entrega:

- Estructura de Firestore (col·leccions i subcol·leccions)
- Regles de seguretat
- Proves de rutes protegides
- CRUD de projectes / participants / despeses
- Panell de resum en funcionament
