// Undo and redo over immutable values. Edits that share a gesture (one drag)
// become a single step.

const LIMIT = 200;

export class History<T> {
  #past: T[] = [];
  #future: T[] = [];
  #gesture: symbol | null = null;

  /** Remember `before`, the value an edit is about to replace. */
  record(before: T, gesture: symbol | null = null): void {
    this.#future = [];
    if (gesture && gesture === this.#gesture) return;
    this.#gesture = gesture;
    this.#past.push(before);
    if (this.#past.length > LIMIT) this.#past.shift();
  }

  undo(current: T): T | undefined {
    return this.#step(this.#past, this.#future, current);
  }

  redo(current: T): T | undefined {
    return this.#step(this.#future, this.#past, current);
  }

  #step(from: T[], to: T[], current: T): T | undefined {
    this.#gesture = null;
    if (!from.length) return undefined;
    to.push(current);
    return from.pop();
  }
}
