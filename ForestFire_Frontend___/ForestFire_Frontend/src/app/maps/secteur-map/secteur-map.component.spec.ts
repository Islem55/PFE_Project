import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SecteurMapComponent } from './secteur-map.component';

describe('SecteurMapComponent', () => {
  let component: SecteurMapComponent;
  let fixture: ComponentFixture<SecteurMapComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SecteurMapComponent]
    });
    fixture = TestBed.createComponent(SecteurMapComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
