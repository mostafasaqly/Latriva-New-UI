import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterOutlet } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import {
  Book,
  FILE_STATUS_TONE,
  FILE_STATUSES,
  FileStatus,
  SUBJECT_TONE,
} from '@core/data/admin/admin.models';
import { AdminCatalogService } from '@core/data/admin/admin-catalog.service';
import { Button } from '@shared/components/button/button';
import { ConfirmDialog } from '@shared/components/confirm-dialog/confirm-dialog';
import { Icon } from '@shared/components/icon/icon';
import { injectPlural } from '@shared/utils/plural';
import { Tone } from '@shared/utils/tone';
import { injectFormat } from '../admin';
import { Select, SelectOption } from '@shared/components/select/select';

/** Admin "Books" (Stitch "Admin Books"): the library, its PDFs and chapters. */
@Component({
  selector: 'app-admin-books',
  imports: [
    Select,
    SelectOption,
    FormsModule,
    RouterLink,
    RouterOutlet,
    TranslocoDirective,
    Button,
    ConfirmDialog,
    Icon,
  ],
  providers: [provideTranslocoScope('admin')],
  templateUrl: './books.html',
  styleUrl: './books.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminBooks {
  private readonly data = inject(AdminCatalogService);

  protected readonly format = injectFormat();
  protected readonly plural = injectPlural();
  protected readonly courses = this.data.courses;
  protected readonly fileStatuses = FILE_STATUSES;
  protected readonly fileTone = FILE_STATUS_TONE;

  protected readonly search = signal('');
  protected readonly course = signal('');
  protected readonly fileStatus = signal<FileStatus | ''>('');

  private readonly courseById = computed(() => new Map(this.courses().map((c) => [c.id, c])));

  protected readonly books = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.data
      .books()
      .filter(
        (b) =>
          (!this.course() || b.courseId === this.course()) &&
          (!this.fileStatus() || b.fileStatus === this.fileStatus()) &&
          (!q || b.title.toLowerCase().includes(q) || b.file.toLowerCase().includes(q)),
      );
  });

  protected readonly filtered = computed(
    () => !!(this.search() || this.course() || this.fileStatus()),
  );

  protected courseName(book: Book): string | null {
    return this.courseById().get(book.courseId)?.name ?? null;
  }

  protected tone(book: Book): Tone {
    const course = this.courseById().get(book.courseId);
    return course ? SUBJECT_TONE[course.subject] : 'neutral';
  }

  protected clearFilters(): void {
    this.search.set('');
    this.course.set('');
    this.fileStatus.set('');
  }

  /* ---------- delete ---------- */
  protected readonly deleting = signal<Book | null>(null);
  protected readonly deleteOpen = signal(false);

  protected askDelete(book: Book): void {
    this.deleting.set(book);
    this.deleteOpen.set(true);
  }

  protected confirmDelete(): void {
    const book = this.deleting();
    if (book) this.data.deleteBook(book.id);
  }
}
