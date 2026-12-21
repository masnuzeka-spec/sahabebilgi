const LETTERS = ["A", "B", "C", "D"];

export function openPreviewModal(episodeMeta, questionObj, questionNumber) {
  const backdrop = document.getElementById("previewModal");
  const tag = document.getElementById("igStoryTag");
  const qEl = document.getElementById("igStickerQ");
  const optsEl = document.getElementById("igStickerOpts");

  tag.textContent = `${episodeMeta.plateCode} ${episodeMeta.city} • Soru ${questionNumber}/20`;
  qEl.textContent = questionObj.question;

  optsEl.innerHTML = "";
  questionObj.options.forEach((opt, idx) => {
    const row = document.createElement("div");
    row.className = "ig-sticker-opt" + (idx === questionObj.correctIndex ? " is-correct" : "");

    const circle = document.createElement("span");
    circle.className = "ig-sticker-circle";
    circle.textContent = LETTERS[idx];

    const txt = document.createElement("span");
    txt.textContent = opt;

    row.append(circle, txt);
    optsEl.appendChild(row);
  });

  backdrop.classList.add("open");
}

export function initPreviewModal() {
  const backdrop = document.getElementById("previewModal");
  const closeBtn = document.getElementById("closePreviewBtn");

  const close = () => backdrop.classList.remove("open");
  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
}
