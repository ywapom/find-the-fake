# Find the Fake Gold Bar

[![Tests](https://github.com/ywapom/find-the-fake/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/ywapom/find-the-fake/actions/workflows/test.yml)

A small browser game. One of nine gold bars is lighter than the others, and you have a balance scale to find it. It's plain HTML, CSS and JavaScript, with Cypress tests.

## Play

```bash
git clone https://github.com/ywapom/find-the-fake.git
cd find-the-fake
```

Then open `index.html` in a browser. There is nothing to install.

1. Add bars to the left and right scales, then press **Weigh**.
2. Mark the bars you know are real. Marking the fake one loses the game.
3. When one bar is left, the game shows how many weighings you took.

Two weighings are always enough: weigh three bars against three, then do the same with one bar against one from the lightest group.

## Run the tests

You need [Node.js](https://nodejs.org).

```bash
npm install
npm test
```

The tests play the two-weighing strategy against every possible fake bar, then check losing, moving and removing bars, and resetting. GitHub Actions runs them on every push.
