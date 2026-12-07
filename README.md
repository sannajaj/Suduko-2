# Suduko

En liten webbapp (Angular 22) som genererar slumpmässiga, lösbara 4x4-sudokubrädor. Porterad från Java/Swing-versionen i `sannajaj/Suduko`.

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
