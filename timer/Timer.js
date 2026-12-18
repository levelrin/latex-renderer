export class Timer {
  #delayMilliseconds;
  #scheduleTimeout;
  #cancelTimeout;
  #active;
  #handle;

  constructor(delayMilliseconds, scheduleTimeout, cancelTimeout) {
    this.#delayMilliseconds = delayMilliseconds;
    this.#scheduleTimeout = scheduleTimeout;
    this.#cancelTimeout = cancelTimeout;
    this.#active = false;
    this.#handle = 0;
  }

  get running() {
    return this.#active;
  }

  restart(action) {
    this.cancel();
    this.#active = true;
    this.#handle = this.#scheduleTimeout(() => {
      this.#active = false;
      action();
    }, this.#delayMilliseconds);
  }

  cancel() {
    if (!this.#active) {
      return;
    }
    this.#cancelTimeout(this.#handle);
    this.#active = false;
  }
}
