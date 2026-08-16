import { initTranslations } from "./translations.js";
import { initClassifier } from "./classifier.js";
import { renderFilters, renderLibrary } from "./library.js";
import { addToRoutine, renderRoutine } from "./routine.js";
import { initGarden } from "./garden.js";

function initNavigation() {
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-btn").forEach(b =>
        b.classList.remove("active")
      );

      document.querySelectorAll(".view").forEach(view =>
        view.classList.remove("active")
      );

      btn.classList.add("active");
      document
        .getElementById("view-" + btn.dataset.view)
        .classList.add("active");

      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function init() {
  initNavigation();
  initTranslations();

  initClassifier({ addToRoutine });

  renderFilters();
  renderLibrary({ addToRoutine });

  renderRoutine();
  initGarden();
}

init();
