export class LatexRenderer {
  #katex;
  #output;
  #timer;

  constructor(katex, output, timer) {
    this.#katex = katex;
    this.#output = output;
    this.#timer = timer;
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
      return;
    }

    try {
      this.#output.classList.remove("text-danger");
      this.#katex.render(code, this.#output, {
        displayMode: true,
        throwOnError: true,
      });
    } catch (error) {
      this.#output.textContent = error.message;
      this.#output.classList.add("text-danger");
    }
  }
}
