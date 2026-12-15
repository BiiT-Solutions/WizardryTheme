import {BiitTableColumn, BiitTableColumnFormat} from "../biit-table/models/biit-table-column";
import {BiitTableSorting} from "../biit-table/models/biit-table-sorting";

export class GenericSort {
  public static sort<T>(data: T[], sorting: BiitTableSorting, columns: BiitTableColumn[]): T[] {
    if (!sorting) {
      return data;
    }
    return data.sort((a, b) => {
      const format = columns.find(i => i.name == sorting.name).format;
      return GenericSort.compare(a[sorting.name], b[sorting.name], format, sorting.order === 'asc');
    });
  }

  private static compare(a: any, b: any, format: BiitTableColumnFormat, ascending: boolean): number {
    if (format === BiitTableColumnFormat.DATE) {
      a = new Date(a).getTime();
      b = new Date(b).getTime();
    }
    if (a == b) return 0;
    const direction = ascending ? 1 : -1;
    if (format === BiitTableColumnFormat.BOOLEAN) {
      return a ? -direction : direction;
    }
    return a > b ? direction : -direction;
  }
}
