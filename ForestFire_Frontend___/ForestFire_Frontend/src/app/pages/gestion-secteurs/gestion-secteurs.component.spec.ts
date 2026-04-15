import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GestionSecteursComponent } from './gestion-secteurs.component';

describe('GestionSecteursComponent', () => {
  let component: GestionSecteursComponent;
  let fixture: ComponentFixture<GestionSecteursComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GestionSecteursComponent]
    });
    fixture = TestBed.createComponent(GestionSecteursComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
