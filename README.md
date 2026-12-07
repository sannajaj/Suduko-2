# Suduko

En liten webbapp (Angular 22) där du löser slumpmässiga sudokun i storlekarna 4x4, 9x9 och 16x16 (välj i listan ovanför rutnätet). Porterad från Java/Swing-versionen i `sannajaj/Suduko`. Givna siffror är låsta; fyll i de tomma rutorna med 1–4. Dubbletter markeras röda och appen säger till när pusslet är löst.

## Kom igång

```bash
npm install
npm start      # utvecklingsserver på http://localhost:4200
npm test       # enhetstester (Vitest)
npm run build  # produktionsbygge i dist/
```

## Struktur

- `src/app/sudoku/board.ts` – generatorlogiken (motsvarar `Board`/`Square` i Java-versionen).

Regler: ingen siffra får upprepas i en rad, kolumn eller ruta (2x2 på 4x4, 3x3 på 9x9, 4x4 på 16x16). Pussel skapas från en fullständig lösning där en del siffror tas bort, så de går alltid att lösa. De har inte nödvändigtvis bara en lösning; appen godkänner vilken giltig lösning som helst.
- `src/app/app.ts` / `app.html` – komponenten med rutnät och knappen "Create new puzzle".
