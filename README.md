# Dig Through Earth

An interactive journey through Earth to discover your antipode, built by a team of three for MadHacks 2026.

## Setup

Use Node.js 22.12+ (Node 24 LTS recommended) and npm. Run commands from this repository root:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Stop the server with Ctrl+C.

```sh
npm run build    # Production output in dist/
npm run preview  # Serve the production build locally
```

Stack: React, Vite, JavaScript, Three.js, and CSS. No backend, database, API keys, or environment variables are required. Commit package-lock.json with dependency updates so teammates can use npm ci.

## Foundation scope

The page imports all four placeholder components and provides responsive base styling. The Earth image is an emoji placeholder, not a Three.js renderer. Selection and digging controls are intentionally disabled. Three.js is installed for the globe owner to integrate.

The interactive globe, city presets, coordinate inputs, antipode math, layer model, simulation, and distance calculation are future work. `calculateAntipode` explicitly throws until implemented; `earthLayers` is an empty array. No mock destination or travel distance is presented as real output.

## Structure

```text
src/
  components/
    EarthGlobe.jsx
    LocationSelector.jsx
    DigSimulator.jsx
    ResultPanel.jsx
  utils/
    antipode.js
    earthLayers.js
  App.jsx
  main.jsx
  styles.css
```

## Team responsibilities

| Branch | Ownership |
| --- | --- |
| feature/core | src/utils/antipode.js, src/utils/earthLayers.js, src/components/DigSimulator.jsx |
| feature/globe | src/components/EarthGlobe.jsx |
| feature/ui | src/components/LocationSelector.jsx, src/components/ResultPanel.jsx, src/styles.css |

Coordinate edits to App.jsx, package.json, and package-lock.json with teammates to limit merge conflicts. Keep shared state in App.jsx when integrating features. Avoid importing one feature component into another; pass data and callbacks through App.

## Component contracts

All coordinates use decimal degrees: `{ latitude, longitude, label? }`. Latitude is in [-90, 90], input longitude in [-180, 180]. Distances and depths use kilometers. Optional props have safe placeholder defaults.

| Component | Props | Intended behavior |
| --- | --- | --- |
| EarthGlobe | startLocation: Location or null; destination: Location or null | Display markers when the 3D renderer is implemented. Dispose renderer resources and animation loops on unmount. |
| LocationSelector | value: Location or null; onChange(nextLocation): function; disabled: boolean | Emit validated locations once city and coordinate controls are implemented. |
| DigSimulator | startLocation: Location or null; status: 'idle', 'digging', or 'complete'; onComplete(result): function | Emit a completed Result once the simulation is implemented. |
| ResultPanel | result: Result or null | Show the destination and distance, or an empty state. |

`Result` is `{ destination: Location, distanceKm: number }`. The planned distance is the straight route through Earth's center; it is not the surface great-circle distance. The core owner should document the chosen Earth-radius approximation before implementing distance.

Utility contracts:

- `calculateAntipode({ latitude, longitude })` will return `{ latitude, longitude }` with longitude normalized to [-180, 180). The core owner should implement validation and tests for poles, longitude wrapping, and invalid input.
- `earthLayers` will contain `{ id, name, startDepthKm, endDepthKm, color }` records measured inward from the surface. The core owner will supply and document the model.

## Checks

`npm run build` checks that the application compiles and bundles. `npm run dev` starts the development server. There is no automated test suite or lint script in this initial foundation; add meaningful tests alongside feature logic. No MVP feature implementation is claimed by a successful build.
