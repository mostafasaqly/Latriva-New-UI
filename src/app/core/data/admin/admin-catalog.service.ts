import { computed, Injectable } from '@angular/core';
import { Book, BookDraft, Course, CourseDraft, CourseStatus } from './admin.models';
import { BOOKS_SEED, COURSES_SEED } from './admin.mock';
import { stored } from './stored';

/**
 * Books and the courses that group them (admin "Books" and "Courses"). A book belongs to one
 * course at most (`courseId`, empty when it has none). TEMPORARY: mock data in localStorage.
 */
@Injectable({ providedIn: 'root' })
export class AdminCatalogService {
  private readonly bookStore = stored<Book[]>('books', () => [...BOOKS_SEED]);
  private readonly courseStore = stored<Course[]>('courses', () => [...COURSES_SEED]);

  readonly books = this.bookStore.value;
  readonly courses = this.courseStore.value;

  /** Books of each course, by course id. */
  readonly booksByCourse = computed(() => {
    const map = new Map<string, Book[]>();
    for (const book of this.books()) {
      if (!book.courseId) continue;
      map.set(book.courseId, [...(map.get(book.courseId) ?? []), book]);
    }
    return map;
  });

  book(id: string): Book | undefined {
    return this.books().find((b) => b.id === id);
  }

  course(id: string): Course | undefined {
    return this.courses().find((c) => c.id === id);
  }

  /** Creates (id null) or updates a book; returns its id. */
  saveBook(id: string | null, draft: BookDraft, now = new Date()): string {
    const book: Book = {
      ...draft,
      id: id ?? `b-${now.getTime()}`,
      title: draft.title.trim(),
      description: draft.description.trim(),
      chapters: draft.chapters.map((c) => c.trim()).filter(Boolean),
    };
    this.bookStore.update((books) =>
      id ? books.map((b) => (b.id === id ? book : b)) : [...books, book],
    );
    return book.id;
  }

  deleteBook(id: string): void {
    this.bookStore.update((books) => books.filter((b) => b.id !== id));
  }

  /** A file that finished processing. */
  markReady(id: string): void {
    this.bookStore.update((books) =>
      books.map((b) => (b.id === id && b.fileStatus === 'processing' ? { ...b, fileStatus: 'ready' } : b)),
    );
  }

  /** Creates (id null) or updates a course, and moves the chosen books into it. */
  saveCourse(id: string | null, draft: CourseDraft, now = new Date()): string {
    const courseId = id ?? `c-${now.getTime()}`;
    const { bookIds, ...fields } = draft;
    const course: Course = {
      students: 0,
      teachers: 0,
      status: 'draft',
      ...(id ? this.course(id) : {}),
      ...fields,
      id: courseId,
      name: fields.name.trim(),
      description: fields.description.trim(),
    };
    this.courseStore.update((courses) =>
      id ? courses.map((c) => (c.id === id ? course : c)) : [...courses, course],
    );
    const chosen = new Set(bookIds);
    this.bookStore.update((books) =>
      books.map((b) => {
        if (chosen.has(b.id)) return { ...b, courseId };
        return b.courseId === courseId ? { ...b, courseId: '' } : b;
      }),
    );
    return courseId;
  }

  setCourseStatus(id: string, status: CourseStatus): void {
    this.courseStore.update((courses) => courses.map((c) => (c.id === id ? { ...c, status } : c)));
  }

  /** Removes the course; its books stay in the library without a course. */
  deleteCourse(id: string): void {
    this.courseStore.update((courses) => courses.filter((c) => c.id !== id));
    this.bookStore.update((books) =>
      books.map((b) => (b.courseId === id ? { ...b, courseId: '' } : b)),
    );
  }
}
