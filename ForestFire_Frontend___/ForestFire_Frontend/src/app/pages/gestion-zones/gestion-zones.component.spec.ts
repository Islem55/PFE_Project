import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GestionZonesComponent } from './gestion-zones.component';

describe('GestionZonesComponent', () => {
  let component: GestionZonesComponent;
  let fixture: ComponentFixture<GestionZonesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GestionZonesComponent]
    });
    fixture = TestBed.createComponent(GestionZonesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
