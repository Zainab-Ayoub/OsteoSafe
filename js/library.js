import { LIBRARY, CATS } from "../data/exercises.js";

let activeCat = "all";

export function renderFilters() {
  const row = document.getElementById("filterRow");

  row.innerHTML = CATS.map(
    c =>
      `<button class="filter-pill ${c === activeCat ? "active" : ""}" data-cat="${c}">${
        c[0].toUpperCase() + c.slice(1)
      }</button>`
  ).join("");

  row.querySelectorAll(".filter-pill").forEach(p => {
    p.addEventListener("click", () => {
      activeCat = p.dataset.cat;
      renderFilters();
      renderLibrary();
    });
  });
}

export function renderLibrary({ addToRoutine }) {
  const list = document.getElementById("libraryList");
  const items = LIBRARY.filter(e => activeCat === "all" || e.cat === activeCat);

  list.innerHTML = items
    .map(
      e => `
      <div class="ex-card">
        <div>
          <div class="ex-name">${e.name}</div>
          <div class="ex-tags">
            <span class="tag">${e.cat}</span>
            <span class="tag">${e.region}</span>
          </div>
          <div class="ex-why">${e.why}</div>
        </div>
        <button class="ex-add" data-name="${e.name}" aria-label="Add ${e.name} to routine">+</button>
      </div>`
    )
    .join("");

  list.querySelectorAll(".ex-add").forEach(btn => {
    btn.addEventListener("click", () => {
      addToRoutine(btn.dataset.name, "safe");
      btn.classList.add("added");
      btn.textContent = "✓";
    });
  });
}
