import { LatexRenderer } from "./latex/LatexRenderer.js";
import { Timer } from "./timer/Timer.js";

function start() {
  const input = document.getElementById("latex-input");
  const output = document.getElementById("latex-output");

  if (!input || !output || !window.katex) {
    return;
  }

  const timer = new Timer(
    1000,
    (action, delay) => window.setTimeout(action, delay),
    (handle) => window.clearTimeout(handle),
  );
  const renderer = new LatexRenderer(window.katex, output, timer);

  input.addEventListener("input", () => {
    renderer.schedule(input.value);
  });
}

window.addEventListener("DOMContentLoaded", start);
