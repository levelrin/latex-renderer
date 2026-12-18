import assert from "node:assert/strict";
import test from "node:test";
import { RenderedImage } from "./RenderedImage.js";

class FakeClassList {
  #classes;

  constructor(initial = []) {
    this.#classes = new Set(initial);
  }

  contains(name) {
    return this.#classes.has(name);
  }
}

class FakeChild {
  constructor(left, right, top, bottom) {
    this.left = left;
    this.right = right;
    this.top = top;
    this.bottom = bottom;
  }

  getBoundingClientRect() {
    return {
      left: this.left,
      right: this.right,
      top: this.top,
      bottom: this.bottom,
      width: this.right - this.left,
      height: this.bottom - this.top,
    };
  }
}

class FakeFormula {
  #children;

  constructor(width, height, children = []) {
    this.width = width;
    this.height = height;
    this.#children = children;
  }

  getBoundingClientRect() {
    return { width: this.width, height: this.height };
  }

  querySelector(selector) {
    if (selector === ".katex-html" && this.#children.length > 0) {
      return { children: this.#children };
    }
    return undefined;
  }
}

class FakeOutput {
  #formula;

  constructor(innerHTML, classes = [], formula = new FakeFormula(120, 40)) {
    this.innerHTML = innerHTML;
    this.classList = new FakeClassList(classes);
    this.#formula = formula;
  }

  querySelector() {
    return this.#formula;
  }
}

class FakeCanvasContext {
  constructor() {
    this.scaleX = 1;
    this.scaleY = 1;
    this.fillStyle = "";
    this.drawn = false;
  }

  scale(x, y) {
    this.scaleX = x;
    this.scaleY = y;
  }

  fillRect() {}

  drawImage() {
    this.drawn = true;
  }
}

class FakeCanvas {
  #context;

  constructor() {
    this.width = 0;
    this.height = 0;
    this.#context = new FakeCanvasContext();
  }

  getContext() {
    return this.#context;
  }

  get context() {
    return this.#context;
  }

  toBlob(onReady, type) {
    onReady({ type, size: 64 });
  }
}

class FakeImage {
  set src(value) {
    this.loadedSource = value;
    this.onload();
  }
}

class FakeSerializer {
  serializeToString() {
    return "<span class=\"katex\">E=mc^2</span>";
  }
}

class FakeNetwork {
  #responses;
  #requests;

  constructor(responses) {
    this.#responses = responses;
    this.#requests = [];
  }

  get requests() {
    return this.#requests;
  }

  async fetch(url) {
    this.#requests.push(url);
    const entry = this.#responses[url];
    if (!entry) {
      return { ok: false };
    }
    return {
      ok: true,
      async text() {
        return entry;
      },
      async arrayBuffer() {
        return new TextEncoder().encode(entry).buffer;
      },
    };
  }
}

test("reports that no image is available when the output is empty", () => {
  const output = new FakeOutput("");
  const image = new RenderedImage(
    output,
    "https://example.com/katex.min.css",
    () => {},
    () => new FakeCanvas(),
    () => new FakeImage(),
    new FakeSerializer(),
  );

  assert.equal(image.available, false);
});

test("reports that no image is available when the output shows an error", () => {
  const output = new FakeOutput("Parse error", ["text-danger"]);
  const image = new RenderedImage(
    output,
    "https://example.com/katex.min.css",
    () => {},
    () => new FakeCanvas(),
    () => new FakeImage(),
    new FakeSerializer(),
  );

  assert.equal(image.available, false);
});

test("creates a PNG image with embedded math fonts from the rendered output", async () => {
  const output = new FakeOutput("<span class=\"katex\">E=mc^2</span>");
  const canvas = new FakeCanvas();
  const loadedImages = [];
  const network = new FakeNetwork({
    "https://example.com/dist/katex.min.css":
      "@font-face{src:url(fonts/KaTeX_Main.woff2) format(\"woff2\"),url(fonts/KaTeX_Main.woff) format(\"woff\"),url(fonts/KaTeX_Main.ttf) format(\"truetype\")}",
    "https://example.com/dist/fonts/KaTeX_Main.woff2": "font-bytes",
  });
  const image = new RenderedImage(
    output,
    "https://example.com/dist/katex.min.css",
    (url) => network.fetch(url),
    () => canvas,
    () => {
      const next = new FakeImage();
      loadedImages.push(next);
      return next;
    },
    new FakeSerializer(),
  );

  assert.equal(image.available, true);

  const result = await image.png();

  assert.equal(result.type, "image/png");
  assert.equal(canvas.context.drawn, true);
  assert.equal(canvas.width, (120 + 4 + 48) * 2);
  assert.equal(canvas.height, (40 + 4 + 48) * 2);
  assert.equal(
    decodeURIComponent(loadedImages[0].loadedSource).includes("data:font/woff2;base64,"),
    true,
  );
  assert.equal(network.requests.length, 2);

  await image.png();
  assert.equal(network.requests.length, 2);
});

test("centers the formula and trims extra width from wide display containers", async () => {
  const formula = new FakeFormula(700, 40, [
    new FakeChild(290, 350, 10, 48),
    new FakeChild(350, 410, 10, 48),
  ]);
  const output = new FakeOutput("<span class=\"katex\">E=mc^2</span>", [], formula);
  const canvas = new FakeCanvas();
  const loadedImages = [];
  const network = new FakeNetwork({
    "https://example.com/dist/katex.min.css": ".katex{display:block}",
  });
  const image = new RenderedImage(
    output,
    "https://example.com/dist/katex.min.css",
    (url) => network.fetch(url),
    () => canvas,
    () => {
      const next = new FakeImage();
      loadedImages.push(next);
      return next;
    },
    new FakeSerializer(),
  );

  await image.png();

  assert.equal(canvas.width, (120 + 4 + 48) * 2);
  assert.equal(canvas.height, (40 + 4 + 48) * 2);
  const decodedSvg = decodeURIComponent(loadedImages[0].loadedSource);
  assert.equal(decodedSvg.includes("justify-content:center"), true);
  assert.equal(decodedSvg.includes("align-items:center"), true);
});

test("preserves line break spacing styles when creating an image from the rendered output", async () => {
  const output = new FakeOutput("<span class=\"katex\">\\frac{1}{2}</span>");
  const canvas = new FakeCanvas();
  const loadedImages = [];
  const network = new FakeNetwork({
    "https://example.com/dist/katex.min.css": ".katex .katex-html>.katex-newline{display:block}",
  });
  const image = new RenderedImage(
    output,
    "https://example.com/dist/katex.min.css",
    (url) => network.fetch(url),
    () => canvas,
    () => {
      const next = new FakeImage();
      loadedImages.push(next);
      return next;
    },
    new FakeSerializer(),
    ".katex .katex-html > .katex-newline { display: block; height: 0.75em; }",
  );

  await image.png();

  const decodedSvg = decodeURIComponent(loadedImages[0].loadedSource);
  assert.equal(
    decodedSvg.includes(".katex .katex-html > .katex-newline { display: block; height: 0.75em; }"),
    true,
  );
});
