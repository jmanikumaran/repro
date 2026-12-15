export type ElementType = 'text' | 'field' | 'formula' | 'summary' | 'line' | 'box' | 'image';

export interface ElementStyle {
  fontFamily?: string; fontSize?: number; bold?: boolean; italic?: boolean; underline?: boolean;
  color?: string; background?: string; align?: 'left' | 'center' | 'right' | 'justify'; valign?: 'top' | 'middle' | 'bottom';
  borderWidth?: number; borderColor?: string; borderStyle?: 'solid' | 'dashed' | 'dotted' | 'double'; radius?: number;
  padding?: number; wrap?: boolean; lineWidth?: number; lineStyle?: 'solid' | 'dashed' | 'dotted';
}

export interface ReportElement {
  id: string; type: ElementType; x: number; y: number; w: number; h: number; style: ElementStyle;
  text?: string;            // text: supports {{expr}} and {{expr | format}}
  field?: string;           // field / summary / image(url bound to a field)
  label?: string;           // CSV column header
  expr?: string;            // formula
  func?: 'sum' | 'avg' | 'count' | 'min' | 'max' | 'distinctcount'; // summary
  scope?: 'group' | 'report';
  format?: string;          // number[:d] | integer | currency:CODE | percent[:d] | date[:pattern] | datetime | upper | lower
  src?: string;             // image URL / data URI
  visible?: string;         // expression; element hidden when falsy
}

export interface Section { height: number; elements: ReportElement[]; visible?: string; newPageBefore?: boolean }

export interface ReportTemplate {
  version: 1; name: string;
  /** size: a preset name, or 'Custom' (then width/height are millimetres, 30–1500). */
  page: { size: PageSize; orientation: 'portrait' | 'landscape'; width?: number; height?: number; margins: { top: number; right: number; bottom: number; left: number } };
  groups: { field: string; sort?: 'asc' | 'desc' }[];
  sorts: { field: string; dir?: 'asc' | 'desc' }[];
  parameters: Record<string, unknown>;
  /** Linked data sources (master/detail): data can then be { table: rows, … } joined by these links. */
  sources?: DataSources;
  /** Inputs the viewer asks for; usable as $name in formulas and {{$name}} in text. */
  paramDefs: ParamDef[];
  sections: {
    reportHeader: Section; pageHeader: Section; groupHeader: Section[]; detail: Section;
    groupFooter: Section[]; reportFooter: Section; pageFooter: Section;
  };
}

export type PageSize = 'A3' | 'A4' | 'A5' | 'A6' | 'B4' | 'B5' | 'Letter' | 'Legal' | 'Tabloid' | 'Receipt80' | 'Receipt58' | 'Label4x6' | 'Custom';
export interface ParamDef { name: string; label?: string; type: 'text' | 'number' | 'date' | 'select'; default?: string | number; options?: string /* comma separated, for 'select' */ }

export interface FieldInfo { name: string; label?: string; type?: 'string' | 'number' | 'date' | 'boolean' }
export interface LayoutItem { id?: string; type: ElementType; x: number; y: number; w: number; h: number; style: ElementStyle; text?: string; raw?: unknown; src?: string }
export interface LayoutResult {
  pages: { number: number; width: number; height: number; items: LayoutItem[] }[];
  pageCount: number; rowCount: number; errors: { where: string; message: string }[]; page: { width: number; height: number };
}
export interface LayoutOptions { parameters?: Record<string, unknown>; locale?: string; now?: Date }

/** Rows, or named tables ({ bills: [...], items: [...] }) joined by the template's `sources` links. */
export type ReportData = object[] | Record<string, object[]>;
export interface SourceLink { from: string; to: string; as?: string; via?: string; fromKey?: string | string[]; toKey?: string | string[]; join?: 'inner' | 'left' }
export interface DataSources { primary?: string; links: SourceLink[] }
export function resolveData(template: Partial<ReportTemplate>, data: ReportData | null | undefined, opts?: { maxRows?: number }): object[];
export function normalizeSources(s: unknown): DataSources | undefined;
export function validateSources(s: unknown): { where: string; message: string }[];
export function sourceNames(data: unknown): string[];
export function keyFields(k: string | string[]): string[];
export function suggestLinks(data: unknown): DataSources;
export function activeSources(sources: unknown, names?: string[]): string[];
export function primaryName(sources: unknown, names?: string[]): string;
export function layout(template: Partial<ReportTemplate>, data?: ReportData, opts?: LayoutOptions): LayoutResult;
export function renderDocument(result: LayoutResult, opts?: { title?: string }): string;
export function renderPages(result: LayoutResult): string;
export interface ExportOptions { formatted?: boolean; locale?: string; parameters?: Record<string, unknown>; sheetName?: string }
export type ExportFormat = 'pdf' | 'html' | 'doc' | 'xlsx' | 'csv' | 'tsv' | 'json' | 'md' | 'txt';
export interface ExportResult { data: string | Uint8Array; mime: string; ext: string; label: string }
export function toCSV(template: Partial<ReportTemplate>, data?: ReportData, opts?: ExportOptions): string;
export function toTSV(template: Partial<ReportTemplate>, data?: ReportData, opts?: ExportOptions): string;
export function toJSON(template: Partial<ReportTemplate>, data?: ReportData, opts?: ExportOptions): string;
export function toMarkdown(template: Partial<ReportTemplate>, data?: ReportData, opts?: ExportOptions): string;
export function toText(template: Partial<ReportTemplate>, data?: ReportData, opts?: ExportOptions): string;
/** Real .xlsx workbook bytes. */
export function toXLSX(template: Partial<ReportTemplate>, data?: ReportData, opts?: ExportOptions): Uint8Array;
/** Paginated report as a standalone HTML document (opens in Word as .doc). */
export function toDoc(template: Partial<ReportTemplate>, data?: ReportData, opts?: LayoutOptions): string;
/**
 * PDF bytes. Latin text is selectable vector text; other scripts (Tamil, Hindi, Arabic, Chinese…) and registered custom fonts are
 * drawn with a canvas (automatic in browsers; in Node pass `rasterizer`, else they print as "?"). JPEG data-URI images only.
 */
export function toPDF(template: Partial<ReportTemplate>, data?: ReportData, opts?: LayoutOptions & { title?: string; author?: string; rasterizer?: TextRasterizer | null }): Uint8Array;
export function renderPDF(result: LayoutResult, opts?: { title?: string; author?: string; rasterizer?: TextRasterizer | null }): Uint8Array;

/** Draws text the PDF standard fonts cannot. */
export interface TextRasterizer { measure(text: string, font: object): number; metrics(text: string, font: object): { ascent: number; descent: number }; draw(text: string, font: object): object | null }
/** Build a rasterizer from a canvas factory, for Node: `createCanvasRasterizer((w, h) => createCanvas(w, h))`. */
export function createCanvasRasterizer(createCanvas: (width: number, height: number) => unknown): TextRasterizer;

export interface FontDefinition { family: string; src: string | ArrayBuffer | Uint8Array; weight?: number | string; style?: 'normal' | 'italic' }
/** Register custom fonts for the designer, preview, print, HTML export and PDF. Resolves when they are loaded. */
export function registerFonts(fonts: FontDefinition[]): Promise<void>;
export function registeredFamilies(): string[];
export function toTable(template: Partial<ReportTemplate>, data?: ReportData, opts?: ExportOptions): { headers: string[]; rows: unknown[][]; name: string };
export function zipStore(files: { name: string; data: string | Uint8Array }[]): Uint8Array;
export const EXPORT_FORMATS: Record<ExportFormat, { label: string; ext: string; mime: string }>;
export function exportReport(format: ExportFormat, template: Partial<ReportTemplate>, data?: ReportData, opts?: ExportOptions & LayoutOptions): ExportResult;
export function validateTemplate(template: Partial<ReportTemplate>): { where: string; message: string }[];
export function normalizeTemplate<T extends object>(t: T): ReportTemplate;
export function blankTemplate(name?: string): ReportTemplate;
export function compile(expr: string): (ctx: object) => unknown;
export function evaluate(expr: string, ctx: object): unknown;
export function formatValue(value: unknown, format?: string, locale?: string): string;
export function formatDate(d: Date, pattern?: string): string;
export function defaultParameters(t: Partial<ReportTemplate>): Record<string, unknown>;
export function mmToPx(mm: number): number;
export function pxToMm(px: number): number;
export const CUSTOM_SIZE: 'Custom';
export function pageDims(page: Partial<ReportTemplate['page']>): { width: number; height: number };
export const PAGE_SIZES: Record<string, [number, number]>;
export const SUMMARY_FUNCS: string[];

export namespace builders {
  function text(x: number, y: number, w: number, h: number, text: string, style?: ElementStyle): ReportElement;
  function field(x: number, y: number, w: number, h: number, field: string, format?: string, style?: ElementStyle): ReportElement;
  function formula(x: number, y: number, w: number, h: number, expr: string, format?: string, style?: ElementStyle): ReportElement;
  function summary(x: number, y: number, w: number, h: number, func: string, field: string, format?: string, style?: ElementStyle, scope?: 'group' | 'report'): ReportElement;
  function line(x: number, y: number, w: number, h?: number, style?: ElementStyle): ReportElement;
  function box(x: number, y: number, w: number, h: number, style?: ElementStyle): ReportElement;
  function image(x: number, y: number, w: number, h: number, src: string, style?: ElementStyle): ReportElement;
  function imageField(x: number, y: number, w: number, h: number, field: string, style?: ElementStyle): ReportElement;
}

// ---------- template stores ----------
export interface ReportRecord {
  id: string; name: string; module: string; createdAt: string;
  draft: { template: ReportTemplate; updatedAt: string };
  published: { version: number; template: ReportTemplate; publishedAt: string; note: string } | null;
  versions: { version: number; publishedAt: string; note: string }[];
}
export interface ReportSummary { id: string; name: string; module: string; status: 'draft' | 'published'; version: number; publishedAt: string | null; draftUpdatedAt: string; hasUnpublishedChanges: boolean }
export interface TemplateStore {
  list(q?: { module?: string; status?: 'draft' | 'published' }): Promise<ReportSummary[]>;
  get(id: string): Promise<ReportRecord>;
  getVersion(id: string, version: number): Promise<{ version: number; template: ReportTemplate; publishedAt: string; note: string }>;
  saveDraft(id: string | null, body: { name?: string; module?: string; template: Partial<ReportTemplate> }): Promise<ReportRecord>;
  publish(id: string, body?: { note?: string }): Promise<ReportRecord>;
  unpublish(id: string): Promise<ReportRecord>;
  rollback(id: string, version: number): Promise<ReportRecord>;
  delete(id: string): Promise<void>;
}
export class StoreError extends Error { code: string; status?: number }
export class MemoryTemplateStore implements TemplateStore {
  list: TemplateStore['list']; get: TemplateStore['get']; getVersion: TemplateStore['getVersion']; saveDraft: TemplateStore['saveDraft'];
  publish: TemplateStore['publish']; unpublish: TemplateStore['unpublish']; rollback: TemplateStore['rollback']; delete: TemplateStore['delete'];
}
export class LocalStorageTemplateStore extends MemoryTemplateStore { constructor(o?: { key?: string; storage?: { getItem(k: string): string | null; setItem(k: string, v: string): void } }) }
export class HttpTemplateStore implements TemplateStore {
  constructor(o: { baseUrl: string; headers?: Record<string, string> | (() => Record<string, string>); fetch?: typeof fetch; credentials?: RequestCredentials });
  list: TemplateStore['list']; get: TemplateStore['get']; getVersion: TemplateStore['getVersion']; saveDraft: TemplateStore['saveDraft'];
  publish: TemplateStore['publish']; unpublish: TemplateStore['unpublish']; rollback: TemplateStore['rollback']; delete: TemplateStore['delete'];
}

export type LoadingPhase = 'template' | 'data' | 'render' | 'open' | 'save' | 'publish' | 'history';
export interface LoadingOptions {
  /** Return your own indicator (a DOM node, or a plain string). It is placed inside the overlay; return nothing for an empty overlay. */
  render?: (ctx: { phase: LoadingPhase; message: string }) => Node | string | null | undefined | void;
  message?: string;                                 // fallback text for any phase
  messages?: Partial<Record<LoadingPhase, string>>; // per-phase text for the built-in spinner / your render()
  delay?: number;                                   // ms before the overlay appears (default 120) - avoids flicker on fast loads
  minDuration?: number;                             // ms the overlay stays once shown (default 250)
}

export interface DesignerOptions {
  /** Custom fonts (see registerFonts); they also appear in the designer's Font list. */
  fonts?: FontDefinition[];
  template?: Partial<ReportTemplate>;
  data?: ReportData;                    // sample rows used for preview/print/CSV
  fields?: FieldInfo[];                 // field explorer; inferred from data[0] when omitted
  parameters?: Record<string, unknown>;
  /** Formats offered in the Export menu (default: all). [] hides the menu. */
  /** Preview only the first N sample rows so the designer stays responsive (default 2000). */
  previewRows?: number;
  exportFormats?: ExportFormat[];
  onExport?: (format: ExportFormat, result: ExportResult) => void;
  locale?: string;
  zoom?: number;
  onChange?: (template: ReportTemplate) => void;
  onSave?: (template: ReportTemplate) => void; // Save button / Ctrl+S; downloads JSON when omitted (ignored when `store` is set)
  /** Enables Save draft / Publish / History. With `reportId`, that report's draft is loaded (overriding `template`). */
  store?: TemplateStore; reportId?: string; module?: string;
  /** After a draft is saved, with the draft as a run package. Also fired as a bubbling `repro-save-draft` DOM event (detail: { record, package }). */
  onSaveDraft?: (record: ReportRecord, pkg: RunPackage) => void;
  /** Called after publishing with the record and the run package (everything needed to run the report). Also fired as a bubbling `repro-publish` DOM event (detail: { record, package }). */
  onPublish?: (record: ReportRecord, pkg: RunPackage) => void;
  /** The New button. When set (or when a `repro-new` listener calls `preventDefault()`) the built-in confirm is skipped and you decide: ask the user, save a draft, then call `detail.newReport()` to start a blank report. */
  onNew?: (detail: { record: ReportRecord | null; package: RunPackage | null; dirty: boolean; reportId: string | null; module: string; newReport: (template?: ReportTemplate, module?: string) => void }) => void;
  /** Called before publishing; return false (or throw) to cancel. `pkg.meta` is yours to fill; `pkg.report.note` may be changed. Also a cancelable `repro-before-publish` event (detail: { record, package }). */
  onBeforePublish?: (pkg: RunPackage, record: ReportRecord) => boolean | void | Promise<boolean | void>;
  /** Called when the user asks to save a draft; return false to cancel. Also a cancelable `repro-before-save-draft` event. */
  onBeforeSaveDraft?: (pkg: RunPackage, record: ReportRecord | null) => boolean | void | Promise<boolean | void>;
  /** Called before Unpublish (before the built-in confirm); return false to cancel. Also a cancelable `repro-before-unpublish` event. */
  onBeforeUnpublish?: (record: ReportRecord) => boolean | void | Promise<boolean | void>;
  /** After a report was unpublished. Also a bubbling `repro-unpublish` event (detail: { record }). */
  onUnpublish?: (record: ReportRecord) => void;
  /** Called before an older version is copied into the editor ("Load into editor"); return false to cancel. Also a cancelable `repro-before-load-version` event. */
  onBeforeLoadVersion?: (detail: { record: ReportRecord; version: number; dirty: boolean }) => boolean | void | Promise<boolean | void>;
  /** A store call or action failed (save, publish, open, history, unpublish, load version). The user also sees a message in the designer. */
  onError?: (error: Error, action: 'save-draft' | 'publish' | 'open' | 'history' | 'unpublish' | 'load-version' | 'fonts') => void;
  /** Replace the browser's confirm / prompt / alert with your own dialogs. Each may return a Promise. `ctx.action` says what it is for. */
  dialogs?: {
    confirm?: (message: string, ctx: { action: string }) => boolean | Promise<boolean>;
    prompt?: (message: string, defaultValue: string, ctx: { action: string }) => string | null | Promise<string | null>;
    alert?: (message: string, ctx: { action: string }) => void | Promise<void>;
  };
  /** `false` = never show the built-in confirmations (New, Unpublish, Publish with problems, Load version): your hooks decide. Default true. */
  confirmations?: boolean;
  /** `false` = no built-in overlay (use onLoadingChange / the `repro:loading` event to draw your own). */
  loading?: false | LoadingOptions;
  onLoadingChange?: (isLoading: boolean, phase: LoadingPhase) => void;
}

export class ReproDesigner {
  constructor(container: HTMLElement, options?: DesignerOptions);
  getTemplate(): ReportTemplate;
  setTemplate(t: Partial<ReportTemplate>): void;
  setData(rows: ReportData): void;
  setFields(fields: FieldInfo[]): void;
  setParameters(p: Record<string, unknown>): void;
  layout(): LayoutResult;
  toHTML(): string;
  toCSV(): string;
  exportData(format: ExportFormat): ExportResult;
  exportAs(format: ExportFormat): void | Promise<void>;
  validate(): { where: string; message: string }[];
  preview(): HTMLElement;
  undo(): void; redo(): void;
  destroy(): void;
  // store workflow (require `store`)
  ready: Promise<void>;
  readonly loading: boolean;
  open(reportId: string): Promise<void>;
  newReport(template?: Partial<ReportTemplate>, module?: string): void;
  saveDraft(): Promise<ReportRecord | null>;
  publish(): Promise<void>;
  showHistory(): Promise<void>;
  /** Same as clicking New: runs `onNew` / `repro-new`, or the built-in confirm. */
  requestNew(): Promise<void>;
  unpublish(): Promise<boolean>;
  loadVersion(version: number): Promise<boolean>;
  isDirty(): boolean;
  markClean(): void;
  getReportId(): string | null;
  getRecord(): ReportRecord | null;
  /** The run package of what is on screen now, unsaved edits included. */
  getRunPackage(meta?: Record<string, unknown>): RunPackage;
}

export interface ViewerOptions {
  /** Custom fonts used by the report (see registerFonts). */
  fonts?: FontDefinition[];
  template?: Partial<ReportTemplate>;
  /** Alternative to `template`: loads the published version (or the draft when `draft: true`). */
  store?: TemplateStore; reportId?: string; draft?: boolean;
  loadData?: (params: Record<string, unknown>, template: ReportTemplate) => ReportData | Promise<ReportData>;
  data?: ReportData;
  parameters?: Record<string, unknown>;
  /** Formats offered in the Export menu (default: all). [] hides the menu. */
  exportFormats?: ExportFormat[];
  onExport?: (format: ExportFormat, result: ExportResult) => void;
  /** Refuse to preview more rows than this (default 25000, Infinity = no limit). Export still works. */
  maxRows?: number;
  autoRun?: boolean; locale?: string; title?: string; showToolbar?: boolean;
  /** `false` = no built-in overlay (use onLoadingChange / the `repro-v:loading` event to draw your own). */
  loading?: false | LoadingOptions;
  onLoadingChange?: (isLoading: boolean, phase: LoadingPhase) => void;
  onRun?: (result: LayoutResult) => void; onError?: (error: Error) => void;
}
export class ReproViewer {
  constructor(container: HTMLElement, options?: ViewerOptions);
  ready: Promise<void>;
  readonly loading: boolean;
  run(overrides?: Record<string, unknown>): Promise<LayoutResult | null>;
  setTemplate(t: Partial<ReportTemplate>): void;
  getParameters(): Record<string, unknown>;
  setParameters(p: Record<string, unknown>): void;
  print(): void; toHTML(): string; toCSV(): string;
  exportData(format: ExportFormat): ExportResult;
  exportAs(format: ExportFormat): void | Promise<void>;
  setZoom(z: number | 'fit'): void;
  destroy(): void;
}

/** Everything needed to run a published report, as plain JSON. */
export interface RunPackage {
  format: 'repro-report-run'; formatVersion: number;
  report: { id: string; name: string; module: string; version: number; publishedAt: string | null; note: string };
  template: ReportTemplate;
  page: { width: number; height: number; [k: string]: unknown };
  parameters: { defs: object[]; defaults: Record<string, unknown> };
  /** What the data passed to run the report must look like: rows, or named tables. */
  data: { kind: 'rows' | 'tables'; primary: string; tables: string[]; requiredInput: string[]; links: SourceLink[] };
  exports: ExportFormat[];
  meta: Record<string, unknown>;
}
export function buildRunPackage(input: ReportRecord | Partial<ReportTemplate>, meta?: Record<string, unknown>): RunPackage;
export function runPackage(pkg: RunPackage, data: ReportData, opts?: { parameters?: Record<string, unknown>; locale?: string }): LayoutResult;
export function runPackage(pkg: RunPackage, data: ReportData, opts: { format: ExportFormat; parameters?: Record<string, unknown>; locale?: string }): { data: string | Uint8Array; mime: string; ext: string; label: string };
export const RUN_PACKAGE_FORMAT: 'repro-report-run';
