function loadRoutine() {
  return JSON.parse(localStorage.getItem("osteosafe_routine") || "[]");
}

function saveRoutine(routine) {
  localStorage.setItem("osteosafe_routine", JSON.stringify(routine));
}

export function addToRoutine(name, verdict) {
  const routine = loadRoutine();
  routine.push({ name, verdict, id: Date.now() + Math.random() });
  saveRoutine(routine);
  renderRoutine();
}

function removeFromRoutine(id) {
  saveRoutine(loadRoutine().filter(item => item.id !== id));
  renderRoutine();
}

export function renderRoutine() {
  const el = document.getElementById("routineList");
  const items = loadRoutine();

  if (!items.length) {
    el.innerHTML =
      `<div class="empty-state">No exercises yet.<br>Add vetted moves from the Library or Check tab.</div>`;
    return;
  }

  const badge = { safe: "✅", modify: "⚠️", avoid: "❌" };

  el.innerHTML =
    `<div class="day-block"><div class="day-title">This week</div>` +
    items
      .map(
        item => `
        <div class="routine-item">
          <div class="routine-item-name">${badge[item.verdict] || ""} ${item.name}</div>
          <button class="remove-btn" data-id="${item.id}" aria-label="Remove">×</button>
        </div>`
      )
      .join("") +
    `</div>`;

  el.querySelectorAll(".remove-btn").forEach(button => {
    button.addEventListener("click", () =>
      removeFromRoutine(Number(button.dataset.id) || button.dataset.id)
    );
  });
}
