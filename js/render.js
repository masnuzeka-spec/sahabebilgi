import { copyText } from "./clipboard.js";
import { isQuestionShared } from "./storage.js";
import { openPreviewModal } from "./preview-modal.js";

const LETTERS = ["A", "B", "C", "D"];

export function renderSidebar(state, onSelectEpisode) {
  const listEl = document.getElementById("episodeList");
  const q = state.search.trim().toLocaleLowerCase("tr-TR");

  const readyCount = state.episodes.filter((e) => e.ready).length;
  const pendingCount = state.episodes.length - readyCount;

  document.getElementById("tabReady").textContent = `Hazır (${readyCount})`;
  document.getElementById("tabAll").textContent = `Tümü (${state.episodes.length})`;
  document.getElementById("tabPending").textContent = `Sıradaki (${pendingCount})`;

  const filtered = state.episodes.filter((ep) => {
    if (state.filter === "ready" && !ep.ready) return false;
    if (state.filter === "pending" && ep.ready) return false;
    if (!q) return true;
    const hay = `${ep.plateCode} ${ep.city} ${ep.sahabiName} ${ep.title}`.toLocaleLowerCase("tr-TR");
    return hay.includes(q);
  });

  listEl.innerHTML = "";

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.style.padding = "18px 10px";
    empty.style.fontSize = "13px";
    empty.style.color = "var(--text-muted)";
    empty.style.textAlign = "center";
    empty.textContent = "Aramanızla eşleşen sahabî bulunamadı.";
    listEl.appendChild(empty);
    return;
  }

  filtered.forEach((ep) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ep-item" + (ep.id === state.selectedId ? " active" : "");

    const plate = document.createElement("span");
    plate.className = "ep-plate";
    plate.textContent = ep.plateCode;

    const meta = document.createElement("span");
    meta.className = "ep-meta";

    const name = document.createElement("div");
    name.className = "ep-name";
    name.textContent = ep.sahabiName;

    const sub = document.createElement("div");
    sub.className = "ep-sub";
    sub.textContent = `${ep.city} • ${ep.ready ? `${ep.questionCount} soru` : "Sıradaki grup"}`;

    meta.append(name, sub);

    const dot = document.createElement("span");
    dot.className = "status-dot " + (ep.ready ? "ready" : "pending");
    dot.title = ep.ready ? "20 soru hazır" : "Henüz eklenmedi";

    btn.append(plate, meta, dot);
    btn.addEventListener("click", () => onSelectEpisode(ep.id));
    listEl.appendChild(btn);
  });
}

export function renderMainContent(state, episodeMeta, episodeData, handlers) {
  const mainEl = document.getElementById("mainContent");
  mainEl.innerHTML = "";

  if (!episodeMeta) {
    mainEl.innerHTML = `<div class="pending-box"><h3>Bir sahabî seçin</h3><p>Sol menüden bir sahabî seçerek Instagram Test sorularını görüntüleyin.</p></div>`;
    return;
  }

  const hero = document.createElement("section");
  hero.className = "hero-card";

  const sharedCount = episodeData
    ? episodeData.questions.filter((_, i) => isQuestionShared(episodeMeta.id, i, state.sharedMap)).length
    : 0;

  hero.innerHTML = `
    <div class="hero-top">
      <div>
        <span class="hero-kicker">${episodeMeta.plateCode} ${episodeMeta.city} • Bölüm ${episodeMeta.episodeNumber}</span>
        <h2 class="hero-title">${episodeMeta.sahabiName}</h2>
        <p class="hero-desc">${episodeMeta.title || "82 İl 82 Sahabî"}</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${episodeMeta.videoUrl ? `<a class="btn btn-sm" href="${episodeMeta.videoUrl}" target="_blank" rel="noopener noreferrer">YouTube Bölümü ↗</a>` : ""}
        ${episodeData ? `<button type="button" class="btn btn-primary btn-sm" id="copyAllBtn">20 Soruyu Toplu Kopyala</button>` : ""}
      </div>
    </div>
  `;

  if (episodeData) {
    const toolbar = document.createElement("div");
    toolbar.className = "hero-toolbar";

    const pills = document.createElement("div");
    pills.className = "stat-pills";
    pills.innerHTML = `
      <span class="stat-pill">Soru: <strong>${episodeData.questions.length}</strong></span>
      <span class="stat-pill">Paylaşılan: <strong>${sharedCount}/${episodeData.questions.length}</strong></span>
      <span class="stat-pill">Limit: <strong>≤63 / ≤34 kr.</strong></span>
    `;

    const unsharedBtn = document.createElement("button");
    unsharedBtn.type = "button";
    unsharedBtn.className = "btn btn-sm" + (state.onlyUnshared ? " btn-primary" : "");
    unsharedBtn.textContent = state.onlyUnshared ? "Tüm Soruları Göster" : "Sadece Paylaşılmayanlar";
    unsharedBtn.addEventListener("click", handlers.onToggleOnlyUnshared);

    toolbar.append(pills, unsharedBtn);
    hero.appendChild(toolbar);
  }

  mainEl.appendChild(hero);

  if (!episodeMeta.ready || !episodeData) {
    const box = document.createElement("div");
    box.className = "pending-box";
    box.innerHTML = `
      <h3>Bu bölüm sıradaki gruba ayrıldı</h3>
      <p><strong>${episodeMeta.sahabiName}</strong> soruları hazırlandığında yalnızca <code>${episodeMeta.dataFile}</code> dosyasını klasöre eklemeniz yeterli olacak.</p>
      ${episodeMeta.videoUrl ? `<a class="btn btn-gold" href="${episodeMeta.videoUrl}" target="_blank" rel="noopener noreferrer">Kaynak Videoyu Aç ↗</a>` : ""}
    `;
    mainEl.appendChild(box);
    return;
  }

  const copyAllBtn = hero.querySelector("#copyAllBtn");
  if (copyAllBtn) {
    copyAllBtn.addEventListener("click", () => {
      const formatted = episodeData.questions.map((q, idx) => {
        const opts = q.options
          .map((o, j) => `${LETTERS[j]}) ${o}${j === q.correctIndex ? " ✓" : ""}`)
          .join("\n");
        return `Soru ${idx + 1}: ${q.question}\n${opts}`;
      }).join("\n\n");
      copyText(formatted, copyAllBtn, "20 soru");
    });
  }

  const grid = document.createElement("div");
  grid.className = "questions-grid";

  let visibleCount = 0;

  episodeData.questions.forEach((q, idx) => {
    const shared = isQuestionShared(episodeMeta.id, idx, state.sharedMap);
    if (state.onlyUnshared && shared) return;
    visibleCount += 1;

    const card = document.createElement("article");
    card.className = "q-card" + (shared ? " shared" : "");

    const header = document.createElement("div");
    header.className = "q-header";
    header.innerHTML = `
      <span class="q-num">Soru ${idx + 1} / 20</span>
      <span class="char-badge ok">Soru ${q.question.length}/63 kr.</span>
    `;

    const stemBox = document.createElement("div");
    stemBox.className = "q-stem-box";

    const stemText = document.createElement("div");
    stemText.className = "q-stem-text";
    stemText.textContent = q.question;

    const copyStemBtn = document.createElement("button");
    copyStemBtn.type = "button";
    copyStemBtn.className = "copy-chip";
    copyStemBtn.textContent = "Kopyala";
    copyStemBtn.addEventListener("click", () => copyText(q.question, copyStemBtn, `Soru ${idx + 1}`));

    stemBox.append(stemText, copyStemBtn);

    const optsList = document.createElement("div");
    optsList.className = "options-list";

    q.options.forEach((opt, optIdx) => {
      const row = document.createElement("div");
      row.className = "opt-row" + (optIdx === q.correctIndex ? " correct" : "");

      const letter = document.createElement("span");
      letter.className = "opt-letter";
      letter.textContent = LETTERS[optIdx];

      const text = document.createElement("span");
      text.className = "opt-text";
      text.textContent = opt;

      const len = document.createElement("span");
      len.className = "opt-len";
      len.textContent = `${opt.length}/34`;

      const copyOptBtn = document.createElement("button");
      copyOptBtn.type = "button";
      copyOptBtn.className = "copy-chip";
      copyOptBtn.textContent = "Kopyala";
      copyOptBtn.addEventListener("click", () => copyText(opt, copyOptBtn, `${LETTERS[optIdx]} şıkkı`));

      row.append(letter, text, len, copyOptBtn);
      optsList.appendChild(row);
    });

    const footer = document.createElement("div");
    footer.className = "q-footer";

    const previewBtn = document.createElement("button");
    previewBtn.type = "button";
    previewBtn.className = "btn btn-sm btn-gold";
    previewBtn.textContent = "IG Hikâye Önizle";
    previewBtn.addEventListener("click", () => openPreviewModal(episodeMeta, q, idx + 1));

    const shareBtn = document.createElement("button");
    shareBtn.type = "button";
    shareBtn.className = "btn btn-sm" + (shared ? " btn-primary" : "");
    shareBtn.textContent = shared ? "Paylaşıldı ✓" : "Paylaşıldı İşaretle";
    shareBtn.addEventListener("click", () => handlers.onToggleShared(episodeMeta.id, idx));

    footer.append(previewBtn, shareBtn);

    card.append(header, stemBox, optsList, footer);
    grid.appendChild(card);
  });

  if (visibleCount === 0) {
    const doneBox = document.createElement("div");
    doneBox.className = "pending-box";
    doneBox.innerHTML = `<h3>Tüm sorular paylaşıldı!</h3><p>Bu sahabîye ait 20 sorunun tamamını paylaştınız. Tekrar görmek için filtreyi kaldırabilirsiniz.</p>`;
    mainEl.appendChild(doneBox);
  } else {
    mainEl.appendChild(grid);
  }
}
