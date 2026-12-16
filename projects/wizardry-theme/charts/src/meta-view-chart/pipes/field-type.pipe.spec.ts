import { FieldTypePipe } from './field-type.pipe';
import {FieldType} from '../components/meta-sorter/model/FieldType';

describe('FieldTypePipe', () => {
  it('create an instance', () => {
    const pipe = new FieldTypePipe();
    expect(pipe).toBeTruthy();
  });

  it('skips missing values and identifies falsy values', () => {
    const pipe = new FieldTypePipe();
    expect(pipe.transform('count', [{data: null}, {data: {count: 0}}])).toBe(FieldType.NUMBER);
    expect(pipe.transform('active', [{data: {}}, {data: {active: false}}])).toBe(FieldType.BOOLEAN);
    expect(pipe.transform('missing', [{data: null}, {data: {}}])).toBe(FieldType.NULL);
  });
});
