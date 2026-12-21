import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { LANGS, Lang, TEXTS } from './i18n';
import { boxSize, DIFFICULTIES, Difficulty, findConflicts, generatePuzzle, SIZES } from './sudoku/board';

interface Cell {
  value: number | null;
  given: boolean;
  notes: number[];
}

function newCells(size: number, difficulty: Difficulty): Cell[][] {
  return generatePuzzle(size, Math.random, difficulty).puzzle.map((row) => row.map((value) => ({ value, given: value !== null, notes: [] })));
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
  protected readonly difficulties = DIFFICULTIES;
  protected readonly langs = LANGS;
  protected readonly lang = signal<Lang>('sv');
  protected readonly t = computed(() => TEXTS[this.lang()]);
  protected readonly labels = computed<Record<Difficulty, string>>(() => {
    const t = this.t();
    return { easy: t.easy, medium: t.medium, hard: t.hard };
  });
  protected readonly difficulty = signal<Difficulty>('medium');
  protected readonly cells = signal(newCells(4, 'medium'));
  protected readonly notesMode = signal(false);
  private noteTimer: ReturnType<typeof setTimeout> | undefined;

  private readonly values = computed(() => this.cells().map((row) => row.map((c) => c.value)));
  protected readonly conflicts = computed(() => findConflicts(this.values()));
  protected readonly solved = computed(
    () => this.conflicts().size === 0 && this.values().every((row) => row.every((v) => v !== null)),
  );

  protected newPuzzle(): void {
    this.cells.set(newCells(this.size(), this.difficulty()));
  }

  protected setLang(lang: Lang): void {
    this.lang.set(lang);
    document.documentElement.lang = lang;
  }

  protected setSize(event: Event): void {
    this.size.set(Number((event.target as HTMLSelectElement).value));
    this.newPuzzle();
  }

  protected setDifficulty(event: Event): void {
    this.difficulty.set((event.target as HTMLSelectElement).value as Difficulty);
    this.newPuzzle();
  }

  protected readonly box = computed(() => boxSize(this.size()));
  protected readonly maxLength = computed(() => String(this.size()).length);

  /** Largest square size in rem, so bigger boards get smaller squares. */
  protected readonly maxCell = computed(() => ({ 4: 5, 9: 3.4, 16: 2.3 })[this.size()] ?? 3);

  /** True if a thick line should be drawn after this row/column index. */
  protected boxEdge(index: number): boolean {
    return (index + 1) % this.box() === 0 && index < this.size() - 1;
  }

  protected clearEntries(): void {
    this.cells.update((grid) =>
      grid.map((row) => row.map((c) => (c.given ? c : { ...c, value: null, notes: [] }))),
    );
  }

  protected toggleNotesMode(): void {
    this.notesMode.update((on) => !on);
  }

  protected notesFor(cell: Cell): number[] {
    return cell.value === null ? cell.notes : [];
  }

  /** Short description of a cell's notes for screen readers. */
  protected notesText(cell: Cell): string {
    const notes = this.notesFor(cell);
    return notes.length ? this.t().notesLabel(notes.join(' ')) : '';
  }

  protected slots(): number[] {
    return Array.from({ length: this.size() }, (_, i) => i + 1);
  }

  private updateCell(row: number, column: number, change: (c: Cell) => Cell): void {
    this.cells.update((grid) =>
      grid.map((r, ri) => r.map((c, ci) => (ri === row && ci === column ? change(c) : c))),
    );
  }

  protected onInput(event: Event, row: number, column: number): void {
    const input = event.target as HTMLInputElement;
    const max = this.size();
    const inRange = (n: number) => Number.isInteger(n) && n >= 1 && n <= max;
    // Accept what is typed, or else just the last character (so "1" + "7" becomes "7" on a 16x16).
    const whole = Number(input.value);
    const last = Number(input.value.slice(-1));
    const value = inRange(whole) ? whole : inRange(last) ? last : null;

    if (this.notesMode()) {
      clearTimeout(this.noteTimer);
      if (value === null) {
        input.value = '';
        return;
      }
      const commit = () => {
        input.value = '';
        this.updateCell(row, column, (c) => ({
          ...c,
          value: null,
          notes: c.notes.includes(value)
            ? c.notes.filter((n) => n !== value)
            : [...c.notes, value].sort((a, b) => a - b),
        }));
      };
      // On a 16x16 a "1" may be the start of 10–16, so wait briefly for a second digit.
      if (value * 10 <= max && input.value === String(value)) {
        this.noteTimer = setTimeout(commit, 600);
      } else {
        commit();
      }
      return;
    }

    input.value = value === null ? '' : String(value);
    this.updateCell(row, column, (c) => ({ ...c, value, notes: [] }));
  }

  /** Select the content on focus so a new number replaces the old one. */
  protected selectAll(event: Event): void {
    (event.target as HTMLInputElement).select();
  }

  protected isConflict(row: number, column: number): boolean {
    return this.conflicts().has(`${row},${column}`);
  }
}
