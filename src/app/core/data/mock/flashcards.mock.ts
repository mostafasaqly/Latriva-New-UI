import { Flashcard } from '../flashcards.models';

const card = (id: string, chapterId: string, front: string, back: string): Flashcard => ({
  id,
  front,
  back,
  bookId: chapterId.replace(/-\d+$/, ''),
  chapterId,
});

/**
 * Cards due today (12, as in Stitch). Card 4 is the one drawn in Stitch
 * (Biology · Ch. 5, "In the mitochondria").
 */
export const DUE_CARDS_MOCK: readonly Flashcard[] = [
  card('fc-1', 'biology-10-4', 'Which pigment captures light for photosynthesis?', 'Chlorophyll'),
  card('fc-2', 'biology-10-4', 'Where does the Calvin cycle take place?', 'In the stroma'),
  card('fc-3', 'biology-10-2', 'In which phase do chromosomes line up in the middle?', 'Metaphase'),
  card(
    'fc-4',
    'biology-10-5',
    'Where does most of cellular respiration happen?',
    'In the mitochondria',
  ),
  card('fc-5', 'chemistry-10-3', 'What bond forms when atoms share electrons?', 'A covalent bond'),
  card('fc-6', 'physics-10-2', 'What does Newton’s second law say?', 'F = m × a'),
  card('fc-7', 'math-10-3', 'What is the discriminant of ax² + bx + c?', 'b² − 4ac'),
  card('fc-8', 'biology-10-5', 'Which gas does aerobic respiration need?', 'Oxygen (O₂)'),
  card('fc-9', 'chemistry-10-5', 'What is the pH of a neutral solution?', '7'),
  card('fc-10', 'physics-10-3', 'What is the unit of work and energy?', 'The joule (J)'),
  card(
    'fc-11',
    'biology-10-2',
    'How many daughter cells does mitosis make?',
    'Two identical cells',
  ),
  card('fc-12', 'math-10-4', 'What is f(2) when f(x) = 3x + 1?', '7'),
];
