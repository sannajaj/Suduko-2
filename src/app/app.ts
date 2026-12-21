import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { LANGS, Lang, TEXTS } from './i18n';
import { boxSize, DIFFICULTIES, Difficulty, findConflicts, generatePuzzle, SIZES } from './sudoku/board';

interface Cell {
  value: number | null;
  given: boolean;
}

function newCells(size: number, difficulty: Difficulty): Cell[][] {
  return generatePuzzle(size, Math.random, difficulty).puzzle.map((row) => row.map((value) => ({ value, given: value !== null })));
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
      grid.map((row) => row.map((c) => (c.given ? c : { ...c, value: null }))),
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
    input.value = value === null ? '' : String(value);
    this.cells.update((grid) =>
      grid.map((r, ri) =>
        r.map((c, ci) => (ri === row && ci === column ? { ...c, value } : c)),
      ),
    );
  }

  /** Select the content on focus so a new number replaces the old one. */
  protected selectAll(event: Event): void {
    (event.target as HTMLInputElement).select();
  }

  protected isConflict(row: number, column: number): boolean {
    return this.conflicts().has(`${row},${column}`);
  }
}
