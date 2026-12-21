import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  it('renders a 4x4 grid by default', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('Small Suduko');
    expect(el.querySelectorAll('.cell').length).toBe(16);
  });

  it('generates a new puzzle on button click', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const before = (fixture.componentInstance as any).cells();
    el.querySelector<HTMLButtonElement>('.buttons button:last-child')!.click();
    await fixture.whenStable();
    expect((fixture.componentInstance as any).cells()).not.toBe(before);
    expect(el.querySelectorAll('.cell').length).toBe(16);
  });

  it('changes the grid when another size is chosen', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const select = el.querySelector<HTMLSelectElement>('select:not(.difficulty)')!;
    for (const size of [9, 16, 4]) {
      select.value = String(size);
      select.dispatchEvent(new Event('change'));
      await fixture.whenStable();
      expect(el.querySelectorAll('.cell').length).toBe(size * size);
    }
  });

  it('lets the player fill in empty squares and flags repeats', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const inputs = el.querySelectorAll<HTMLInputElement>('.cell input');
    expect(inputs.length).toBe(16 - el.querySelectorAll('.cell.given').length);

    const set = async (i: number, v: string) => {
      inputs[i].value = v;
      inputs[i].dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    await set(0, '9');
    expect(inputs[0].value).toBe('');
    await set(0, '3');
    expect(inputs[0].value).toBe('3');
  });

  it('switches language with the flag buttons', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const flags = el.querySelectorAll<HTMLButtonElement>('.flag');
    expect(el.querySelector('.buttons button:last-child')?.textContent).toContain('Skapa nytt pussel');
    flags[1].click();
    await fixture.whenStable();
    expect(el.querySelector('.buttons button:last-child')?.textContent).toContain('Create new puzzle');
    flags[0].click();
    await fixture.whenStable();
    expect(el.querySelector('.buttons button:last-child')?.textContent).toContain('Skapa nytt pussel');
  });

  it('lets the player jot down notes in notes mode', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('.notes-toggle')!.click();
    await fixture.whenStable();
    const input = el.querySelector<HTMLInputElement>('.cell input')!;
    const type = async (v: string) => {
      input.value = v;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    await type('2');
    await type('3');
    const cell = input.closest('.cell')!;
    expect(cell.querySelector('.notes')?.textContent?.replace(/\s/g, '')).toBe('23');
    expect(input.value).toBe('');
    await type('2');
    expect(cell.querySelector('.notes')?.textContent?.replace(/\s/g, '')).toBe('3');
  });
});
