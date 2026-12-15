# RaceQuery — frontend

Site de statistiques F1 en Angular 20 (composants standalone, signals, SSR). L'API est le dépôt `RaceQuery` (Flask), voir `C:/Users/Boubacar/PycharmProjects/RaceQuery`.

## Commandes
- `npx ng test --watch=false --browsers=ChromeHeadless` : tests Karma/Jasmine (fichiers `*.spec.ts` à côté du code)
- `npx ng build` : build de production
- `ng serve` (port 4200) et l'API Flask (port 5000) sont lancés par l'utilisateur : ne jamais les arrêter ni les redémarrer. Pour tester une nouvelle route du back, lancer une autre instance sur un autre port.
- Le rechargement à chaud sert parfois du code périmé : `touch` le fichier modifié et attendre ~10 s avant de vérifier.

## Pièges connus
- En production, l'API n'est pas un serveur : ce sont des fichiers JSON exportés par le back dans `racequery.fr/api/` ; `staticApiInterceptor` ajoute `.json` aux requêtes (`environment.staticApi`). Une nouvelle route du back doit être ajoutée à son export (`src/scripts/export_static_api.py`).
- Les pages programme (`races/:season/:gp/details`) et résultats ne se chargent qu'en arrivant depuis le calendrier (`round` passé dans l'état de navigation) : ouvertes directement par URL, elles restent vides.
- Graphiques : ECharts via `ngx-echarts`, rendu uniquement côté navigateur (`afterNextRender`), jamais côté serveur.
- Couleurs des pilotes dans les graphiques : `getDriverColor` (`src/app/shared/team-colors.ts`).

## Style des pages
- Marge latérale de 20 px ; titre à 47 px sous le menu sur ordinateur et 41 px sur mobile, comme les pages Pilotes, Écuries, Calendrier et Classements.
- Thème sombre : cartes `#15151e`, en-têtes `#1c1f2e` avec une bordure basse rouge `#FF1E1E`, chiffres en `Roboto Mono`.

## Git
- Branches `feature/<nom>` créées depuis `develop`. Un push sur `main` déploie le site sur Hostinger (`.github/workflows/deploy.yml`).
- Messages de commit en français : `type(scope): description` (ex. `feat(race-laps): vue tours et écarts en course`).
- Commits et PR uniquement au nom de l'utilisateur : aucune ligne `Co-Authored-By` ni mention de Claude.
- Ne jamais forcer un push, ni pousser sur `main`, sans accord explicite.
