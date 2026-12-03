import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterOutlet } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import {
  Course,
  COURSE_STATUSES,
  CourseStatus,
  GRADES,
  SUBJECT_TONE,
} from '@core/data/admin/admin.models';
import { AdminCatalogService } from '@core/data/admin/admin-catalog.service';
import { Button } from '@shared/components/button/button';
import { ConfirmDialog } from '@shared/components/confirm-dialog/confirm-dialog';
import { Icon } from '@shared/components/icon/icon';
import { injectPlural } from '@shared/utils/plural';
import { injectFormat } from '../admin';
import { Select, SelectOption } from '@shared/components/select/select';

/** Admin "Courses" (Stitch "Admin Courses"): books grouped by subject and grade, published or not. */
@Component({
  selector: 'app-admin-courses',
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
  templateUrl: './courses.html',
  styleUrl: './courses.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminCourses {
  private readonly data = inject(AdminCatalogService);

  protected readonly format = injectFormat();
  protected readonly plural = injectPlural();
  protected readonly grades = GRADES;
  protected readonly statuses = COURSE_STATUSES;
  protected readonly subjectTone = SUBJECT_TONE;
  protected readonly booksByCourse = this.data.booksByCourse;

  protected readonly search = signal('');
  protected readonly grade = signal('');
  protected readonly status = signal<CourseStatus | ''>('');

  protected readonly courses = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.data
      .courses()
      .filter(
        (c) =>
          (!this.grade() || c.grade === Number(this.grade())) &&
          (!this.status() || c.status === this.status()) &&
          (!q || c.name.toLowerCase().includes(q)),
      );
  });

  protected readonly filtered = computed(() => !!(this.search() || this.grade() || this.status()));

  protected clearFilters(): void {
    this.search.set('');
    this.grade.set('');
    this.status.set('');
  }

  protected toggleStatus(course: Course): void {
    this.data.setCourseStatus(course.id, course.status === 'published' ? 'draft' : 'published');
  }

  /* ---------- delete ---------- */
  protected readonly deleting = signal<Course | null>(null);
  protected readonly deleteOpen = signal(false);

  protected askDelete(course: Course): void {
    this.deleting.set(course);
    this.deleteOpen.set(true);
  }

  protected confirmDelete(): void {
    const course = this.deleting();
    if (course) this.data.deleteCourse(course.id);
  }
}
