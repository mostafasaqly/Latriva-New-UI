import { Book, Conversation } from '../chat.models';

export const BOOKS_MOCK: readonly Book[] = [
  { id: 'biology-10', title: 'Biology Grade 10' },
  { id: 'physics-10', title: 'Physics Grade 10' },
  { id: 'chemistry-10', title: 'Chemistry Grade 10' },
  { id: 'math-10', title: 'Math Grade 10' },
];

/** Demo conversations matching the Stitch screen. Dates are relative to "now". */
export function conversationsMock(now = new Date()): Conversation[] {
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600_000).toISOString();
  const empty = (id: string, title: string, bookId: string, hours: number): Conversation => ({
    id,
    title,
    bookId,
    updatedAt: hoursAgo(hours),
    messages: [],
  });

  return [
    {
      id: 'photosynthesis',
      title: 'Photosynthesis explained',
      bookId: 'biology-10',
      updatedAt: hoursAgo(0.2),
      messages: [
        { id: 'm1', kind: 'file', name: 'Biology_Grade10.pdf', size: 2.4 * 1024 * 1024 },
        {
          id: 'm2',
          kind: 'user',
          text: 'Can you explain how photosynthesis works in simple words?',
        },
        {
          id: 'm3',
          kind: 'answer',
          intro:
            'Photosynthesis is how plants turn sunlight into food. According to your book, it happens in two connected stages:',
          steps: [
            {
              title: 'Light reactions',
              text: 'Chlorophyll in the thylakoid membranes captures sunlight, splits water, and makes ATP and NADPH.',
            },
            {
              title: 'Calvin cycle',
              text: 'In the stroma, the plant uses that energy to turn carbon dioxide into glucose.',
            },
          ],
          outro: 'Would you like a quick quiz on this chapter?',
          sources: [
            { bookId: 'biology-10', chapter: 4, section: 'Photosynthesis', page: 82 },
            { bookId: 'biology-10', chapter: 4, section: 'The Calvin cycle', page: 86 },
          ],
        },
        { id: 'm4', kind: 'user', text: 'Quiz me on the light reactions.' },
        {
          id: 'm5',
          kind: 'quiz',
          intro: 'Sure! Here is question 1 of 5, from Chapter 4:',
          question: 'Where do the light reactions take place?',
          options: ['Stroma', 'Thylakoid membranes', 'Cell wall'],
          correctIndex: 1,
          source: { bookId: 'biology-10', chapter: 4, section: 'Light reactions', page: 83 },
        },
      ],
    },
    empty('newton', "Newton's laws practice", 'physics-10', 3),
    empty('bonds', 'Chemical bonds summary', 'chemistry-10', 26),
    empty('cell-division', 'Cell division quiz prep', 'biology-10', 30),
    empty('quadratics', 'Quadratic equations help', 'math-10', 24 * 5),
  ];
}
