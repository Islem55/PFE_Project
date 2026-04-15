import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ForestierActionsComponent } from './forestier-actions.component';

describe('ForestierActionsComponent', () => {
  let component: ForestierActionsComponent;
  let fixture: ComponentFixture<ForestierActionsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ForestierActionsComponent]
    });
    fixture = TestBed.createComponent(ForestierActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
