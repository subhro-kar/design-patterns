import { HistoryManager } from "./historyManager.js";
import { PhotoEditor } from "./photoEditor.js";
import "./styles.css";

const editor = new PhotoEditor("sample.jpg");
const history = new HistoryManager(20);
history.commit(editor.createSnapshot());

const app = document.querySelector("#app");

app.innerHTML = `
  <section class="shell">
    <header class="topbar">
      <h1>Memento photo editor</h1>
      <div>
        <button type="button" data-action="undo">Undo</button>
        <button type="button" data-action="redo">Redo</button>
      </div>
    </header>

    <section class="workspace">
      <section>
        <div class="photo-frame" data-crop="original">
          <figure class="photo" aria-label="Edited sample photo preview">
            <img src="/sample.jpg" alt="Sample photo being edited" />
            <div class="annotation-layer"></div>
          </figure>
        </div>
      </section>

      <aside class="controls">
        <section>
          <h2>Crop</h2>
          <div class="row" data-control="crop">
            <button type="button" data-value="original">Original</button>
            <button type="button" data-value="square">Square</button>
            <button type="button" data-value="wide">Wide</button>
          </div>
        </section>

        <section>
          <h2>Adjust</h2>
          <label>
            Rotation
            <input type="range" data-control="rotation" min="-15" max="15" value="0" />
          </label>
          <label>
            Brightness
            <input type="range" data-control="brightness" min="-30" max="30" value="0" />
          </label>
          <label>
            Contrast
            <input type="range" data-control="contrast" min="-30" max="30" value="0" />
          </label>
          <label>
            Saturation
            <input type="range" data-control="saturation" min="-40" max="40" value="0" />
          </label>
        </section>

        <section>
          <h2>Filter</h2>
          <select data-control="filter">
            <option value="none">None</option>
            <option value="black-and-white">Black and white</option>
            <option value="sepia">Sepia</option>
          </select>
        </section>

        <section>
          <h2>Annotation</h2>
          <div class="row">
            <input type="text" data-control="annotation" placeholder="Add a label" />
            <button type="button" data-action="add-annotation">Add</button>
          </div>
        </section>
      </aside>

      <aside class="state">
        <h2>Current memento state</h2>
        <pre><code data-state></code></pre>
        <p data-history></p>
      </aside>
    </section>
  </section>
`;

const elements = {
  photoFrame: app.querySelector(".photo-frame"),
  photo: app.querySelector(".photo"),
  annotationLayer: app.querySelector(".annotation-layer"),
  state: app.querySelector("[data-state]"),
  history: app.querySelector("[data-history]"),
  cropButtons: app.querySelectorAll("[data-control='crop'] button"),
  rotation: app.querySelector("[data-control='rotation']"),
  brightness: app.querySelector("[data-control='brightness']"),
  contrast: app.querySelector("[data-control='contrast']"),
  saturation: app.querySelector("[data-control='saturation']"),
  filter: app.querySelector("[data-control='filter']"),
  annotation: app.querySelector("[data-control='annotation']"),
};

function commitChange(update) {
  update();
  history.commit(editor.createSnapshot());
  render();
}

function render() {
  const state = editor.getState();
  const counts = history.getCounts();

  elements.photoFrame.dataset.crop = state.crop;
  elements.photo.style.transform = `rotate(${state.rotation}deg)`;
  elements.photo.style.filter = buildFilter(state);
  elements.annotationLayer.innerHTML = state.annotations
    .map((item) => `<span>${escapeHtml(item.value)}</span>`)
    .join("");

  elements.cropButtons.forEach((button) => {
    button.dataset.active = String(button.dataset.value === state.crop);
  });

  elements.rotation.value = state.rotation;
  elements.brightness.value = state.adjustments.brightness;
  elements.contrast.value = state.adjustments.contrast;
  elements.saturation.value = state.adjustments.saturation;
  elements.filter.value = state.filter;

  elements.state.textContent = JSON.stringify(state, null, 2);
  elements.history.textContent = `Undo stack: ${counts.undo} | Redo stack: ${counts.redo}`;
}

function buildFilter(state) {
  const filters = [
    `brightness(${100 + state.adjustments.brightness}%)`,
    `contrast(${100 + state.adjustments.contrast}%)`,
    `saturate(${100 + state.adjustments.saturation}%)`,
  ];

  if (state.filter === "black-and-white") {
    filters.push("grayscale(1)");
  }

  if (state.filter === "sepia") {
    filters.push("sepia(0.7)");
  }

  return filters.join(" ");
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

app.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof HTMLElement)) {
    return;
  }

  if (target.dataset.action === "undo") {
    const snapshot = history.undo();
    if (snapshot) {
      editor.restore(snapshot);
      render();
    }
    return;
  }

  if (target.dataset.action === "redo") {
    const snapshot = history.redo();
    if (snapshot) {
      editor.restore(snapshot);
      render();
    }
    return;
  }

  if (target.dataset.action === "add-annotation") {
    commitChange(() => {
      editor.addAnnotation(elements.annotation.value);
      elements.annotation.value = "";
    });
    return;
  }

  if (target.closest("[data-control='crop']")) {
    commitChange(() => editor.setCrop(target.dataset.value));
  }
});

app.addEventListener("change", (event) => {
  const target = event.target;

  if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) {
    return;
  }

  if (target.dataset.control === "rotation") {
    commitChange(() => editor.setRotation(Number(target.value)));
  }

  if (["brightness", "contrast", "saturation"].includes(target.dataset.control)) {
    commitChange(() =>
      editor.setAdjustment(target.dataset.control, Number(target.value)),
    );
  }

  if (target.dataset.control === "filter") {
    commitChange(() => editor.setFilter(target.value));
  }
});

render();
