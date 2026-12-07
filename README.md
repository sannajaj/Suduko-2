# Suduko

En liten webbapp (Angular 22) där du löser slumpmässiga, lösbara 4x4-sudokun. Porterad från Java/Swing-versionen i `sannajaj/Suduko`. Givna siffror är låsta; fyll i de tomma rutorna med 1–4. Dubbletter markeras röda och appen säger till när pusslet är löst.

## Kom igång

```bash
npm install
npm start      # utvecklingsserver på http://localhost:4200
npm test       # enhetstester (Vitest)
npm run build  # produktionsbygge i dist/
```

## Struktur

- `src/app/sudoku/board.ts` – generatorlogiken (motsvarar `Board`/`Square` i Java-versionen).
- `src/app/app.ts` / `app.html` – komponenten med rutnät och knappen "Create new puzzle".
