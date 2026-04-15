import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GererIncendieComponent } from './gerer-incendie.component';

describe('GererIncendieComponent', () => {
  let component: GererIncendieComponent;
  let fixture: ComponentFixture<GererIncendieComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GererIncendieComponent]
    });
    fixture = TestBed.createComponent(GererIncendieComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
