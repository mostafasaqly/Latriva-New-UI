import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormArray,
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { map } from 'rxjs';
import { Book, FileStatus } from '@core/data/admin/admin.models';
import { AdminCatalogService } from '@core/data/admin/admin-catalog.service';
import { Button } from '@shared/components/button/button';
import { Drawer } from '@shared/components/drawer/drawer';
import { Icon } from '@shared/components/icon/icon';
import { Select, SelectOption } from '@shared/components/select/select';

const MAX_PDF_BYTES = 50 * 1024 * 1024;
/** Simulated time for the server to process an uploaded PDF. */
const PROCESSING_MS = 4000;

/**
 * Stitch "Admin Edit Book Drawer" (also used to add a book): PDF, name, description, course,
 * price and the ordered chapter list. Routes `books/:id` and `books/new`.
 */
@Component({
  selector: 'app-book-drawer',
  imports: [Select, SelectOption, ReactiveFormsModule, TranslocoDirective, Button, Drawer, Icon],
  providers: [provideTranslocoScope('admin')],
  templateUrl: './book-drawer.html',
  styleUrl: './book-drawer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookDrawer {
  private readonly data = inject(AdminCatalogService);
  private readonly router = inject(Router);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  protected readonly id = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('id') ?? 'new')),
    { initialValue: 'new' },
  );
  protected readonly isNew = computed(() => this.id() === 'new');
  protected readonly book = computed(() => (this.isNew() ? undefined : this.data.book(this.id())));
  protected readonly courses = this.data.courses;

  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(120)]],
    description: ['', Validators.maxLength(500)],
    courseId: [''],
    price: [0, [Validators.required, Validators.min(0), Validators.max(999)]],
    chapters: this.fb.array<FormControl<string>>([]),
  });

  /** Chosen PDF name, its status after saving, and an upload error. */
  protected readonly file = signal('');
  private readonly fileStatus = signal<FileStatus>('none');
  private readonly fileChanged = signal(false);
  protected readonly fileError = signal<'type' | 'size' | null>(null);

  constructor() {
    // Fill the form for the book being edited (only when that book changes).
    effect(() => {
      const book = this.book();
      untracked(() => this.fill(book));
    });
  }

  private fill(book: Book | undefined): void {
    this.chapters.clear();
    for (const chapter of book?.chapters ?? ['']) this.chapters.push(this.chapter(chapter));
    this.form.reset({
      title: book?.title ?? '',
      description: book?.description ?? '',
      courseId: book?.courseId ?? this.courses()[0]?.id ?? '',
      price: book?.price ?? 0,
    });
    this.file.set(book?.file ?? '');
    this.fileStatus.set(book?.fileStatus ?? 'none');
    this.fileChanged.set(false);
  }

  protected get chapters(): FormArray<FormControl<string>> {
    return this.form.controls.chapters;
  }

  private chapter(name: string): FormControl<string> {
    return this.fb.control(name, Validators.maxLength(120));
  }

  /* ---------- chapters ---------- */
  protected addChapter(): void {
    this.chapters.push(this.chapter(''));
    // Focus the new row once it is rendered.
    setTimeout(() =>
      this.host.nativeElement
        .querySelector<HTMLInputElement>(`#chapter-${this.chapters.length - 1}`)
        ?.focus(),
    );
  }

  protected move(index: number, step: -1 | 1): void {
    const target = index + step;
    if (target < 0 || target >= this.chapters.length) return;
    const control = this.chapters.at(index);
    this.chapters.removeAt(index);
    this.chapters.insert(target, control);
  }

  protected remove(index: number): void {
    this.chapters.removeAt(index);
  }

  /** Names typed so far, empty rows left out. */
  private chapterNames(): string[] {
    return this.chapters
      .getRawValue()
      .map((c) => c.trim())
      .filter(Boolean);
  }

  protected readonly chaptersError = signal(false);

  /* ---------- PDF ---------- */
  protected pick(event: Event): void {
    const input = event.target as HTMLInputElement;
    const picked = input.files?.[0];
    input.value = '';
    if (!picked) return;
    const isPdf = picked.type === 'application/pdf' || picked.name.toLowerCase().endsWith('.pdf');
    this.fileError.set(!isPdf ? 'type' : picked.size > MAX_PDF_BYTES ? 'size' : null);
    if (this.fileError()) return;
    this.file.set(picked.name);
    this.fileChanged.set(true);
  }

  /* ---------- save ---------- */
  protected close(): void {
    void this.router.navigate(['/admin/books']);
  }

  protected titleError(): boolean {
    const c = this.form.controls.title;
    return c.touched && c.invalid;
  }

  protected priceError(): boolean {
    const c = this.form.controls.price;
    return c.touched && c.invalid;
  }

  protected save(): void {
    const chapters = this.chapterNames();
    this.chaptersError.set(chapters.length === 0);
    if (this.form.invalid || this.chaptersError()) {
      this.form.markAllAsTouched();
      setTimeout(() =>
        this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    const value = this.form.getRawValue();
    const fileStatus: FileStatus = !this.file()
      ? 'none'
      : this.fileChanged()
        ? 'processing'
        : this.fileStatus();
    const id = this.data.saveBook(this.isNew() ? null : this.id(), {
      title: value.title,
      description: value.description,
      courseId: value.courseId,
      price: Number(value.price),
      file: this.file(),
      fileStatus,
      chapters,
    });
    if (fileStatus === 'processing') {
      // Simulated server processing; it finishes even after the drawer is closed.
      setTimeout(() => this.data.markReady(id), PROCESSING_MS);
    }
    this.close();
  }
}
