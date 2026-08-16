export const FLOWER_PALETTE = [
  { name: "Bell", color: "#C1794F" },
  { name: "Star Poppy", color: "#B8863B" },
  { name: "Dawn Rose", color: "#96473E" },
  { name: "Sage Bud", color: "#5E8368" },
  { name: "Marigold", color: "#D6A23C" },
  { name: "Periwinkle", color: "#6E7FA6" },
  { name: "Coral Cup", color: "#D98066" },
  { name: "Snowdrop", color: "#8FA893" }
];

function flowerSVG(cx, cy, scale, colorHex) {
  const petals = [];

  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const px = cx + Math.cos(ang) * 6.5 * scale;
    const py = cy + Math.sin(ang) * 6.5 * scale;

    petals.push(
      `<ellipse cx="${px}" cy="${py}" rx="${5 * scale}" ry="${7 * scale}" fill="${colorHex}" transform="rotate(${
        (ang * 180) / Math.PI + 90
      } ${px} ${py})" opacity="0.92"/>`
    );
  }

  return `<g>
    <line x1="${cx}" y1="${cy + 4 * scale}" x2="${cx}" y2="${cy + 16 * scale}" stroke="#4E6B54" stroke-width="${1.6 * scale}"/>
    ${petals.join("")}
    <circle cx="${cx}" cy="${cy}" r="${3.4 * scale}" fill="#FBF0C8"/>
  </g>`;
}

function monthKey(date) {
  return date.getFullYear() + "-" + (date.getMonth() + 1);
}

function loadGarden() {
  return JSON.parse(localStorage.getItem("osteosafe_garden") || "{}");
}

function saveGarden(garden) {
  localStorage.setItem("osteosafe_garden", JSON.stringify(garden));
}

export function initGarden() {
  let gardenDate = new Date();

  function renderFlowerGallery(unlockedCount) {
    const gallery = document.getElementById("flowerGallery");

    gallery.innerHTML = FLOWER_PALETTE.map((flower, index) => {
      const unlocked = unlockedCount > index;

      return `<div class="flower-slot ${unlocked ? "" : "locked"}" title="${flower.name}">
        <svg viewBox="0 0 24 24" width="34" height="34">
          ${flowerSVG(12, 12, 0.9, flower.color)}
        </svg>
      </div>`;
    }).join("");
  }

  function renderGarden() {
    const key = monthKey(gardenDate);
    const garden = loadGarden();
    const days = garden[key] || [];
    const daysInMonth = new Date(
      gardenDate.getFullYear(),
      gardenDate.getMonth() + 1,
      0
    ).getDate();

    document.getElementById("monthLabel").textContent =
      gardenDate.toLocaleString("default", {
        month: "long",
        year: "numeric"
      });

    document.getElementById("gardenProgress").textContent =
      `${days.length} / ${daysInMonth} days planted this month`;

    let svg = `
      <rect x="14" y="150" width="312" height="46" rx="16" fill="#B4784E"/>
      <rect x="14" y="150" width="312" height="12" rx="6" fill="#C98A5C"/>
      <rect x="26" y="120" width="288" height="42" rx="20" fill="#7C5335"/>
      <rect x="26" y="120" width="288" height="16" rx="8" fill="#5B3F27"/>
      <ellipse cx="170" cy="122" rx="150" ry="16" fill="#5B3F27"/>`;

    for (let i = 0; i < days.length; i++) {
      const seed = days[i];
      const col = i % 10;
      const row = Math.floor(i / 10);
      const x = 44 + col * 26 + (seed % 7);
      const y = 118 - row * 20 - (seed % 5);
      const paletteIndex = seed % FLOWER_PALETTE.length;

      svg += flowerSVG(
        x,
        y,
        1.15,
        FLOWER_PALETTE[paletteIndex].color
      );
    }

    document.getElementById("planterSvg").innerHTML = svg;

    const today = new Date();
    const isCurrentMonth = monthKey(today) === key;
    const todayNum = today.getDate();
    const button = document.getElementById("logTodayBtn");

    if (isCurrentMonth && days.includes(todayNum)) {
      button.textContent = "Today's flower is planted ✓";
      button.classList.add("done");
      button.disabled = true;
    } else if (!isCurrentMonth) {
      button.textContent = "Viewing a past month";
      button.classList.add("done");
      button.disabled = true;
    } else {
      button.textContent = "I exercised today — plant a flower";
      button.classList.remove("done");
      button.disabled = false;
    }

    renderFlowerGallery(days.length);
  }

  document.getElementById("logTodayBtn").addEventListener("click", () => {
    const key = monthKey(gardenDate);
    const garden = loadGarden();
    const today = new Date().getDate();

    garden[key] = garden[key] || [];

    if (!garden[key].includes(today)) {
      garden[key].push(today);
    }

    saveGarden(garden);
    renderGarden();
  });

  document.getElementById("prevMonth").addEventListener("click", () => {
    gardenDate = new Date(
      gardenDate.getFullYear(),
      gardenDate.getMonth() - 1,
      1
    );
    renderGarden();
  });

  document.getElementById("nextMonth").addEventListener("click", () => {
    gardenDate = new Date(
      gardenDate.getFullYear(),
      gardenDate.getMonth() + 1,
      1
    );
    renderGarden();
  });

  renderGarden();
}
