export class Clipboard {
  #browserClipboard;
  #createItem;

  constructor(browserClipboard, createItem) {
    this.#browserClipboard = browserClipboard;
    this.#createItem = createItem;
  }

  async copy(image) {
    const item = this.#createItem(image.png());
    await this.#browserClipboard.write([item]);
  }
}
