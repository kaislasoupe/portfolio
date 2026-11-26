# Portfolio — Kaïs Marconi

Portfolio professionnel d'un alternant en informatique domotique / immotique (Master Smart & Green Building, ESIEE-IT). Site complet avec API, pages Projets, Compétences et À propos, et CV en PDF.

**Site en ligne :** _à compléter avec l'URL Vercel_

## Stack
- Serveur Node.js sans dépendance (API JSON `/api/...` + fichiers statiques)
- Front en JavaScript moderne (modules ES, routeur History API), sans librairie
- Contenu dans `data/*.json`, versionné par Git (pas de base de données)

## Fonctionnalités
Pages Accueil, Projets (recherche + filtre par tag), détail d'un projet, Compétences, À propos · images · CV téléchargeable · mode sombre mémorisé · responsive · navigation clavier · titres et descriptions par page.

## Lancer en local
```
node server.js
```
puis ouvrir http://localhost:3000 (Node 20+).

## Structure
```
server.js      API + fichiers statiques
data/          profil, projets, competences, parcours (JSON)
public/        pages, style, images, CV (cv-kais-marconi.pdf)
vercel.json    configuration de déploiement
```

## Mettre à jour le contenu
Modifier un fichier de `data/`, puis `git add`, `git commit`, `git push` : Vercel redéploie tout seul.

## Déployer sur Vercel
1. Pousser le dépôt sur GitHub (le `.gitignore` exclut `.env` et `node_modules`).
2. vercel.com › Continue with GitHub › Add New › Project › ce dépôt › Deploy.
3. Facultatif : variable `FRONTEND_URL` si le site est servi depuis une autre adresse (CORS).

## Auteur
Kaïs Marconi · [LinkedIn](https://www.linkedin.com/in/ka%C3%AFs-marconi-99b157250/)
