import assert from "node:assert/strict";
import { game } from "./game.js";
function round() {
  let g = game();
  for (let i = 0; i < 5000 && g.ending === null; i++) {
    g.tick(0.1);
    if (g.watch || g.near) g.action("defend");
    if (
      g.noise &&
      g.time > g.until - g.length + 0.38 &&
      g.time >= g.lock &&
      !g.hidden
    )
      g.action(g.dry >= 77 && g.food < 95 ? "cough" : "snack");
  }
  return g;
}
let games = Array.from({ length: 500 }, () => round());
console.log(
  games.reduce((a, g) => a + g.time, 0) / games.length,
  new Set(games.map((g) => g.ending)),
);
assert.ok(games.every((g) => g.ending === 0 && g.food === 100 && g.chats > 0));
for (let risk of [65, 66, 95, 96]) {
  let g = game();
  g.food = 95;
  g.risk = risk;
  g.tick(2);
  g.action("snack");
  assert.equal(g.ending, risk === 96 ? 3 : risk >= 66 ? 1 : 0);
}
let g = game();
g.action("run");
assert.equal(g.ending, 2);
g = game();
g.food = 65;
g.action("snack");
for (let i = 0; i < 95; i++) g.tick(0.1);
assert.equal(g.ending, 3);
g = game();
g.food = 5;
g.dry = 99.99;
g.tick(0.1);
assert.equal(g.peak, 97);
assert.equal(g.dry, 0);
g = game();
for (let i = 0; i < 6 && g.ending === null; i++) {
  g.action("snack");
  do {
    g.tick(0.1);
  } while (g.ending === null && (g.noise || g.time < g.lock));
}
assert.equal(g.ending, 3);
for (const [roll, peak] of [
  [0.1, 96],
  [0.3, 83],
  [0.8, 40],
]) {
  const run = game(
    () => {},
    () => roll,
  );
  run.action("run");
  assert.equal(run.peak, peak);
  assert.equal(run.ending, 2);
}
const watched = game(
  () => {},
  () => 0.5,
);
watched.food = 25;
watched.action("snack");
for (let i = 0; i < 55; i++) watched.tick(0.1);
assert.ok(watched.watch);
watched.action("defend");
assert.equal(watched.watch, 0);
assert.equal(watched.risk, 12);
const finalBite = game();
finalBite.food = 95;
finalBite.risk = 41;
finalBite.action("snack");
assert.equal(finalBite.ending, 1);
