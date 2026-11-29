/* Local-only lettering comparison; no persisted choice or pickup-scene integration. */
(() => {
  const candidates = [
    {
      family: "Permanent Marker",
      description:
        "Broad felt-tip strokes. Bold, familiar and slightly hurried — the closest starting point to a thick shop marker.",
      weight: 400,
      size: "11cqw",
      bytes: 5332,
    },
    {
      family: "Rock Salt",
      description:
        "Scratchy, irregular felt-tip lettering. A rougher, more personal hand, with a thinner and wider stroke.",
      weight: 400,
      size: "9cqw",
      bytes: 7076,
    },
    {
      family: "Kalam",
      name: "Kalam Bold",
      description:
        "Rounded everyday handwriting. Softer and more restrained, with a readable, medium-tip feel.",
      weight: 700,
      size: "13cqw",
      shift: "0.3cqw",
      bytes: 3516,
    },
    {
      family: "Caveat Brush",
      description:
        "Quick upright strokes with uneven pressure. Lighter, narrower and more brush-like than a broad marker.",
      weight: 400,
      size: "13.5cqw",
      bytes: 7896,
    },
    {
      family: "Knewave",
      description:
        "Heavy, slanted paint-marker lettering. The loudest option: chunky shapes with a poster-like character.",
      weight: 400,
      size: "10.5cqw",
      bytes: 2096,
    },
    {
      family: "Covered By Your Grace",
      description:
        "Loose, narrow handwritten figures. A fine felt-tip alternative with a casual, less polished rhythm.",
      weight: 400,
      size: "13.5cqw",
      bytes: 2744,
    },
  ];
  const grid = document.querySelector(".font-grid");
  const template = document.querySelector("#font-card");
  const day = document.querySelector("#sample-day");
  const finish = document.querySelector('[name="finish"]');
  const status = document.querySelector("[data-font-status]");
  candidates.forEach((candidate, index) => {
    const card = template.content.firstElementChild.cloneNode(true);
    card.style.setProperty("--ink-font", `"${candidate.family}"`);
    card.style.setProperty("--ink-weight", String(candidate.weight));
    card.style.setProperty("--ink-size", candidate.size);
    if (candidate.shift) card.style.setProperty("--ink-shift", candidate.shift);
    card.querySelector("[data-font-index]").textContent = `0${index + 1} / NUMERALS ONLY`;
    card.querySelector("[data-font-name]").textContent = candidate.name ?? candidate.family;
    card.querySelector("[data-font-description]").textContent = candidate.description;
    card.querySelector("[data-font-source]").href =
      `https://fonts.google.com/specimen/${candidate.family.replaceAll(" ", "+")}`;
    card.querySelector("[data-font-size]").textContent =
      `${(candidate.bytes / 1024).toFixed(1)} KiB · digits only`;
    for (let date = 1; date <= 24; date += 1) {
      const number = document.createElement("span");
      number.className = "ink";
      number.textContent = String(date);
      card.querySelector(".day-grid").append(number);
    }
    grid.append(card);
  });
  function update() {
    grid.toggleAttribute("data-finish", finish.checked);
    grid.querySelectorAll("[data-day]").forEach((number) => {
      number.textContent = day.value;
    });
  }
  day.addEventListener("change", update);
  finish.addEventListener("change", update);
  document.querySelector("form").addEventListener("submit", (event) => event.preventDefault());
  update();
  Promise.allSettled(
    candidates.map((candidate) =>
      document.fonts.load(`${candidate.weight} 36px "${candidate.family}"`, "0123456789"),
    ),
  ).then((results) => {
    const loaded = results.filter(
      (result) => result.status === "fulfilled" && result.value.length > 0,
    ).length;
    status.textContent =
      loaded === candidates.length
        ? "All six local fonts loaded · same stock and ink treatment for every candidate."
        : `${loaded} of six fonts loaded · reload to retry before comparing the lettering.`;
  });
})();
