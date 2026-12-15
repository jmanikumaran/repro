// Angular viewer for end users. `loadData` is your own function (typically HttpClient -> firstValueFrom).
// Loading is exposed as an Output so you can show an Angular Material progress bar, skeleton, etc.
import { AfterViewInit, Component, ElementRef, EventEmitter, Input, NgZone, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { ReproViewer, type ReportTemplate, type TemplateStore } from '@mdgs/repro';

@Component({
  selector: 'repro-viewer',
  standalone: true,
  template: '<div #host class="host"></div>',
  styles: [':host{display:block;height:80vh}.host{height:100%}'],
})
export class ReproViewerComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLElement>;

  @Input({ required: true }) store!: TemplateStore;
  @Input({ required: true }) reportId!: string;
  @Input({ required: true }) loadData!: (params: Record<string, unknown>, template: ReportTemplate) => Promise<object[]>;
  /** false = hide the built-in overlay and use the `loadingChange` output to draw your own. */
  @Input() builtInLoading = true;
  @Output() loadingChange = new EventEmitter<boolean>();
  @Output() failed = new EventEmitter<Error>();

  private viewer?: ReproViewer;

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void { this.create(); }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.viewer && (changes['reportId'] || changes['store']) && !changes['reportId']?.firstChange) { this.viewer.destroy(); this.create(); }
  }

  private create(): void {
    this.zone.runOutsideAngular(() => {
      this.viewer = new ReproViewer(this.host.nativeElement, {
        store: this.store, reportId: this.reportId,
        loadData: (params, tpl) => this.loadData(params, tpl),
        ...(this.builtInLoading ? {} : { loading: false as const }),
        onLoadingChange: (on) => this.zone.run(() => this.loadingChange.emit(on)),
        onError: (e) => this.zone.run(() => this.failed.emit(e)),
      });
    });
  }

  ngOnDestroy(): void { this.viewer?.destroy(); }
}
