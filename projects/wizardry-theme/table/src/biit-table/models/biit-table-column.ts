export class BiitTableColumn {
  name: string;
  label: string;
  width: number;
  format: BiitTableColumnFormat;
  visible: boolean;

  constructor(name: string,
              label: string,
              width?: number,
              format?: BiitTableColumnFormat,
              visible?: boolean) {
    this.name = name;
    this.label = label;
    this.width = width || 0;
    this.format = format || BiitTableColumnFormat.DEFAULT;
    this.visible = visible ?? true;
  }
}

export enum BiitTableColumnFormat {
  DEFAULT = 'default',
  BOOLEAN = 'boolean',
  DATE = 'date',
  DATETIME = 'datetime',
  BUTTON = 'button',
  ICON_BUTTON = 'icon_button',
  ICON = 'icon',
  CUSTOM_HTML = "custom_html"
}
