import {AfterViewInit, Component, ElementRef, Input, OnChanges, OnInit, ViewChild} from '@angular/core';
import {
  ApexAxisChartSeries, ApexChart,
  ApexDataLabels, ApexGrid, ApexLegend,
  ApexPlotOptions, ApexTitleSubtitle,
  ApexTooltip, ApexXAxis, ApexYAxis, ChartComponent
} from "ng-apexcharts";
import {BarChartData} from './models/bar-chart-data';
import {fromEvent} from 'rxjs';

export type BarChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  fill: any;
  colors: any;
  title: ApexTitleSubtitle;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  legend: ApexLegend;
  plotOptions: ApexPlotOptions;
  tooltip: ApexTooltip;
  grid: ApexGrid;
};

@Component({
    selector: 'biit-bar-chart',
    templateUrl: './bar-chart.component.html',
    styleUrls: ['./bar-chart.component.scss'],
    host: {
        '(document:scroll)': 'handleScroll($event)'
    },
    standalone: false
})
export class BarChartComponent implements OnInit, OnChanges, AfterViewInit {
  @ViewChild('apexChart') apexChart: ChartComponent;
  chartOptions: Partial<BarChartOptions>;
  pageNumber = 1;

  @Input() public data: BarChartData;
  @Input() public title = '';
  @Input() public width: number;
  @Input() public min: number;
  @Input() public max: number;
  @Input() public compact = false;

  get titleSvg(): SVGTextElement {return this.ref.nativeElement.querySelector('.apexcharts-title-text')};
  get toolbarDiv(): HTMLDivElement {return this.ref.nativeElement.querySelector('.apexcharts-toolbar')};
  get yLegend(): SVGGElement {return this.ref.nativeElement.querySelector('.apexcharts-yaxis')};
  get yLegendBg(): SVGRectElement {return this.ref.nativeElement.querySelector('#y-legend-bg')};
  get chartSvg(): SVGSVGElement {return this.ref.nativeElement.querySelector('.apexcharts-svg')};
  yLegendMargin: number = 0;
  scroll$;

  constructor(private readonly ref: ElementRef) { }

  ngOnInit() {
    if (!this.data?.series?.length) {
      return;
    }
    this.createChartOptions();
  }

  ngOnChanges() {
    if (!this.data?.series?.length) {
      return;
    }
    this.createChartOptions();
  }

  ngAfterViewInit() {
    this.scroll$ = fromEvent(this.ref.nativeElement.firstChild, "scroll");

    this.scroll$.subscribe(element => {
      this.handleScroll(element);
    });
  }

  handleScroll(event: Event) {
    if (!this.ref.nativeElement.querySelector('#y-legend-bg')) {
      let rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute("id", "y-legend-bg");
      rect.setAttribute("x", "0");
      rect.setAttribute("y", (this.yLegend.firstChild as SVGTextElement).getBBox().y.toString());
      rect.setAttribute("width", (this.yLegend.getBBox().width + 27).toString());
      rect.setAttribute("height", (((this.yLegend.parentElement.lastChild as SVGGElement).getBBox().height) + 20).toString());
      rect.setAttribute("fill", "rgba(255,255,255,1)");
      this.yLegend.before(rect);
      rect.before(this.yLegend.parentElement.lastChild);
    }
    if (this.yLegendMargin == 0) {
      this.yLegendMargin = Number.parseFloat(
        this.yLegend.getAttribute("transform").split("(")[1].split(",")[0]);
    }
    this.yLegend.setAttribute("transform",
      "translate(" + ((event.currentTarget as HTMLElement).scrollLeft + this.yLegendMargin) + ", 0)");
    this.yLegendBg.setAttribute("x", (event.currentTarget as HTMLElement).scrollLeft.toString());
    this.titleSvg.setAttribute("x", ((event.currentTarget as HTMLElement).scrollLeft + 10).toString());
    const right = this.chartSvg.width.baseVal.value -
    (event.currentTarget as HTMLElement).clientWidth - (event.currentTarget as HTMLElement).scrollLeft + 3;
    if (right >= 3)
      this.toolbarDiv.style.right = right + 'px';
  }

  private createChartOptions() {
    // @ts-ignore
    this.chartOptions = {
      series: this.data.series,
      chart: {
        height: '100%',
        width: this.width ? this.width : '100%',
        type: "bar",
        stacked: this.data.stacked,
        stackType: this.data.stackType,
        sparkline: {
          enabled: this.compact ? true : undefined
        }
      },
      plotOptions: {
        bar: {
          horizontal: !!this.data.orientation,
          columnWidth: "75%"
        }
      },
      dataLabels: {
        enabled: !this.compact,
        style: {
          fontSize: "16px",
          fontFamily: "Montserrat",
          fontWeight: "500"
        }
      },
      xaxis: {
        categories: this.data.legend,
        labels: {
          style: {
            fontSize: '14px',
            fontFamily: 'Montserrat',
            colors: ["262626"]
          },
        }
      },
      yaxis: {
        labels: {
          style: {
            fontSize: '14px',
            fontFamily: 'Montserrat',
            colors: ["262626"]
          },
        },
        min: this.min,
        max: this.max
      },
      fill: {
        opacity: 1
      },
      legend: {
        fontSize: '16px',
        fontFamily: 'Montserrat'
      },
      title: {
        text: this.compact ? undefined : this.title.toUpperCase(),
        style: {
          fontSize: '20px',
          fontFamily: 'Montserrat',
          fontWeight: 700,
        }
      },
      grid: {
        borderColor: 'var(--chart-component-color)',
      },
      tooltip: {
        custom: function({ series, seriesIndex, dataPointIndex, w }) {
          let tooltip =
            '<div class="tooltip-base">' +
            '  <div class="tooltip-header">' +
                 w.globals.labels[dataPointIndex] +
            '  </div>' +
            '  <div class="tooltip-content">' +
            '    <div class="tooltip-data">' +
            '      <div class="tooltip-square" style="background:'+ w.globals.colors[seriesIndex] +'"></div>' +
            '      <a>' + w.globals.seriesNames[seriesIndex] + ': </a>' +
            '      <a style="margin-left: 0.35rem; font-weight: 500">' + series[seriesIndex][dataPointIndex] + '</a>' +
            '    </div>';

          w.globals.seriesGoals[seriesIndex][dataPointIndex].forEach(goalItem => {
            tooltip +=
              '<div class="tooltip-data">' +
              '  <div class="tooltip-line" style="background:'+ goalItem.strokeColor +'"></div>' +
              '  <a>' + goalItem.name + ': </a>' +
              '  <a style="margin-left: 0.35rem; font-weight: 500">' + goalItem.value + '</a>' +
              '</div>'
          });

          tooltip +=
            '  </div>' +
            '</div>';
          return tooltip;
        }
      },
      colors: this.data.series.map(c => c.color)
    };
  }

  public async getPngBlob(): Promise<Blob> {
    const base64: any = await this.apexChart.dataURI();
    if (base64.imgURI) {
      const decode = await fetch(base64.imgURI);
      return decode.blob();
    } else {
      throw new Error("dataURI did not return expected format");
    }
  }
}
