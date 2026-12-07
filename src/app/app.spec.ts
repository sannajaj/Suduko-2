import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  it('renders a 4x4 grid', async () => {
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
    const before = (fixture.componentInstance as any).board();
    el.querySelector('button')!.click();
    await fixture.whenStable();
    expect((fixture.componentInstance as any).board()).not.toBe(before);
    expect(el.querySelectorAll('.cell').length).toBe(16);
  });
});
