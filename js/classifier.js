export const VERDICT_META = {
  safe: { label: "✅ Safe", title: "This looks safe." },
  modify: { label: "⚠️ Modify", title: "Safe with changes." },
  avoid: { label: "❌ Avoid", title: "Better to skip this one." }
};

function getActiveMode() {
  return document.querySelector(".input-tab.active").dataset.mode;
}

function renderResult(result) {
  const wrap = document.getElementById("verdictWrap");
  const meta = VERDICT_META[result.verdict] || VERDICT_META.modify;

  wrap.style.display = "block";
  wrap.innerHTML = `
    <div class="verdict-stamp ${result.verdict}">
      <div class="verdict-badge">${meta.label}</div>
      <div class="verdict-title">${meta.title}</div>
      <p class="verdict-reason">${result.reason}</p>
      <details class="why-panel">
        <summary>Explain the why</summary>
        <div class="why-body">
          ${result.guideline}
          ${
            result.term
              ? `<br><br><span class="mono" style="font-size:12px;color:var(--ink-faint);">matched: "${result.term}"</span>`
              : ""
          }
        </div>
      </details>
      <div class="source-footer">
        ${result.source || "General osteoporosis exercise guidance"}.
        This is decision support, not a diagnosis — confirm with your doctor or physical therapist.
        ${result.engine ? `<br><span class="mono">Engine: ${result.engine}</span>` : ""}
      </div>
      <div class="add-to-routine">
        <button class="btn-secondary" id="addClassifiedBtn">
          + Add to this week's routine
        </button>
      </div>
    </div>`;

  document.getElementById("addClassifiedBtn").addEventListener("click", () => {
    addToRoutineCallback("Custom check", result.verdict);
    document.getElementById("addClassifiedBtn").textContent = "Added ✓";
  });

  wrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

let addToRoutineCallback = () => {};

async function classifyText(text) {
  const response = await fetch("/api/classify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || "Could not classify the exercise.");
  }

  return data;
}

async function classifyYouTube(url, transcript) {
  const response = await fetch("/api/classify-youtube", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url, transcript })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || "Could not analyze the YouTube video.");
  }

  return data;
}

async function classifyPDF(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/classify-pdf", {
    method: "POST",
    body: formData
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || "Could not read the PDF.");
  }

  return data;
}

export function initClassifier({ addToRoutine }) {
  addToRoutineCallback = addToRoutine;

  document.querySelectorAll(".input-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".input-tab").forEach(t => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });

      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      ["text", "youtube", "pdf"].forEach(mode => {
        document.getElementById(`mode-${mode}`).style.display =
          mode === tab.dataset.mode ? "block" : "none";
      });
    });
  });

  document.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.getElementById("descInput").value = chip.dataset.sample;
    });
  });

  document.getElementById("pdfFile").addEventListener("change", e => {
    const zone = document.getElementById("uploadZone");
    const txt = document.getElementById("uploadZoneText");

    if (e.target.files[0]) {
      zone.classList.add("has-file");
      txt.textContent = `✓ ${e.target.files[0].name}`;
    }
  });

  document.getElementById("classifyBtn").addEventListener("click", async () => {
    const button = document.getElementById("classifyBtn");
    const wrap = document.getElementById("verdictWrap");
    const mode = getActiveMode();

    button.disabled = true;
    button.dataset.originalText = button.textContent;
    button.textContent = "Checking…";

    try {
      let result;

      if (mode === "text") {
        const text = document.getElementById("descInput").value.trim();

        if (!text) {
          throw new Error("Describe the exercise first.");
        }

        result = await classifyText(text);
      }

      if (mode === "youtube") {
        const url = document.getElementById("ytInput").value.trim();
        const transcript = document.getElementById("ytTranscript").value.trim();

        if (!url) {
          throw new Error("Paste a YouTube URL first.");
        }

        result = await classifyYouTube(url, transcript);
      }

      if (mode === "pdf") {
        const file = document.getElementById("pdfFile").files[0];

        if (!file) {
          const pasted = document.getElementById("pdfTextFallback").value.trim();

          if (!pasted) {
            throw new Error("Upload a PDF or paste the routine text.");
          }

          result = await classifyText(pasted);
        } else {
          result = await classifyPDF(file);
        }
      }

      renderResult(result);
    } catch (error) {
      wrap.style.display = "block";
      wrap.innerHTML = `
        <div class="verdict-stamp modify">
          <div class="verdict-badge">⚠️ Unable to check</div>
          <div class="verdict-title">Let's try again</div>
          <p class="verdict-reason">${error.message}</p>
        </div>`;
    } finally {
      button.disabled = false;
      button.textContent = "Check this move";
    }
  });
}
