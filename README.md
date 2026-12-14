# BNMachine: machine learning in one night

A study site that teaches an introductory machine learning course from zero. It has ten guided
lessons, interactive demos, a mini game for each lesson, exam-style cases to explain, flashcards and
a quiz.

Built with [Astro](https://astro.build), React and TypeScript. Every page is static HTML, and only
the interactive parts load JavaScript. There is no server, database or login: progress is saved in the
visitor's browser.

## Run it

You need Node.js 22.12 or newer.

```sh
npm install
npm run dev       # work on the site at http://localhost:4321
npm start         # the fast, finished site, the way visitors get it
npm test          # test the maths and the game levels
npm run check     # check types
npm run build     # write the finished site to dist/
npm run preview   # look at the finished site
```

## Change the content

No code is needed for this.

| To change                                | Edit                                         |
| ---------------------------------------- | -------------------------------------------- |
| A lesson's notes, introduction or goals  | `src/content/lessons/*.mdx`                  |
| Exam-style cases and their graphs        | `src/content/cases.yaml`                     |
| Quiz questions, flashcards, calculations | `src/content/questions/*.json`               |
| The formula sheet and must-know lines    | `src/content/formulas.json`, `mustKnow.json` |

The build checks this content against `src/content.config.ts` and stops with a message if a field is
missing.

## Where things are

```
src/
  content/            lessons, cases and questions
  lib/                the algorithms, as plain functions with tests
  hooks/              animation and saved progress
  components/
    demos/            one file per interactive demo
    games/            the mini games and their shared shell
    cases/            "explain this graph" practice
    practice/         quiz and flashcards
    ui/               chart, slider and button building blocks
    Tokkae.tsx        the mascot
  pages/              the routes
```

The demos run the real algorithms. `lib/` contains gradient descent, k-means, decision tree impurity
and a small neural network with backpropagation, written from scratch.

## Host it

`npm run build` creates a plain static site in `dist/`. Any static host works, such as Cloudflare
Pages, Netlify or Vercel: build command `npm run build`, output folder `dist`.

## The mascot

Tokkae is a tokay gecko, which calls at night in many Cambodian homes. Its spots are data points and
its tail is a sigmoid curve.
