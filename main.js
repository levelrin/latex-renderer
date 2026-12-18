import { Clipboard } from "./clipboard/Clipboard.js";
import { RenderedImage } from "./image/RenderedImage.js";
import { LatexRenderer } from "./latex/LatexRenderer.js";
import { Timer } from "./timer/Timer.js";

function start() {
  const input = document.getElementById("latex-input");
  const output = document.getElementById("latex-output");
  const copyButton = document.getElementById("copy-image-button");
  const stylesheet = document.getElementById("katex-stylesheet");
  const customStyle = document.getElementById("latex-style");

  if (!input || !output || !copyButton || !stylesheet || !customStyle || !window.katex) {
    return;
  }

  const renderTimer = new Timer(
    1000,
    (action, delay) => window.setTimeout(action, delay),
    (handle) => window.clearTimeout(handle),
  );
  const feedbackTimer = new Timer(
    2000,
    (action, delay) => window.setTimeout(action, delay),
    (handle) => window.clearTimeout(handle),
  );
  const renderer = new LatexRenderer(window.katex, output, renderTimer, () => {
    copyButton.disabled = !renderer.rendered;
  });
  const image = new RenderedImage(
    output,
    stylesheet.href,
    (url) => window.fetch(url),
    () => document.createElement("canvas"),
    () => new window.Image(),
    new window.XMLSerializer(),
    customStyle.textContent,
  );
  const clipboard = new Clipboard(
    navigator.clipboard,
    (blobPromise) => new window.ClipboardItem({ "image/png": blobPromise }),
  );

  input.addEventListener("input", () => {
    renderer.schedule(input.value);
  });

  copyButton.addEventListener("click", async () => {
    if (!renderer.rendered || !image.available) {
      return;
    }

    copyButton.textContent = "Copying...";
    try {
      await clipboard.copy(image);
      copyButton.textContent = "Copied!";
    } catch {
      copyButton.textContent = "Copy Failed";
    }

    feedbackTimer.restart(() => {
      copyButton.textContent = "Copy Image";
    });
  });
}

window.addEventListener("DOMContentLoaded", start);
