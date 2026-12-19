const DATA_URL = "data/istilah.json";
let allTerms = [];
let activeLetter = "";
const searchInput = document.getElementById("searchInput");
const categorySelect = document.getElementById("categorySelect");
const termGrid = document.getElementById("termGrid");
const countBadge = document.getElementById("countBadge");
const resultDescription = document.getElementById("resultDescription");
const emptyState = document.getElementById("emptyState");
const alphabetButtons = document.getElementById("alphabetButtons");
const dialog = document.getElementById("definitionDialog");

async function loadTerms() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error("Data istilah tidak dapat dimuatkan.");
    allTerms = await response.json();
    buildAlphabet();
    renderTerms();
  } catch (error) {
    resultDescription.textContent = "Ralat memuatkan data. Pastikan fail data/istilah.json tersedia.";
    console.error(error);
  }
}
function buildAlphabet() {
  alphabetButtons.innerHTML = "";
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(letter => {
    const button = document.createElement("button");
    button.className = "letter";
    button.textContent = letter;
    button.type = "button";
    button.setAttribute("aria-label", `Papar istilah huruf ${letter}`);
    button.addEventListener("click", () => {
      activeLetter = activeLetter === letter ? "" : letter;
      [...alphabetButtons.children].forEach(b => b.classList.toggle("active", b.textContent === activeLetter));
      renderTerms();
    });
    alphabetButtons.appendChild(button);
  });
}
function getFilteredTerms() {
  const query = searchInput.value.trim().toLocaleLowerCase("ms");
  const category = categorySelect.value;
  return allTerms.filter(term => {
    const searchable = `${term.ms} ${term.en} ${term.definition} ${term.crossrefs.join(" ")}`.toLocaleLowerCase("ms");
    const matchesQuery = !query || searchable.includes(query);
    const matchesCategory = !category || term.category === category;
    const matchesLetter = !activeLetter || term.ms.toLocaleUpperCase("ms").startsWith(activeLetter);
    return matchesQuery && matchesCategory && matchesLetter;
  }).sort((a,b) => a.ms.localeCompare(b.ms, "ms"));
}
function renderTerms() {
  const terms = getFilteredTerms();
  termGrid.innerHTML = "";
  countBadge.textContent = `${terms.length} istilah`;
  resultDescription.textContent = `Memaparkan ${terms.length} daripada ${allTerms.length} istilah yang tersedia.`;
  emptyState.hidden = terms.length !== 0;
  terms.forEach(term => {
    const card = document.createElement("article");
    card.className = "term-card";
    const title = document.createElement("h3");
    title.textContent = term.ms;
    const english = document.createElement("div");
    english.className = "english";
    english.textContent = term.en;
    const preview = document.createElement("p");
    preview.className = "preview";
    preview.textContent = term.definition.length > 125 ? term.definition.slice(0,122) + "..." : term.definition;
    const bottom = document.createElement("div");
    bottom.className = "card-bottom";
    const tag = document.createElement("span");
    tag.className = "category-tag";
    tag.textContent = term.category;
    const read = document.createElement("button");
    read.className = "read-link";
    read.type = "button";
    read.textContent = "Baca definisi →";
    read.addEventListener("click", () => showDefinition(term));
    bottom.append(tag, read);
    card.append(title, english, preview, bottom);
    termGrid.appendChild(card);
  });
}
function showDefinition(term) {
  document.getElementById("dialogCategory").textContent = term.category || "";
  document.getElementById("dialogMalay").textContent = term.ms || "";
  document.getElementById("dialogEnglish").textContent = term.en || "";
  document.getElementById("dialogDefinition").textContent = term.definition || "";

  // Maklumat contoh dan nota adalah pilihan
  const exampleElement = document.getElementById("dialogExample");
  const exampleWrap = document.getElementById("exampleWrap");

  if (exampleElement && exampleWrap) {
    exampleElement.textContent = term.example || "";
    exampleWrap.hidden = !term.example;
  }

  const noteElement = document.getElementById("dialogNote");
  const noteWrap = document.getElementById("noteWrap");

  if (noteElement && noteWrap) {
    noteElement.textContent = term.note || "";
    noteWrap.hidden = !term.note;
  }

  // Paparan rujukan silang
  const wrap = document.getElementById("crossrefWrap");
  const list = document.getElementById("crossrefList");

  list.innerHTML = "";

  const crossrefs = term.crossrefs || [];
  wrap.hidden = crossrefs.length === 0;

  crossrefs.forEach(name => {
    const chip = document.createElement("button");
    chip.className = "crossref-chip";
    chip.type = "button";
    chip.textContent = name;

    chip.addEventListener("click", () => {
      const match = allTerms.find(item =>
        item.ms.toLocaleLowerCase("ms") === name.toLocaleLowerCase("ms") ||
        item.en.toLocaleLowerCase("ms") === name.toLocaleLowerCase("ms")
      );

      if (match) {
        showDefinition(match);
      } else {
        searchInput.value = name;
        activeLetter = "";

        [...alphabetButtons.children].forEach(b =>
          b.classList.remove("active")
        );

        dialog.close();
        renderTerms();
      }
    });

    list.appendChild(chip);
  });

  // Buka tetingkap definisi
  dialog.showModal();
}
document.getElementById("searchBtn").addEventListener("click", renderTerms);
searchInput.addEventListener("input", renderTerms);
categorySelect.addEventListener("change", renderTerms);
document.getElementById("resetBtn").addEventListener("click", () => {
  searchInput.value = "";
  categorySelect.value = "";
  activeLetter = "";
  [...alphabetButtons.children].forEach(b => b.classList.remove("active"));
  renderTerms();
});
document.getElementById("closeDialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
loadTerms();
