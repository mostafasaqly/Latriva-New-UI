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
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { map } from 'rxjs';
import { Course, GRADES, Subject, SUBJECTS } from '@core/data/admin/admin.models';
import { AdminCatalogService } from '@core/data/admin/admin-catalog.service';
import { Button } from '@shared/components/button/button';
import { Drawer } from '@shared/components/drawer/drawer';
import { Select, SelectOption } from '@shared/components/select/select';

/**
 * Stitch "Admin Edit Course Drawer" (also used to create a course): name, grade, subject,
 * description and the books it contains. Routes `courses/:id` and `courses/new`.
 */
@Component({
  selector: 'app-course-drawer',
  imports: [Select, SelectOption, ReactiveFormsModule, TranslocoDirective, Button, Drawer],
  providers: [provideTranslocoScope('admin')],
  templateUrl: './course-drawer.html',
  styleUrl: './course-drawer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CourseDrawer {
  private readonly data = inject(AdminCatalogService);
  private readonly router = inject(Router);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  protected readonly id = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('id') ?? 'new')),
    { initialValue: 'new' },
  );
  protected readonly isNew = computed(() => this.id() === 'new');
  protected readonly course = computed(() =>
    this.isNew() ? undefined : this.data.course(this.id()),
  );
  protected readonly books = this.data.books;
  protected readonly grades = GRADES;
  protected readonly subjects = SUBJECTS;

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(80)]],
    grade: [10],
    subject: ['science' as Subject],
    description: ['', Validators.maxLength(500)],
  });

  /** Ids of the books ticked in the list. */
  protected readonly bookIds = signal<ReadonlySet<string>>(new Set());

  constructor() {
    effect(() => {
      const course = this.course();
      untracked(() => this.fill(course));
    });
  }

  private fill(course: Course | undefined): void {
    this.form.reset({
      name: course?.name ?? '',
      grade: course?.grade ?? 10,
      subject: course?.subject ?? 'science',
      description: course?.description ?? '',
    });
    this.bookIds.set(
      new Set(
        course
          ? this.books()
              .filter((b) => b.courseId === course.id)
              .map((b) => b.id)
          : [],
      ),
    );
  }

  protected toggleBook(id: string, on: boolean): void {
    this.bookIds.update((ids) => {
      const next = new Set(ids);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  protected nameError(): boolean {
    const c = this.form.controls.name;
    return c.touched && c.invalid;
  }

  protected close(): void {
    void this.router.navigate(['/admin/courses']);
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.host.nativeElement.querySelector<HTMLElement>('#course-name')?.focus();
      return;
    }
    const value = this.form.getRawValue();
    this.data.saveCourse(this.isNew() ? null : this.id(), {
      ...value,
      grade: Number(value.grade),
      bookIds: [...this.bookIds()],
    });
    this.close();
  }
}
