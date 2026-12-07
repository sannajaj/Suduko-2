import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { boxSize, findConflicts, generateBoard, SIZES } from './sudoku/board';

interface Cell {
  value: number | null;
  given: boolean;
}

function newCells(size: number): Cell[][] {
  return generateBoard(size).map((row) => row.map((value) => ({ value, given: value !== null })));
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly sizes = SIZES;
  protected readonly size = signal<number>(4);
  protected readonly cells = signal(newCells(4));

  private readonly values = computed(() => this.cells().map((row) => row.map((c) => c.value)));
  protected readonly conflicts = computed(() => findConflicts(this.values()));
  protected readonly solved = computed(
    () => this.conflicts().size === 0 && this.values().every((row) => row.every((v) => v !== null)),
  );

  protected newPuzzle(): void {
    this.cells.set(newCells(this.size()));
  }

  protected setSize(event: Event): void {
    this.size.set(Number((event.target as HTMLSelectElement).value));
    this.newPuzzle();
  }

  /** True if a thick line should be drawn after this row/column index. */
  protected boxEdge(index: number): boolean {
    const box = boxSize(this.size());
    return box > 0 && (index + 1) % box === 0 && index < this.size() - 1;
  }

  protected clearEntries(): void {
    this.cells.update((grid) =>
      grid.map((row) => row.map((c) => (c.given ? c : { ...c, value: null }))),
    );
  }

  protected onInput(event: Event, row: number, column: number): void {
    const input = event.target as HTMLInputElement;
    const typed = Number(input.value.slice(-1));
    const value = typed >= 1 && typed <= this.size() ? typed : null;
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
