# TP 9 — Client React pour l’API REST

Atlas Banque est un client React pour consulter, ajouter, modifier et supprimer les comptes exposés par le TP 8. Il utilise React, Vite, Bootstrap et l’API Fetch.

## Personnalisation

La liste et le formulaire affichent quatre champs supplémentaires, le titulaire, l’agence, la devise et le statut actif. La recherche filtre le registre par titulaire, agence ou identifiant. Le filtre par type isole les comptes courants ou d’épargne. Le tableau de bord calcule le nombre de comptes actifs et le total des soldes en MAD.

## Démarrage

Prérequis — Node.js 20.19 ou supérieur. Laisser tourner le serveur `tp8lab2jee` sur le port `8082`.

Depuis ce dossier, installer les dépendances verrouillées et servir le client.

```powershell
npm ci
npm start
```

Ouvrir [http://127.0.0.1:5179](http://127.0.0.1:5179). `npm start` compile puis sert la version de production en local. `npm run dev` lance le serveur de développement avec rechargement à chaud sur un poste disposant d’un accès normal aux dossiers d’installation. `npm run build` écrit le site dans `dist/`.

Le serveur Vite transmet `/api` au TP 8. Pour changer l’URL de l’API, copier `.env.example` en `.env.local`, régler `VITE_API_URL`, puis relancer. Lors d’un hébergement statique, servir `/api` derrière le même reverse proxy ou autoriser l’origine du client dans la configuration CORS du TP 8.

## Vérification

1. Charger la liste des comptes, puis rechercher un titulaire ou filtrer par type.
2. Créer un compte avec une devise et une agence.
3. Ouvrir le compte avec **Modifier**, changer le solde et le statut, puis enregistrer.
4. Cliquer sur **Supprimer** et confirmer. Actualiser la page pour contrôler l’état renvoyé par le serveur.

## Captures d’exécution

![Liste des comptes et formulaire React](captures/01-registre-react.png)

