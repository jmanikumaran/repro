// Putting it together in Angular. The store is provided once; the HTTP headers come from your auth service.
import { Component, inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { HttpTemplateStore, type ReportRecord, type ReportTemplate } from '@mdgs/repro';
import { ReproDesignerComponent } from './repro-designer.component';
import { ReproViewerComponent } from './repro-viewer.component';

@Injectable({ providedIn: 'root' })
export class ReportStoreService extends HttpTemplateStore {
  constructor() {
    super({ baseUrl: '/api/report-templates', headers: () => ({ Authorization: `Bearer ${localStorage.getItem('access_token') ?? ''}` }) });
  }
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReproDesignerComponent, ReproViewerComponent],
  template: `
    <button (click)="mode = 'admin'">Design</button>
    <button (click)="mode = 'user'" [disabled]="!reportId">Run</button>

    @if (mode === 'admin') {
      <repro-designer [store]="store" [reportId]="reportId" module="sales" [data]="sample" (published)="onPublished($event)" />
    } @else {
      <repro-viewer [store]="store" [reportId]="reportId!" [loadData]="loadPayroll" />
    }
  `,
})
export class AppComponent {
  store = inject(ReportStoreService);
  private http = inject(HttpClient);

  mode: 'admin' | 'user' = 'admin';
  reportId?: string;
  sample = [{ dept: 'HR', name: 'Asha', salary: 3200 }, { dept: 'HR', name: 'Ben', salary: 2800 }];

  onPublished(rec: ReportRecord) { this.reportId = rec.id; }

  // Arrow function so `this` is bound when the viewer calls it.
  loadPayroll = (params: Record<string, unknown>, _tpl: ReportTemplate) =>
    firstValueFrom(this.http.get<object[]>('/api/payroll', { params: { period: String(params['period'] ?? '') } }));
}
