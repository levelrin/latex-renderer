import assert from "node:assert/strict";
import test from "node:test";
import { Timer } from "./Timer.js";

class FakeClock {
  #nextId;
  #pending;

  constructor() {
    this.#nextId = 1;
    this.#pending = new Map();
  }

  schedule(action, delay) {
    const id = this.#nextId;
    this.#nextId += 1;
    this.#pending.set(id, { action, delay });
    return id;
  }

  cancel(id) {
    this.#pending.delete(id);
  }

  get scheduledCount() {
    return this.#pending.size;
  }

  get latestDelay() {
    const entries = Array.from(this.#pending.values());
    return entries[entries.length - 1].delay;
  }

  finish() {
    const entries = Array.from(this.#pending.entries());
    this.#pending.clear();
    for (const [, entry] of entries) {
      entry.action();
    }
  }
}

test("waits one second before running the scheduled action", () => {
  const clock = new FakeClock();
  const timer = new Timer(
    1000,
    (action, delay) => clock.schedule(action, delay),
    (id) => clock.cancel(id),
  );
  let ran = false;

  timer.restart(() => {
    ran = true;
  });

  assert.equal(timer.running, true);
  assert.equal(clock.latestDelay, 1000);
  assert.equal(ran, false);

  clock.finish();

  assert.equal(timer.running, false);
  assert.equal(ran, true);
});

test("replaces the previous wait when restarted before time runs out", () => {
  const clock = new FakeClock();
  const timer = new Timer(
    1000,
    (action, delay) => clock.schedule(action, delay),
    (id) => clock.cancel(id),
  );
  let result = "";

  timer.restart(() => {
    result = "first";
  });
  timer.restart(() => {
    result = "second";
  });

  assert.equal(clock.scheduledCount, 1);

  clock.finish();

  assert.equal(result, "second");
});

test("stops waiting when canceled", () => {
  const clock = new FakeClock();
  const timer = new Timer(
    1000,
    (action, delay) => clock.schedule(action, delay),
    (id) => clock.cancel(id),
  );
  let ran = false;

  timer.restart(() => {
    ran = true;
  });
  timer.cancel();

  assert.equal(timer.running, false);
  assert.equal(clock.scheduledCount, 0);

  clock.finish();

  assert.equal(ran, false);
});
