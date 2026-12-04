import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Ticky } from './ticky';

describe('Ticky', () => {
  let component: Ticky;
  let fixture: ComponentFixture<Ticky>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ticky]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Ticky);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
