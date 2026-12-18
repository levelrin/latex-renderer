import assert from "node:assert/strict";
import test from "node:test";
import { Clipboard } from "./Clipboard.js";

class FakeBrowserClipboard {
  constructor() {
    this.writtenItems = [];
  }

  async write(items) {
    this.writtenItems = items;
  }
}

class FakeImage {
  async png() {
    return { type: "image/png" };
  }
}

test("copies the rendered image to the clipboard", async () => {
  const browserClipboard = new FakeBrowserClipboard();
  const clipboard = new Clipboard(browserClipboard, (data) => ({
    format: "image/png",
    data,
  }));

  await clipboard.copy(new FakeImage());

  assert.equal(browserClipboard.writtenItems.length, 1);
  assert.equal(browserClipboard.writtenItems[0].format, "image/png");
  const copiedImage = await browserClipboard.writtenItems[0].data;
  assert.equal(copiedImage.type, "image/png");
});
