import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BarRangeComponent } from './bar-range.component';

describe('BarRangeComponent', () => {
  let component: BarRangeComponent;
  let fixture: ComponentFixture<BarRangeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BarRangeComponent ]
    })
    .overrideComponent(BarRangeComponent, {
      set: { template: '' }
    })
    .compileComponents();

    fixture = TestBed.createComponent(BarRangeComponent);
    component = fixture.componentInstance;
    component.field = 'score';
    component.items = [
      { data: { score: 2 } },
      { data: { score: 8 } }
    ] as any;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('emits the selected range', () => {
    const emitSpy = vi.spyOn(component.rangeChange, 'emit').mockImplementation(() => {});

    component['onRangeChange']([3, 7]);

    expect(emitSpy).toHaveBeenCalledWith([3, 7]);
  });

  it('handles inputs in any order and preserves an explicitly selected range', () => {
    const control = new BarRangeComponent();
    control.range = null;
    expect(control['_range']).toEqual([0, 0]);
    control.items = [{data: {score: 2}}, {data: {score: 8}}] as any;
    control.field = 'score';
    expect(control['_range']).toEqual([2, 8]);

    control.range = [3, 7];
    control.items = [{data: {score: 1}}, {data: {score: 9}}] as any;
    expect(control['_range']).toEqual([3, 7]);
    control.range = null;
    expect(control['_range']).toEqual([1, 9]);
  });
});
