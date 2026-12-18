import assert from "node:assert/strict";
import test from "node:test";
import { Timer } from "../timer/Timer.js";
import { LatexRenderer } from "./LatexRenderer.js";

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

  finish() {
    const entries = Array.from(this.#pending.entries());
    this.#pending.clear();
    for (const [, entry] of entries) {
      entry.action();
    }
  }
}

class FakeClassList {
  #classes;

  constructor() {
    this.#classes = new Set();
  }

  add(name) {
    this.#classes.add(name);
  }

  remove(name) {
    this.#classes.delete(name);
  }

  contains(name) {
    return this.#classes.has(name);
  }
}

class FakeOutput {
  constructor() {
    this.textContent = "";
    this.classList = new FakeClassList();
  }
}

class FakeKatex {
  #invalidCode;

  constructor(invalidCode = "") {
    this.#invalidCode = invalidCode;
  }

  render(code, output) {
    if (code === this.#invalidCode) {
      throw new Error("KaTeX parse error: Unexpected end of input");
    }
    output.textContent = `rendered:${code}`;
  }
}

test("renders LaTeX code automatically one second after the user stops typing", () => {
  const clock = new FakeClock();
  const timer = new Timer(
    1000,
    (action, delay) => clock.schedule(action, delay),
    (id) => clock.cancel(id),
  );
  const output = new FakeOutput();
  const renderer = new LatexRenderer(new FakeKatex(), output, timer);

  renderer.schedule("E = mc^2");
  assert.equal(output.textContent, "");
  assert.equal(renderer.rendered, false);

  clock.finish();
  assert.equal(output.textContent, "rendered:E = mc^2");
  assert.equal(output.classList.contains("text-danger"), false);
  assert.equal(renderer.rendered, true);
});

test("waits for the latest typing before rendering LaTeX code", () => {
  const clock = new FakeClock();
  const timer = new Timer(
    1000,
    (action, delay) => clock.schedule(action, delay),
    (id) => clock.cancel(id),
  );
  const output = new FakeOutput();
  const renderer = new LatexRenderer(new FakeKatex(), output, timer);

  renderer.schedule("x^");
  renderer.schedule("x^2 + y^2 = z^2");

  clock.finish();
  assert.equal(output.textContent, "rendered:x^2 + y^2 = z^2");
});

test("clears the rendered output when the user erases all LaTeX code", () => {
  const clock = new FakeClock();
  const timer = new Timer(
    1000,
    (action, delay) => clock.schedule(action, delay),
    (id) => clock.cancel(id),
  );
  const output = new FakeOutput();
  const renderer = new LatexRenderer(new FakeKatex(), output, timer);

  renderer.render("a + b");
  assert.equal(output.textContent, "rendered:a + b");

  renderer.schedule("   ");
  clock.finish();
  assert.equal(output.textContent, "");
  assert.equal(output.classList.contains("text-danger"), false);
});

test("shows an error message when the user enters invalid LaTeX code", () => {
  const clock = new FakeClock();
  const timer = new Timer(
    1000,
    (action, delay) => clock.schedule(action, delay),
    (id) => clock.cancel(id),
  );
  const output = new FakeOutput();
  const renderer = new LatexRenderer(new FakeKatex("\\frac{1}"), output, timer);

  renderer.schedule("\\frac{1}");
  clock.finish();

  assert.equal(output.textContent, "KaTeX parse error: Unexpected end of input");
  assert.equal(output.classList.contains("text-danger"), true);
});
