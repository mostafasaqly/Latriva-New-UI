import type { Language } from '@core/i18n/language.service';
import type { Chapter } from '../quiz.models';
import type { ChapterReview } from '../review.models';

/** Starting choices, as drawn in Stitch (Biology, chapters 4 and 5). */
export const REVIEW_REQUEST_MOCK = {
  bookId: 'biology-10',
  chapterIds: ['biology-10-4', 'biology-10-5'],
} as const;

/** Written review content per chapter id. Chapters not listed get a generic outline. */
const BANK: Record<string, Record<Language, ChapterReview>> = {
  'biology-10-4': {
    en: {
      concepts: [
        {
          title: 'Photosynthesis stores energy',
          text: 'Plants convert light energy into chemical energy stored in glucose.',
        },
        {
          title: 'Two connected stages',
          text: 'Light reactions make ATP and NADPH; the Calvin cycle uses them to build glucose.',
        },
      ],
      facts: [
        {
          text: 'Light reactions occur in the thylakoid membranes; the Calvin cycle occurs in the stroma.',
        },
        { text: 'Chlorophyll absorbs mostly red and blue light and reflects green.' },
        { text: 'Photosynthesis: 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂.' },
        { text: 'Stomata let CO₂ in and O₂ out of leaves.' },
      ],
      definitions: [
        { term: 'Chlorophyll', text: 'The green pigment that captures light energy.' },
        { term: 'ATP', text: 'The molecule that carries usable energy in cells.' },
        { term: 'Stomata', text: 'Tiny pores on leaves that control gas exchange.' },
      ],
      recap:
        'Plants capture sunlight with chlorophyll and use the light reactions and the Calvin cycle to build glucose.',
      flow: [
        { label: 'Sunlight, water and CO₂', kind: 'input' },
        { label: 'Light reactions · thylakoids', kind: 'step' },
        { label: 'ATP and NADPH', kind: 'product' },
        { label: 'Calvin cycle · stroma', kind: 'step' },
        { label: 'Glucose and O₂', kind: 'result' },
      ],
    },
    ar: {
      concepts: [
        {
          title: 'البناء الضوئي يخزّن الطاقة',
          text: 'تحوّل النباتات الطاقة الضوئية إلى طاقة كيميائية مخزّنة في الجلوكوز.',
        },
        {
          title: 'مرحلتان مترابطتان',
          text: 'تنتج التفاعلات الضوئية ATP و NADPH، وتستخدمهما دورة كالفن لبناء الجلوكوز.',
        },
      ],
      facts: [
        { text: 'تحدث التفاعلات الضوئية في أغشية الثايلاكويد، وتحدث دورة كالفن في الستروما.' },
        { text: 'يمتص الكلوروفيل الضوء الأحمر والأزرق غالبًا ويعكس الأخضر.' },
        { text: 'البناء الضوئي: 6CO₂ + 6H₂O + ضوء ← C₆H₁₂O₆ + 6O₂.' },
        { text: 'تسمح الثغور بدخول CO₂ وخروج O₂ من الأوراق.' },
      ],
      definitions: [
        { term: 'الكلوروفيل', text: 'الصبغة الخضراء التي تلتقط الطاقة الضوئية.' },
        { term: 'ATP', text: 'الجزيء الذي يحمل الطاقة القابلة للاستخدام في الخلايا.' },
        { term: 'الثغور', text: 'فتحات دقيقة في الأوراق تتحكم في تبادل الغازات.' },
      ],
      recap:
        'تلتقط النباتات ضوء الشمس بالكلوروفيل، وتستخدم التفاعلات الضوئية ودورة كالفن لبناء الجلوكوز.',
      flow: [
        { label: 'ضوء الشمس والماء و CO₂', kind: 'input' },
        { label: 'التفاعلات الضوئية · الثايلاكويد', kind: 'step' },
        { label: 'ATP و NADPH', kind: 'product' },
        { label: 'دورة كالفن · الستروما', kind: 'step' },
        { label: 'الجلوكوز و O₂', kind: 'result' },
      ],
    },
  },
  'biology-10-5': {
    en: {
      concepts: [
        {
          title: 'Respiration releases energy',
          text: 'Cells break down glucose to make ATP, mostly in the mitochondria.',
        },
        {
          title: 'A matching cycle',
          text: 'The products of photosynthesis are the inputs of respiration, and the other way around.',
        },
      ],
      facts: [{ text: 'Aerobic respiration yields far more ATP than anaerobic respiration.' }],
      definitions: [
        { term: 'Mitochondria', text: 'Organelles where aerobic respiration releases energy.' },
      ],
      recap:
        'Cells then break glucose down in respiration to make ATP. Remember where each stage happens — thylakoids, stroma, mitochondria — and how the two processes mirror each other.',
      flow: [
        { label: 'Respiration · mitochondria', kind: 'step' },
        { label: 'ATP energy for the cell', kind: 'result' },
      ],
    },
    ar: {
      concepts: [
        {
          title: 'التنفس يحرّر الطاقة',
          text: 'تكسّر الخلايا الجلوكوز لإنتاج ATP، وغالبًا في الميتوكوندريا.',
        },
        {
          title: 'دورة متكاملة',
          text: 'نواتج البناء الضوئي هي مدخلات التنفس، والعكس صحيح.',
        },
      ],
      facts: [{ text: 'ينتج التنفس الهوائي كمية من ATP أكبر بكثير من التنفس اللاهوائي.' }],
      definitions: [
        { term: 'الميتوكوندريا', text: 'عضيّات يحرّر فيها التنفس الهوائي الطاقة.' },
      ],
      recap:
        'ثم تكسّر الخلايا الجلوكوز في التنفس لإنتاج ATP. تذكّر أين تحدث كل مرحلة — الثايلاكويد والستروما والميتوكوندريا — وكيف تعكس كل عملية الأخرى.',
      flow: [
        { label: 'التنفس · الميتوكوندريا', kind: 'step' },
        { label: 'طاقة ATP للخلية', kind: 'result' },
      ],
    },
  },
};

/** Outline for a chapter without written content (chapter titles stay as in the book). */
function genericReview(chapter: Chapter, language: Language): ChapterReview {
  const ar = language === 'ar';
  // Isolate the (English) title so it does not reorder the Arabic sentence around it.
  const title = String.fromCharCode(0x2068) + chapter.title + String.fromCharCode(0x2069);
  return {
    concepts: [
      {
        title: chapter.title,
        text: ar
          ? `الأفكار الرئيسية في الفصل ${chapter.number} وكيف ترتبط ببعضها.`
          : `The main ideas of chapter ${chapter.number} and how they connect.`,
      },
    ],
    facts: [
      {
        text: ar
          ? `راجع ملخص نهاية الفصل ${chapter.number} والأمثلة المحلولة.`
          : `Go over the end-of-chapter summary and worked examples of chapter ${chapter.number}.`,
      },
    ],
    definitions: [],
    recap: ar
      ? `راجع الفصل ${chapter.number} (${title}) بهدوء وركّز على المصطلحات الأساسية.`
      : `Go over chapter ${chapter.number} (${title}) calmly and focus on its key terms.`,
    flow: [{ label: chapter.title, kind: 'step' }],
  };
}

export function chapterReview(chapter: Chapter, language: Language): ChapterReview {
  return BANK[chapter.id]?.[language] ?? genericReview(chapter, language);
}
