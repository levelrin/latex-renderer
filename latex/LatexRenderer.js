export class LatexRenderer {
  #katex;
  #output;
  #timer;
  #onUpdate;
  #rendered;

  constructor(katex, output, timer, onUpdate = () => {}) {
    this.#katex = katex;
    this.#output = output;
    this.#timer = timer;
    this.#onUpdate = onUpdate;
    this.#rendered = false;
  }

  get rendered() {
    return this.#rendered;
  }

  schedule(code) {
    this.#timer.restart(() => {
      this.render(code);
    });
  }

  render(code) {
    if (code.trim().length === 0) {
      this.#output.textContent = "";
      this.#output.classList.remove("text-danger");
      this.#rendered = false;
      this.#onUpdate();
      return;
    }

    try {
      this.#output.classList.remove("text-danger");
      this.#katex.render(code, this.#output, {
        displayMode: true,
        throwOnError: true,
      });
      this.#rendered = true;
      this.#onUpdate();
    } catch (error) {
      this.#output.textContent = error.message;
      this.#output.classList.add("text-danger");
      this.#rendered = false;
      this.#onUpdate();
    }
  }
}
