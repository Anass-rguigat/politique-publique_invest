# Frontend — Structure

Structure type entreprise : séparation claire par domaine, réutilisabilité, maintenabilité.

## Arborescence

```
src/
├── app/                    # Point d'entrée (optionnel : App.jsx, main.jsx à la racine)
├── components/             # Composants réutilisables
│   ├── layouts/            # Layouts (RegionDetailLayout, SectorDetailLayout)
│   ├── common/             # Composants communs (PageLayout)
│   └── *.jsx|tsx           # Layout, Navbar, BackToTop, ScrollToTop, ChatbotWidget, MoroccoMapReal
├── config/                 # Configuration applicative
│   └── paths.js            # Routes (ROUTES) — navigation et routing
├── context/                # Contexte React global
│   └── ApiSectorsRegionsContext.jsx
├── hooks/                  # Hooks réutilisables
│   ├── useSectorRegionDetail.js  # Détail secteur/région + navbar
│   ├── useRegionsSection.js
│   └── useSectorsSection.js
├── api/                    # Couche API (client HTTP, endpoints, content API)
│   ├── client.js           # Client fetch + déduplication
│   ├── endpoints.js       # Constantes des routes backend
│   ├── contentApi.js       # Données CMS (secteurs, régions, projets, e-services…)
│   └── useBanqueProjets.js # Hook données Opportunités
├── pages/                  # Pages = une par route
│   ├── home/               # HomePage + components/
│   ├── opportunites/       # OpportunitesPage + components/, constants, utils
│   ├── regions/            # RegionDetailPage
│   ├── secteurs/           # SectorDetailPage
│   ├── e-services/         # EServicesPage
│   ├── carte-interactive/  # CarteInteractivePage
│   ├── accords-conventions/
│   ├── reglementations/
│   ├── simulateur-charte/
│   ├── simulateur-tpme/
│   ├── financement-fiscalite/
│   ├── incitations/
│   └── ComingSoonPage.jsx
├── routes/                 # Définition des routes
│   ├── index.jsx           # AppRoutes + Suspense
│   └── lazyPages.jsx       # Lazy-loaded pages
├── constants/              # Constantes globales (heroVideoUrl…)
├── data/                   # Schéma affichage (banqueProjetsSchema: labels détail + badge). Données = API Flask → Drupal
├── index.css               # Styles globaux
├── main.jsx                # Entry point
└── App.jsx                 # Root component
```

## Conventions

- **Pages** : un dossier par page (ou fichier unique) ; sous-dossier `components/` si la page a des blocs dédiés.
- **API** : tout appel HTTP passe par `api/client.js` ; les chemins backend sont dans `api/endpoints.js` ; le contenu CMS dans `api/contentApi.js`.
- **Config** : chemins et config applicative dans `config/` (ex. `paths.js`).
- **Hooks** : logique réutilisable (données, formulaire, UI) dans `hooks/`.
- **Context** : état global (secteurs/régions) dans `context/`.
- **Composants** : `layouts/` pour les layouts de page, `common/` pour les composants partagés (boutons, cartes, etc.).

## Nettoyage — dossiers vides

Si les dossiers suivants existent et sont vides, les supprimer :

- `src/theme/`
- `src/components/design/`

**Windows (PowerShell)** :  
`Remove-Item -Path src\theme, src\components\design -Recurse -Force -ErrorAction SilentlyContinue`

**Linux / macOS** :  
`rm -rf src/theme src/components/design`
