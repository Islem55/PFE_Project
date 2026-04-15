import { TestBed } from '@angular/core/testing';

import { IncendieService } from './incendie.service';

describe('IncendieService', () => {
  let service: IncendieService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(IncendieService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
