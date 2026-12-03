import { LibraryBook } from '@core/data/quiz.models';
import { matchBooks } from './step-books';

const book = (id: string): LibraryBook => ({
  id,
  title: id.replace(/_/g, ' '),
  subject: id,
  chapters: [],
});

describe('matchBooks', () => {
  const library = [book('Basic_Surgery'), book('Dr_Hani_GIT_Surgery'), book('GIT_1')];

  it('lists every book for an empty search', () => {
    expect(matchBooks(library, '  ').length).toBe(3);
  });

  it('needs every word, in any order and case, with or without underscores', () => {
    expect(matchBooks(library, 'surgery').map((b) => b.id)).toEqual([
      'Basic_Surgery',
      'Dr_Hani_GIT_Surgery',
    ]);
    expect(matchBooks(library, 'git HANI').map((b) => b.id)).toEqual(['Dr_Hani_GIT_Surgery']);
    expect(matchBooks(library, 'git_1').map((b) => b.id)).toEqual(['GIT_1']);
    expect(matchBooks(library, 'cardio')).toEqual([]);
  });
});
