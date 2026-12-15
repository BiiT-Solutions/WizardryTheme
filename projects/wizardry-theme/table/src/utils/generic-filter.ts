export class GenericFilter {
  public static filter<T>(object: T, value: string, includes: boolean = false, caseSensitive: boolean = false, params?: string[]): boolean {
    const formattedValue: string = caseSensitive ? value : value?.toLowerCase();

    for (const param in object) {
      if (params && !params.includes(param)) continue;
      if (GenericFilter.matchesProperty(object, param, value, formattedValue, includes, caseSensitive)) return true;
    }
    return false;
  }

  private static matchesProperty(
    object: unknown, param: string, value: string, formattedValue: string, includes: boolean, caseSensitive: boolean
  ): boolean {
    const paramValue: unknown = object[param];
    if (Array.isArray(paramValue)) {
      return paramValue.some(item => GenericFilter.filter(item, value, includes, caseSensitive));
    }
    if (typeof paramValue === 'string' || typeof paramValue === 'number' || typeof paramValue === 'boolean') {
      const stringValue = caseSensitive ? paramValue.toString() : paramValue.toString().toLowerCase();
      return includes ? stringValue.includes(formattedValue) : stringValue === formattedValue;
    }
    if (Object.keys(object).length === 0) {
      return paramValue === value;
    }
    return GenericFilter.filter(paramValue, value, includes, caseSensitive);
  }
}
