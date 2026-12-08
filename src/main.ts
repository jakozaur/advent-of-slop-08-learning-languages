import './style.css';
import { allLessons, cards, type Card } from './deck';
import { delayFor, humanDelay, load, rate, save, type Rating, type Saved } from './memory';

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

const newPerRound = 10;
const langName = { Q: 'Quenya', S: 'Sindarin', both: 'Quenya and Sindarin' } as const;
const kindName = { word: 'word', phrase: 'sentence', grammar: 'grammar', lore: 'lore' } as const;

const saved: Saved = load();
let queue: Card[] = [];
let current: Card | undefined;
let revealed = false;

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  text = '',
): HTMLElementTagNameMap[K] => {
  const made = document.createElement(tag);
  if (className !== '') made.className = className;
  if (text !== '') made.textContent = text;
  return made;
};

const inLang = (card: Card): boolean => saved.lang === 'all' || card.lang === saved.lang || card.lang === 'both';

// Which cards are in play: the chosen language (facts about both always count) and the lessons left switched on.
const active = (): Card[] => cards.filter((card) => inLang(card) && !saved.off.includes(card.lesson));

const dueNow = (now: number): Card[] =>
  active()
    .filter((card) => {
      const memory = saved.memory[card.id];
      return memory !== undefined && memory.due <= now;
    })
    .sort((a, b) => (saved.memory[a.id]?.due ?? 0) - (saved.memory[b.id]?.due ?? 0));

const unseen = (): Card[] => active().filter((card) => saved.memory[card.id] === undefined);

const refill = (fresh: number): void => {
  queue = [...dueNow(Date.now()), ...unseen().slice(0, fresh)];
};

const next = (): void => {
  if (queue.length === 0) refill(0);
  current = queue.shift();
  revealed = false;
  render();
};

const answer = (rating: Rating): void => {
  if (current === undefined || !revealed) return;
  const card = current;
  saved.memory[card.id] = rate(saved.memory[card.id], rating, Date.now());
  save(saved);
  // A card that was not known comes back within this sitting, a few cards later.
  if (rating === 'again') queue.splice(Math.min(3, queue.length), 0, card);
  if (rating === 'first') queue.splice(Math.min(7, queue.length), 0, card);
  current = undefined;
  next();
};

const reveal = (): void => {
  if (current === undefined || revealed) return;
  revealed = true;
  render();
};

const learnMore = (): void => {
  if (current !== undefined || unseen().length === 0) return;
  refill(newPerRound);
  next();
};

// A new round after the choice of cards changed, or on arrival.
const restart = (): void => {
  save(saved);
  current = undefined;
  refill(dueNow(Date.now()).length >= 20 ? 0 : newPerRound);
  next();
};

// The page: built once, then filled by render().
const header = el('header', 'top');
header.append(el('p', 'eyebrow', 'Quenya · Sindarin'), el('h1', '', 'Elvish, card by card'));
const wish = el('p', 'wish');
const wishElvish = el('i', '', 'Nai elyë hiruva Eldarin!');
wishElvish.lang = 'qya';
wish.append(wishElvish, ' May you find Elvish.');
header.append(wish);

const stats = el('dl', 'stats');
const stage = el('section', 'stage');
stage.setAttribute('aria-live', 'polite');
const deck = el('section', 'deck');

const footer = el('footer', 'foot');
const credit = el('p');
const source = el('a', '', 'Elvish: A Latinum Institute Middle-Earth Language Course');
source.href = 'https://latinum.substack.com/p/introduction-to-the-elvish-language';
credit.append(
  'Facts and examples from ',
  source,
  ', introduction and lessons 1 to 12. Some forms are the course’s own reconstructions. Progress is kept in this browser.',
);
const forget = el('button', 'forget', 'Forget my progress');
forget.type = 'button';
forget.addEventListener('click', () => {
  if (!confirm('Forget everything you have learned here and start again?')) return;
  saved.memory = {};
  restart();
});
footer.append(credit, forget);
app.append(header, stats, stage, deck, footer);

const stat = (value: number, label: string): HTMLElement => {
  const box = el('div');
  box.append(el('dd', '', String(value)), el('dt', '', label));
  return box;
};

const renderStats = (): void => {
  const inPlay = active();
  const fresh = inPlay.filter((card) => saved.memory[card.id] === undefined).length;
  const known = inPlay.filter((card) => (saved.memory[card.id]?.step ?? 0) > 0).length;
  stats.replaceChildren(
    stat(dueNow(Date.now()).length, 'to refresh'),
    stat(fresh, 'not seen yet'),
    stat(known, 'remembered'),
  );
};

const tag = (className: string, text: string): HTMLElement => el('span', `tag ${className}`, text);

const rateButton = (rating: Rating, key: string, label: string, card: Card): HTMLButtonElement => {
  const made = el('button', `rate ${rating}`);
  made.type = 'button';
  const wait = humanDelay(delayFor(saved.memory[card.id], rating));
  made.append(el('kbd', '', key), el('strong', '', label), el('small', '', `again in ${wait}`));
  made.addEventListener('click', () => answer(rating));
  return made;
};

const renderCard = (card: Card): void => {
  const isNew = saved.memory[card.id] === undefined;
  const face = el('article', `card lang-${card.lang}`);

  const tags = el('p', 'tags');
  tags.append(tag('lang', langName[card.lang]), tag('kind', kindName[card.kind]));
  if (isNew) tags.append(tag('new', 'first time'));
  const where = tag('where', card.lesson === 0 ? 'Introduction' : `Lesson ${card.lesson}`);
  where.title = allLessons.find((one) => one.lesson === card.lesson)?.topic ?? '';
  tags.append(where);

  const elvish = card.kind === 'word' || card.kind === 'phrase';
  const front = el('p', `front ${card.kind}`, card.front);
  if (elvish) front.lang = card.lang === 'S' ? 'sjn' : 'qya';
  face.append(tags, front);
  if (elvish) face.append(el('p', 'ask', card.kind === 'word' ? 'What does it mean?' : 'How would you translate it?'));

  const actions = el('div', 'actions');
  if (!revealed) {
    face.classList.add('closed');
    face.addEventListener('click', reveal);
    const show = el('button', 'show');
    show.type = 'button';
    show.append(el('kbd', '', 'Space'), el('strong', '', 'Show the answer'));
    show.addEventListener('click', reveal);
    actions.append(show);
  } else {
    const back = el('div', 'back');
    back.append(el('p', 'answer', card.back));
    if (card.say !== undefined) back.append(el('p', 'say', `say: ${card.say}`));
    if (card.note !== undefined) back.append(el('p', 'note', card.note));
    if (card.source !== undefined) back.append(el('p', 'cite', `Lesson ${card.lesson}, ${card.source}`));
    face.append(back);
    actions.append(rateButton('again', '1', 'I don’t know', card));
    // "First time" is only an honest answer the first time.
    if (isNew) actions.append(rateButton('first', '2', 'First time', card));
    actions.append(rateButton('know', isNew ? '3' : '2', 'I knew it', card));
  }

  const left = el('p', 'left', queue.length === 0 ? 'Last card of this round' : `${queue.length} more in this round`);
  stage.replaceChildren(face, actions, left);
};

const renderDone = (): void => {
  const box = el('article', 'card done');
  const actions = el('div', 'actions');
  if (active().length === 0) {
    box.append(el('p', 'front grammar', 'No cards chosen'), el('p', 'ask', 'Switch on a lesson below to start.'));
    stage.replaceChildren(box, actions);
    return;
  }
  const soonest = active()
    .map((card) => saved.memory[card.id]?.due)
    .filter((due): due is number => due !== undefined)
    .sort((a, b) => a - b)[0];
  const praise = el('p', 'front word', 'Mára!');
  praise.lang = 'qya';
  box.append(praise, el('p', 'ask', '“Good!” in Quenya. Nothing to refresh right now.'));
  if (soonest !== undefined) {
    const wait = humanDelay(Math.max(soonest - Date.now(), 0));
    box.append(el('p', 'note', `The next card comes back in ${wait}.`));
  }
  const fresh = unseen().length;
  if (fresh > 0) {
    const more = el('button', 'show');
    more.type = 'button';
    const count = Math.min(fresh, newPerRound);
    more.append(el('kbd', '', 'Space'), el('strong', '', `Learn ${count} new ${count === 1 ? 'card' : 'cards'}`));
    more.addEventListener('click', learnMore);
    actions.append(more);
  }
  stage.replaceChildren(box, actions);
};

const renderDeck = (): void => {
  const langs = el('div', 'langs');
  langs.setAttribute('role', 'group');
  langs.setAttribute('aria-label', 'Language');
  for (const [value, label] of [
    ['all', 'Both'],
    ['Q', 'Quenya'],
    ['S', 'Sindarin'],
  ] as const) {
    const choice = el('button', '', label);
    choice.type = 'button';
    choice.setAttribute('aria-pressed', String(saved.lang === value));
    choice.addEventListener('click', () => {
      saved.lang = value;
      restart();
    });
    langs.append(choice);
  }

  const list = el('ul', 'lessons');
  for (const lesson of allLessons) {
    const mine = cards.filter((card) => card.lesson === lesson.lesson && inLang(card));
    const seen = mine.filter((card) => saved.memory[card.id] !== undefined).length;
    const known = mine.filter((card) => (saved.memory[card.id]?.step ?? 0) > 0).length;
    const row = el('li');
    const label = el('label');
    const box = el('input');
    box.type = 'checkbox';
    box.checked = !saved.off.includes(lesson.lesson);
    box.addEventListener('change', () => {
      saved.off = box.checked ? saved.off.filter((n) => n !== lesson.lesson) : [...saved.off, lesson.lesson];
      restart();
    });
    const name = el('span', 'name');
    name.append(el('b', '', lesson.lesson === 0 ? 'Intro' : String(lesson.lesson)), lesson.topic);
    const bar = el('span', 'bar');
    bar.title = `${known} remembered, ${seen} seen, ${mine.length} cards`;
    const seenPart = el('i', 'seen');
    seenPart.style.width = `${mine.length === 0 ? 0 : (seen / mine.length) * 100}%`;
    const knownPart = el('i', 'known');
    knownPart.style.width = `${mine.length === 0 ? 0 : (known / mine.length) * 100}%`;
    bar.append(seenPart, knownPart);
    label.append(box, name, el('span', 'count', `${known}/${mine.length}`), bar);
    row.append(label);
    list.append(row);
  }
  deck.replaceChildren(el('h2', '', 'What to learn'), langs, list);
};

function render(): void {
  renderStats();
  if (current === undefined) renderDone();
  else renderCard(current);
  renderDeck();
}

document.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const space = event.key === ' ' || event.key === 'Enter';
  const target = event.target as HTMLElement;
  // A focused button or checkbox keeps its own Space and Enter.
  if (space && (target.tagName === 'BUTTON' || target.tagName === 'INPUT' || target.tagName === 'A')) return;
  if (space) {
    event.preventDefault();
    if (current === undefined) learnMore();
    else reveal();
    return;
  }
  if (current === undefined || !revealed) return;
  const isNew = saved.memory[current.id] === undefined;
  const byKey: Record<string, Rating | undefined> = isNew
    ? { '1': 'again', '2': 'first', '3': 'know' }
    : { '1': 'again', '2': 'know' };
  const rating = byKey[event.key];
  if (rating !== undefined) answer(rating);
});

// Cards come due while the page is open: pick them up when nothing is on the table.
setInterval(() => {
  if (current === undefined && dueNow(Date.now()).length > 0) next();
  else if (current === undefined) render();
  else renderStats();
}, 20_000);

restart();
