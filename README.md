# Elvish, card by card

Day 8 of [Advent of AI Slop](https://advent-of-slop.quesma.com), "Learning languages": flashcards for Tolkien's
Quenya and Sindarin.

Page: https://jakozaur.github.io/advent-of-slop-08-learning-languages/

- 223 cards: words, sentences, grammar rules and lore, from the course introduction and its first 12 lessons.
- Each card is answered with "I don't know" (back in a minute), "First time" (back in 10 minutes; offered only on
  a card you have not seen) or "I knew it" (back in 1, 3, 7, 16, 35, then 90 days).
- Progress is kept in the browser (`localStorage`). Cards that are due come first; new ones arrive 10 at a time.
- Filter by language and by lesson. Keys: Space shows the answer, 1 to 3 rate it.

## Sources

- [Elvish: A Latinum Institute Middle-Earth Language Course](https://latinum.substack.com/p/introduction-to-the-elvish-language):
  the introduction and lessons 1 to 12. All facts, examples, translations and pronunciation hints on the cards
  come from there. The course states its original lesson content is CC0. Some forms are the course's own
  Neo-Elvish reconstructions, and where a lesson contradicts itself the card says so in its note.
- The languages themselves are the work of J.R.R. Tolkien.

## How it was made

- Model: Claude Fable 5.2. Agent: Claude Code.
- The cards were drafted by one sub-agent per lesson and then checked against the lesson text by a second one
  (24 sub-agents, about 1.2M tokens). Repeated words across lessons were then removed.
- The page itself (Vite, TypeScript, no libraries) was written in the main session; its tokens were not measured.

## Commands

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build
```

Details for agents: [AGENTS.md](AGENTS.md).
