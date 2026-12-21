import { HasPipe } from './has.pipe';

describe('HasPipe', () => {
  it('create an instance', () => {
    const pipe = new HasPipe();
    expect(pipe).toBeTruthy();
  });

  it('handles missing maps and checks keys', () => {
    const pipe = new HasPipe();
    expect(pipe.transform(null, 'name')).toBe(false);
    expect(pipe.transform(new Map([['name', 0]]), 'name')).toBe(true);
    expect(pipe.transform(new Map(), 'name')).toBe(false);
  });
});
