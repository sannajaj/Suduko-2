import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { findConflicts, generateBoard, SIZE } from './sudoku/board';

interface Cell {
  value: number | null;
  given: boolean;
}

function newCells(): Cell[][] {
  return generateBoard().map((row) => row.map((value) => ({ value, given: value !== null })));
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly cells = signal(newCells());

  private readonly values = computed(() => this.cells().map((row) => row.map((c) => c.value)));
  protected readonly conflicts = computed(() => findConflicts(this.values()));
  protected readonly solved = computed(
    () => this.conflicts().size === 0 && this.values().every((row) => row.every((v) => v !== null)),
  );

  protected newPuzzle(): void {
    this.cells.set(newCells());
  }

  protected clearEntries(): void {
    this.cells.update((grid) =>
      grid.map((row) => row.map((c) => (c.given ? c : { ...c, value: null }))),
    );
  }

  protected onInput(event: Event, row: number, column: number): void {
    const input = event.target as HTMLInputElement;
    const typed = Number(input.value.slice(-1));
    const value = typed >= 1 && typed <= SIZE ? typed : null;
    input.value = value === null ? '' : String(value);
    this.cells.update((grid) =>
      grid.map((r, ri) =>
        r.map((c, ci) => (ri === row && ci === column ? { ...c, value } : c)),
      ),
    );
  }

  protected isConflict(row: number, column: number): boolean {
    return this.conflicts().has(`${row},${column}`);
  }
}
