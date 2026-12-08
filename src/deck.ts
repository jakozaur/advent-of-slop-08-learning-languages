import { lessons } from './lessons';

export type Lang = 'Q' | 'S' | 'both';
export type Kind = 'word' | 'phrase' | 'grammar' | 'lore';

export interface CardData {
  lang: Lang;
  kind: Kind;
  front: string;
  back: string;
  /** The course's own pronunciation hint. */
  say?: string;
  note?: string;
  /** Where in the lesson the fact comes from, such as "1.4b" or "Part D". */
  source?: string;
}

export interface Lesson {
  lesson: number;
  topic: string;
  cards: CardData[];
}

export interface Card extends CardData {
  id: string;
  lesson: number;
}

// Lesson 0: the course introduction, which has background facts rather than vocabulary.
const intro: Lesson = {
  lesson: 0,
  topic: 'The two Elvish languages',
  cards: [
    {
      lang: 'both',
      kind: 'lore',
      front: 'Which are the two main Elvish languages?',
      back: 'Quenya (High-elven) and Sindarin (Grey-elven).',
    },
    { lang: 'Q', kind: 'lore', front: 'How do you pronounce "Quenya"?', back: 'KWEN-ya' },
    { lang: 'S', kind: 'lore', front: 'How do you pronounce "Sindarin"?', back: 'SIN-da-rin' },
    {
      lang: 'Q',
      kind: 'lore',
      front: 'Which real languages inspired Quenya?',
      back: 'Mainly Finnish, with elements of Latin and Greek.',
    },
    {
      lang: 'S',
      kind: 'lore',
      front: 'Which real language inspired Sindarin?',
      back: 'Mainly Welsh, including its consonant mutations.',
    },
    {
      lang: 'Q',
      kind: 'lore',
      front: 'What role does Quenya play among the Elves?',
      back: 'A learned, ceremonial language (the "Ancient Speech"), like Latin in medieval Europe.',
    },
    {
      lang: 'S',
      kind: 'lore',
      front: 'What role does Sindarin play in Middle-earth?',
      back: 'The everyday speech of the Elves. Most Elvish names and phrases in The Lord of the Rings are Sindarin.',
    },
    {
      lang: 'both',
      kind: 'lore',
      front: 'From which language do all Elvish languages descend?',
      back: 'Primitive Elvish, also called Quenderin.',
    },
    {
      lang: 'Q',
      kind: 'lore',
      front: 'Where did Quenya develop?',
      back: 'In Valinor, among the Elves who made the journey there.',
    },
    {
      lang: 'S',
      kind: 'lore',
      front: 'Who are the Sindar?',
      back: 'The Grey-elves, who stayed in Middle-earth and developed Sindarin.',
    },
    {
      lang: 'Q',
      kind: 'lore',
      front: 'What happened to Quenya when its speakers returned to Middle-earth?',
      back: 'It was banned as a spoken language in many areas and survived as a language of lore.',
    },
    {
      lang: 'both',
      kind: 'lore',
      front: 'Who invented the Elvish languages?',
      back: 'J.R.R. Tolkien (1892 to 1973), an Oxford philologist of Old English, Old Norse and Welsh.',
    },
    {
      lang: 'Q',
      kind: 'phrase',
      front: 'Nai elyë hiruva Eldarin!',
      back: 'May you find Elvish!',
      note: 'The closing wish of the course introduction.',
    },
  ],
};

export const allLessons: Lesson[] = [intro, ...lessons];

export const cards: Card[] = allLessons.flatMap((lesson) =>
  lesson.cards.map((card) => ({ ...card, lesson: lesson.lesson, id: `${lesson.lesson}|${card.lang}|${card.front}` })),
);

const ids = new Set<string>();
for (const card of cards) {
  if (ids.has(card.id)) throw new Error(`Duplicate flashcard: ${card.id}`);
  ids.add(card.id);
}
