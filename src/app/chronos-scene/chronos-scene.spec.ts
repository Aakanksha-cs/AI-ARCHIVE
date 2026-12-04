import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChronosScene } from './chronos-scene';

describe('ChronosScene', () => {
  let component: ChronosScene;
  let fixture: ComponentFixture<ChronosScene>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChronosScene]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChronosScene);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
