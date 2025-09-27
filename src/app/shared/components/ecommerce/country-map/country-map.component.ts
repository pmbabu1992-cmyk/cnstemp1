import {
  Component,
  NgZone,
  ElementRef,
  ViewChild,
  Inject,
  PLATFORM_ID,
  AfterViewInit,
  OnDestroy
} from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';

@Component({
  selector: 'app-country-map',
  standalone: true,
  imports: [CommonModule], // required for *ngIf
  template: `<div *ngIf="isBrowser" #chartdiv style="width:100%; height:300px; border-radius:1rem;"></div>`,
})
export class CountryMapComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chartdiv', { static: false }) chartdiv?: ElementRef<HTMLElement>;

  root?: any;           // am5.Root
  public isBrowser: boolean;   // 👈 must be public for template

  constructor(
    private zone: NgZone,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  async ngAfterViewInit() {
    if (!this.isBrowser) return;
    if (!this.chartdiv?.nativeElement) return;

    // Lazy-load amCharts only in the browser
    const am5 = await import('@amcharts/amcharts5');
    const am5map = await import('@amcharts/amcharts5/map');
    const worldLow = (await import('@amcharts/amcharts5-geodata/worldLow')).default;

    this.zone.runOutsideAngular(() => {
      this.root = am5.Root.new(this.chartdiv!.nativeElement);

      const chart = this.root.container.children.push(
        am5map.MapChart.new(this.root, {
          panX: 'none',
          panY: 'none',
          wheelX: 'none',
          wheelY: 'none',
          projection: am5map.geoMercator(),
        })
      );

      const polygonSeries = chart.series.push(
        am5map.MapPolygonSeries.new(this.root, {
          geoJSON: worldLow,
          exclude: ['AQ'],
        })
      );

      polygonSeries.mapPolygons.template.setAll({
        tooltipText: '{name}',
        interactive: true,
        fill: am5.color(0xE5EAF2),
        stroke: am5.color(0xD0D5DD),
      });
      polygonSeries.mapPolygons.template.states.create('hover', {
        fill: am5.color(0x465FFF),
      });

      const pointSeries = chart.series.push(am5map.MapPointSeries.new(this.root, {}));

      const markers = [
        { lat: 37.2580397, lon: -104.657039, name: 'United States' },
        { lat: 20.7504374, lon: 73.7276105, name: 'India' },
        { lat: 55.3781, lon: -3.4360, name: 'United Kingdom' },
        { lat: 60.1282, lon: 18.6435, name: 'Sweden' },
      ];

      // one bullet definition is enough
      pointSeries.bullets.push(() =>
        am5.Bullet.new(this.root!, {
          sprite: am5.Circle.new(this.root!, {
            radius: 6,
            fill: am5.color(0x465FFF),
            stroke: am5.color(0xffffff),
            strokeWidth: 2,
          }),
        })
      );

      markers.forEach((m) => {
        pointSeries.pushDataItem({
          latitude: m.lat,
          longitude: m.lon,
          tooltipText: m.name,
        });
      });
    });
  }

  ngOnDestroy() {
    this.root?.dispose();
  }
}
