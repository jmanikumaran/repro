import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';
import { ReproDesigner, ReproViewer } from '@mdgs/repro';
// @ts-ignore: the sample templates are plain JavaScript without type declarations
import { examples } from '@mdgs/repro/examples';

// The invoice example: two linked tables (bills and items), one bill per page.
// Replace `data` with rows from your own API.
const sample: any = examples.invoice;

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <div class="tabs">
      <b>Repro</b>
      <button [class.on]="tab === 'design'" (click)="show('design')">Design</button>
      <button [class.on]="tab === 'run'" (click)="show('run')">Run</button>
    </div>
    <div class="host" #host></div>
  `,
})
export class AppComponent implements AfterViewInit, OnDestroy {
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLDivElement>;
  tab: 'design' | 'run' = 'design';
  private widget?: { destroy(): void };
  private template: any = sample.template;   // the template as last designed

  constructor(private zone: NgZone) {}

  ngAfterViewInit() { this.mount(); }
  show(tab: 'design' | 'run') { this.tab = tab; this.mount(); }

  private mount() {
    this.widget?.destroy();
    // run outside Angular so mouse moves and dragging do not trigger change detection
    this.zone.runOutsideAngular(() => {
      const el = this.host.nativeElement;
      this.widget = this.tab === 'design'
        ? new ReproDesigner(el, { template: this.template, data: sample.data, fields: sample.fields, onChange: (t: any) => { this.template = t; } })
        : new ReproViewer(el, { template: this.template, data: sample.data });
    });
  }
  ngOnDestroy() { this.widget?.destroy(); }
}
