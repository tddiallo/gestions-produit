import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { FormulaireModification } from './formulaire-modification';

describe('FormulaireModification', () => {
  let component: FormulaireModification;
  let fixture: ComponentFixture<FormulaireModification>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormulaireModification],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(FormulaireModification);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
