/** Verifies the common primitive sorting contract for selection components. */
export function expectPrimitiveSorting(component: {
  primitive: any;
  data: any[];
  sortAsc: any;
  sortDesc: any;
  sortData(): void;
}): void {
  component.primitive = true;
  component.data = [3, 1, 2];
  component.sortAsc = true;
  component.sortData();
  expect(component.data).toEqual([1, 2, 3]);
  component.sortAsc = false;
  component.sortDesc = true;
  component.sortData();
  expect(component.data).toEqual([3, 2, 1]);
}
