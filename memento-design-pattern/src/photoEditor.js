//Memento Design Pattern
export class PhotoEditor {
  #imageId;
  #crop = "original";
  #rotation = 0;
  #adjustments = {
    brightness: 0,
    contrast: 0,
    saturation: 0,
  };
  #filter = "none";
  #annotations = [];

  // Constructor - initializes the PhotoEditor with an image ID and default editing states.
  constructor(imageId) {
    this.#imageId = imageId;
  }
  // Sets the crop area of the image.
  setCrop(crop) {
    this.#crop = crop;
  }

  // Sets the rotation angle of the image.
  setRotation(rotation) {
    this.#rotation = rotation;
  }

  // Sets the adjustment value for a specific property (brightness, contrast, saturation).
  setAdjustment(name, value) {
    this.#adjustments = {
      ...this.#adjustments,
      [name]: value,
    };
  }

  setFilter(filter) {
    this.#filter = filter;
  }

  addAnnotation(value) {
    if (value.trim() === "") {
      return;
    }

    this.#annotations = [
      ...this.#annotations,
      {
        type: "text",
        value: value.trim(),
        x: 120,
        y: 80,
      },
    ];
  }

  // Creates a snapshot of the current state of the PhotoEditor.
  createSnapshot() {
    return new PhotoEditSnapshot({
      imageId: this.#imageId,
      crop: this.#crop,
      rotation: this.#rotation,
      adjustments: this.#adjustments,
      filter: this.#filter,
      annotations: this.#annotations,
    });
  }

  // Restores the state of the PhotoEditor from a given snapshot.
  restore(snapshot) {
    const state = snapshot.getState();

    this.#imageId = state.imageId;
    this.#crop = state.crop;
    this.#rotation = state.rotation;
    this.#adjustments = state.adjustments;
    this.#filter = state.filter;
    this.#annotations = state.annotations;
  }

  // Returns the current state of the PhotoEditor.
  getState() {
    return {
      imageId: this.#imageId,
      crop: this.#crop,
      rotation: this.#rotation,
      adjustments: this.#adjustments,
      filter: this.#filter,
      annotations: this.#annotations,
    };
  }
}

// Represents a snapshot of the PhotoEditor's state at a specific point in time.
export class PhotoEditSnapshot {
  #state;
  #createdAt;

  constructor(state) {
    this.#state = deepFreeze(structuredClone(state));
    this.#createdAt = new Date();
  }

  getState() {
    return structuredClone(this.#state);
  }

  getLabel() {
    return this.#createdAt.toISOString();
  }
}

// Recursively freezes an object and its nested properties to make it immutable.
function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (seen.has(value)) {
    return value;
  }

  seen.add(value);
  Object.freeze(value);

  for (const child of Object.values(value)) {
    deepFreeze(child, seen);
  }

  return value;
}

