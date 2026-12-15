// Angular (standalone components, v14+). No module or angular.json changes needed: the library injects its own CSS.
// IMPORTANT: construct it inside ngZone.runOutsideAngular - the designer handles many pointer events and you don't want
// Angular change detection firing on every mouse move. Re-enter the zone only when emitting to your app.
import { AfterViewInit, Component, ElementRef, EventEmitter, Input, NgZone, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { ReproDesigner, type FieldInfo, type ReportRecord, type TemplateStore } from '@mdgs/repro';

@Component({
  selector: 'repro-designer',
  standalone: true,
  template: '<div #host class="host"></div>',
  styles: [':host{display:block;height:80vh}.host{height:100%}'],
})
export class ReproDesignerComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLElement>;

  @Input({ required: true }) store!: TemplateStore;
  @Input() reportId?: string;
  @Input() module = '';
  @Input() data: object[] = [];
  @Input() fields?: FieldInfo[];
  @Output() published = new EventEmitter<ReportRecord>();
  @Output() draftSaved = new EventEmitter<ReportRecord>();

  private designer?: ReproDesigner;

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      this.designer = new ReproDesigner(this.host.nativeElement, {
        store: this.store, reportId: this.reportId, module: this.module, data: this.data, fields: this.fields,
        onPublish: (rec) => this.zone.run(() => this.published.emit(rec)),
        onSaveDraft: (rec) => this.zone.run(() => this.draftSaved.emit(rec)),
      });
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.designer) return;                       // first change fires before the view exists
    if (changes['data']) this.designer.setData(this.data);
    if (changes['fields'] && this.fields) this.designer.setFields(this.fields);
    if (changes['reportId'] && this.reportId) this.zone.runOutsideAngular(() => this.designer!.open(this.reportId!));
  }

  ngOnDestroy(): void { this.designer?.destroy(); }
}
