import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { generateBoard } from './sudoku/board';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly board = signal(generateBoard());

  protected newPuzzle(): void {
    this.board.set(generateBoard());
  }
}
