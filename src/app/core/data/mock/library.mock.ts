import { Chapter, LibraryBook, QuizDraft } from '../quiz.models';

const book = (id: string, title: string, chapters: [string, boolean?][]): LibraryBook => ({
  id,
  title,
  subject: title.replace(/ Grade \d+$/, ''),
  chapters: chapters.map(([name, weak], i): Chapter => ({
    id: `${id}-${i + 1}`,
    number: i + 1,
    title: name,
    weak,
  })),
});

/** Same books as the chat (ids match BOOKS_MOCK), with their chapters. */
export const LIBRARY_MOCK: readonly LibraryBook[] = [
  book('biology-10', 'Biology Grade 10', [
    ['Cells and Life'],
    ['Cell Division', true],
    ['Genetics Basics'],
    ['Photosynthesis'],
    ['Respiration'],
    ['Ecosystems'],
  ]),
  book('physics-10', 'Physics Grade 10', [
    ['Motion'],
    ["Newton's Laws"],
    ['Work and Energy'],
    ['Waves'],
    ['Light'],
    ['Electricity'],
  ]),
  book('chemistry-10', 'Chemistry Grade 10', [
    ['Atoms and Elements'],
    ['Chemical Bonds'],
    ['The Periodic Table'],
    ['Chemical Reactions'],
    ['Acids and Bases'],
    ['Organic Basics'],
  ]),
  book('math-10', 'Math Grade 10', [
    ['Algebra Review'],
    ['Linear Equations'],
    ['Quadratic Equations', true],
    ['Functions'],
    ['Geometry'],
    ['Trigonometry', true],
  ]),
];

/** Starting choices, as drawn in Stitch. */
export const QUIZ_DRAFT_MOCK: QuizDraft = {
  bookIds: ['biology-10', 'physics-10'],
  chapterIds: ['biology-10-2', 'biology-10-4', 'physics-10-2'],
  difficulty: 'medium',
  questions: 10,
};
