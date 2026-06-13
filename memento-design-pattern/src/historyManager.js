export class HistoryManager {
  #undoStack = [];
  #redoStack = [];
  #capacity;

  constructor(capacity = 30) {
    this.#capacity = capacity;
  }

  commit(snapshot) {
    this.#undoStack.push(snapshot);
    this.#redoStack = [];

    if (this.#undoStack.length > this.#capacity) {
      this.#undoStack.shift();
    }
  }

  undo() {
    if (this.#undoStack.length < 2) {
      return null;
    }

    const current = this.#undoStack.pop();
    this.#redoStack.push(current);

    return this.#undoStack[this.#undoStack.length - 1];
  }

  redo() {
    const snapshot = this.#redoStack.pop();

    if (!snapshot) {
      return null;
    }

    this.#undoStack.push(snapshot);
    return snapshot;
  }

  getCounts() {
    return {
      undo: this.#undoStack.length,
      redo: this.#redoStack.length,
    };
  }
}

