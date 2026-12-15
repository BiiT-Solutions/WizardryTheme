import {IterableDiffer, IterableDiffers, Pipe, PipeTransform} from '@angular/core';

@Pipe({
    name: 'arrayChangeDetector',
    pure: false,
    standalone: false
})
export class ArrayChangeDetectorPipe implements PipeTransform {
  private readonly differ: IterableDiffer<any>;

  constructor(iDiff: IterableDiffers) {
    this.differ = iDiff.find([]).create();
  }

  transform(value: any[]): any[] {
    if (this.differ.diff(value)) {
      return [...value];
    }
    return value;
  }

}
