# Suduko

En liten webbapp (Angular 22) där du löser slumpmässiga sudokun i storlekarna 2x2, 3x3 och 4x4 (välj i listan ovanför rutnätet). Porterad från Java/Swing-versionen i `sannajaj/Suduko`. Givna siffror är låsta; fyll i de tomma rutorna med 1–4. Dubbletter markeras röda och appen säger till när pusslet är löst.

## Kom igång

```bash
npm install
npm start      # utvecklingsserver på http://localhost:4200
npm test       # enhetstester (Vitest)
npm run build  # produktionsbygge i dist/
```

## Struktur

- `src/app/sudoku/board.ts` – generatorlogiken (motsvarar `Board`/`Square` i Java-versionen).

Regler: ingen siffra får upprepas i en rad eller kolumn. På 4x4 gäller även de fyra 2x2-rutorna. 2x2 och 3x3 kan inte delas in i rutor och är därför rena latinska kvadrater.
- `src/app/app.ts` / `app.html` – komponenten med rutnät och knappen "Create new puzzle".
