import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GererFacteursComponent } from './gerer-facteurs.component';

describe('GererFacteursComponent', () => {
  let component: GererFacteursComponent;
  let fixture: ComponentFixture<GererFacteursComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GererFacteursComponent]
    });
    fixture = TestBed.createComponent(GererFacteursComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
