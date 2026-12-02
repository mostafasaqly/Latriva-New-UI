import { Chapter, LibraryBook } from '../quiz.models';

/** [question, options, index of the right option, explanation] */
type Authored = readonly [string, readonly string[], number, string];

/** Written questions for the chapters picked in the Stitch screens. Other chapters get a generic one. */
const BANK: Readonly<Record<string, readonly Authored[]>> = {
  'biology-10-2': [
    [
      'During which phase of mitosis do chromosomes line up in the middle of the cell?',
      ['Prophase', 'Metaphase', 'Anaphase', 'Telophase'],
      1,
      'In metaphase the spindle fibres pull the chromosomes into a line across the cell’s equator.',
    ],
    [
      'How many daughter cells does meiosis produce from one parent cell?',
      ['One', 'Two', 'Three', 'Four'],
      3,
      'Meiosis has two divisions, so one cell becomes four genetically different daughter cells.',
    ],
    [
      'What is the main purpose of mitosis in the human body?',
      ['Making gametes', 'Growth and repair', 'Producing energy', 'Digesting food'],
      1,
      'Mitosis makes identical cells, which the body uses to grow and to replace damaged cells.',
    ],
    [
      'Which structure separates the sister chromatids during anaphase?',
      ['Cell wall', 'Spindle fibres', 'Ribosomes', 'Golgi body'],
      1,
      'Spindle fibres attached at the centromere shorten and pull the chromatids to opposite poles.',
    ],
    [
      'A body cell has 46 chromosomes. How many does each cell have after mitosis?',
      ['23', '46', '92', '12'],
      1,
      'Mitosis keeps the chromosome number the same, so each daughter cell still has 46.',
    ],
  ],
  'biology-10-4': [
    [
      'Which gas do plants take in for photosynthesis?',
      ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'],
      2,
      'Carbon dioxide enters through the stomata and is fixed into glucose in the Calvin cycle.',
    ],
    [
      'Where in the cell does photosynthesis take place?',
      ['Mitochondria', 'Chloroplasts', 'Nucleus', 'Vacuole'],
      1,
      'Chloroplasts hold chlorophyll, which captures the light energy photosynthesis needs.',
    ],
    [
      'What is released as a by-product of the light reactions?',
      ['Oxygen', 'Glucose', 'Carbon dioxide', 'Starch'],
      0,
      'Water is split in the light reactions, and its oxygen is released into the air.',
    ],
    [
      'Which pigment gives leaves their green colour?',
      ['Carotene', 'Chlorophyll', 'Melanin', 'Haemoglobin'],
      1,
      'Chlorophyll absorbs red and blue light and reflects green.',
    ],
    [
      'What does the Calvin cycle produce?',
      ['ATP', 'Water', 'Glucose', 'Oxygen'],
      2,
      'The Calvin cycle uses ATP and NADPH to turn carbon dioxide into glucose.',
    ],
  ],
  'physics-10-2': [
    [
      'A 2 kg object accelerates at 3 m/s². What net force acts on it?',
      ['1.5 N', '5 N', '6 N', '9 N'],
      2,
      'F = m × a = 2 kg × 3 m/s² = 6 N.',
    ],
    [
      'Which law states that an object stays at rest unless a net force acts on it?',
      ['Newton’s first law', 'Newton’s second law', 'Newton’s third law', 'Law of gravitation'],
      0,
      'The first law (inertia) says motion only changes when a net force acts.',
    ],
    [
      'What is the unit of force?',
      ['Joule', 'Watt', 'Newton', 'Pascal'],
      2,
      'Force is measured in newtons: 1 N = 1 kg·m/s².',
    ],
    [
      'A swimmer pushes the water backwards. What pushes the swimmer forwards?',
      ['Gravity', 'The water pushing back', 'Air resistance', 'Friction with the pool floor'],
      1,
      'Newton’s third law: the water pushes back on the swimmer with an equal and opposite force.',
    ],
    [
      'If the same force acts on a heavier object, its acceleration is…',
      ['Larger', 'The same', 'Smaller', 'Zero'],
      2,
      'From a = F / m, a larger mass gives a smaller acceleration.',
    ],
  ],
};

/** A placeholder question for chapters without written ones (until the AI generates them). */
function generic(book: LibraryBook, chapter: Chapter, n: number): Authored {
  return [
    `Practice question ${n} on “${chapter.title}”: which statement matches ${book.subject}?`,
    ['Statement A', 'Statement B', 'Statement C', 'Statement D'],
    n % 4,
    `See ${book.title}, chapter ${chapter.number}.`,
  ];
}

/** Questions for one chapter, written ones first. */
export function chapterQuestions(book: LibraryBook, chapter: Chapter, count: number): Authored[] {
  const written = BANK[chapter.id] ?? [];
  return Array.from({ length: count }, (_, i) => written[i] ?? generic(book, chapter, i + 1));
}
