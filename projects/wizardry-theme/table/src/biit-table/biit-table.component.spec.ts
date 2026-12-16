import {BiitTableComponent} from './biit-table.component';
import {BiitTableColumn} from './models/biit-table-column';

function createComponent(): BiitTableComponent {
  const rendererStub = {listen: () => () => undefined} as any;
  const elementRefStub = {nativeElement: {querySelector: () => null}} as any;
  return new BiitTableComponent(rendererStub, elementRefStub);
}

describe('BiitTableComponent', () => {
  it('waits for the translated table view before measuring columns', () => {
    const component = createComponent();
    expect(() => component.ngAfterViewChecked()).not.toThrow();
    expect(() => component.setLoadingBar()).not.toThrow();
  });

  it('replaces previous selection when ctrl is not held', () => {
    const component = createComponent();
    const first = {id: 1};
    const second = {id: 2};

    component.selectRow(first, false);
    component.selectRow(second, false);

    expect(component.getSelectedRows()).toEqual([second]);
  });

  it('keeps single-selection behavior even when ctrl is held', () => {
    const component = createComponent();
    component.isSelectableSingle = true;
    const first = {id: 1};
    const second = {id: 2};

    component.selectRow(first, true);
    component.selectRow(second, true);

    expect(component.getSelectedRows()).toEqual([second]);
  });

  it('toggles multi selection when ctrl is held and single mode is off', () => {
    const component = createComponent();
    component.isSelectableSingle = false;
    const first = {id: 1};
    const second = {id: 2};

    component.selectRow(first, true);
    component.selectRow(second, true);
    component.selectRow(first, true);

    expect(component.getSelectedRows()).toEqual([second]);
  });

  it('keeps only rows present in current table data on setSelectedRows', () => {
    const component = createComponent() as any;
    const allowed = {id: 1};
    const excluded = {id: 2};
    component.metadata = {data: [allowed], totalItems: 1};

    component.setSelectedRows([allowed, excluded]);

    expect(component.getSelectedRows()).toEqual([allowed]);
  });

  it('converts snake and kebab text to camel case', () => {
    const component = createComponent();

    expect(component.snakeToCamel('user_name')).toBe('userName');
    expect(component.snakeToCamel('user-name')).toBe('userName');
  });

  it('updates column visibility based on selected columns', () => {
    const component = createComponent();
    const visible = new BiitTableColumn('name', 'Name');
    const hidden = new BiitTableColumn('role', 'Role');
    component.columns = [visible, hidden];

    component.setColumnVisibility([visible]);

    expect(component.columns[0].visible).toBe(true);
    expect(component.columns[1].visible).toBe(false);
  });

  it('resizes columns with the keyboard while respecting the minimum width', () => {
    const component = createComponent();
    const column = new BiitTableColumn('name', 'Name');
    const header = document.createElement('th');
    const label = document.createElement('div');
    const handle = document.createElement('div');
    header.append(label, handle);
    Object.defineProperty(header, 'offsetWidth', {value: 100});
    Object.defineProperty(label, 'offsetWidth', {value: 80});
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({fontSize: '10px'} as CSSStyleDeclaration);
    const event = new KeyboardEvent('keydown', {cancelable: true});
    Object.defineProperty(event, 'target', {value: handle});

    component.resizeColumnByKeyboard(event, column, -10);

    expect(column.width).toBe(128);
    expect(event.defaultPrevented).toBe(true);
  });
});

