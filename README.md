# The Cartographers' Guild: exercises

The exercises for **The Cartographers' Guild**, a hands-on course in **JavaScript** and **TypeScript** for people who can already program in another language and want to use both with understanding and, just as much, to judge code they did not write.

**Read the book:** <https://pardel.github.io/ts-book/>

The book is where the lessons are. This repository is where you do the work: 122 exercises, a check for each, and a survey board that shows how far you have got.

## Start

You need Node.js 22.18 or newer, and git.

```bash
git clone https://github.com/pardel/ts-book-exercises.git
```

```bash
cd ts-book-exercises
```

```bash
npm install
```

```bash
npm run survey
```

`npm run survey` shows every exercise and whether it is done: the survey board. Then open the book at [Setup](https://pardel.github.io/ts-book/setup) and follow along.

| Command | What it does |
|---|---|
| `npm run survey` | Show every exercise, done or not |
| `npm run next` | Check the first exercise that is not done yet |
| `npm run check 1.2` | Check one exercise |
| `npm run hint` | One more hint for the next exercise (`npm run hint 1.2` for a given one) |
| `npm run solution 1.2` | Print a reference solution |
| `npm run field 1.2` | Run an exercise's program with Node |

## How it is organised

There are 27 chapters in four parts, and four or five exercises for each chapter. The last exercise of every chapter is a submission that looks right and is not: you find its flaw in the book, then fix it here.

| Part | Chapters | Subject |
|---|---|---|
| 1. The rough sketches | 1 to 9 | JavaScript: values, objects, functions, classes, modules, asynchronous code, errors |
| 2. The survey | 10 to 16 | TypeScript foundations: the compiler, types, objects, unions, functions, classes, fixed sets of values |
| 3. The grand atlas | 17 to 22 | Advanced types: generics, mapped and conditional types, branded types, declaration files, data from outside |
| 4. The working atlas | 23 to 27 | TypeScript in practice: strict flags, typed async code, tests, publishing a package, the browser |

The checks do not read your code for the right words. They run your programs with Node and look at what comes out, and they run the TypeScript compiler over your files together with probe code: lines that must compile, and lines that must not. A type that has quietly become `any` fails a check as surely as a wrong number does.

| Path | Contents |
|---|---|
| `exercises/chNN/eNN-name/` | One small folder per exercise: the files you edit |
| `checks/chNN/` | The Vitest checks that decide whether an exercise is done |
| `checks/support/survey.ts` | Helpers the checks share: running programs, type-checking, type probes |
| `solutions/chNN/` | Reference solutions: only the files that change |
| `survey/` | The survey board, and the list of every part, chapter, exercise and hint (`parts.json`, `chapters/`, and `manifest.json`, which `npm run manifest` builds from them) |
| `scripts/verify.mjs` | Checks the course itself: every exercise fails unsolved and passes solved |

## Versions

The course pins its tools: TypeScript 7.0.2, Vitest 5.1.2, Vite 8.4.1 and Zod 4.6.7. The output in the book was produced on Node.js 22.23, and the course is checked on Node.js 22 and 24. Node runs the exercises' `.ts` files directly by erasing the types, which is why every exercise is written in erasable syntax and why the course asks for Node.js 22.18 or newer.

## Checking the course

For people changing the course, not for people taking it:

```bash
npm run verify
```

This copies every exercise, checks that its check fails as shipped, applies the reference solution and checks that it then passes. `npm run verify -- 12 13` does the same for two chapters. Run it on a fresh clone, not on one where you have been doing the exercises.

`npm run typecheck` runs `tsc` over the checks themselves, because Vitest runs them without reading a type. CI runs both on every push.

## Licence

[MIT](LICENSE).
