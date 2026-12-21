import { loadCatalog, loadEpisodeData } from "./data-loader.js";
import { getSavedTheme, saveTheme, getSharedMap, toggleSharedFlag } from "./storage.js";
import { renderSidebar, renderMainContent } from "./render.js";
import { initPreviewModal } from "./preview-modal.js";

const state = {
  episodes: [],
  selectedId: null,
  filter: "all",
  search: "",
  onlyUnshared: false,
  sharedMap: getSharedMap(),
  theme: getSavedTheme()
};

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  const btn = document.getElementById("themeToggleBtn");
  if (btn) {
    btn.textContent = theme === "light" ? "Koyu Tema" : "Açık Tema";
  }
  saveTheme(theme);
}

function closeMobileDrawer() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("drawerBackdrop").classList.remove("open");
}

function openMobileDrawer() {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("drawerBackdrop").classList.add("open");
}

async function selectEpisode(episodeId) {
  state.selectedId = episodeId;
  closeMobileDrawer();
  renderSidebar(state, selectEpisode);

  const meta = state.episodes.find((e) => e.id === episodeId);
  const mainEl = document.getElementById("mainContent");

  if (meta && meta.ready) {
    mainEl.innerHTML = `<div class="pending-box"><h3>Sorular yükleniyor...</h3><p>${meta.sahabiName} test dosyası açılıyor.</p></div>`;
  }

  try {
    const data = await loadEpisodeData(meta);
    renderMainContent(state, meta, data, {
      onToggleShared: (epId, qIdx) => {
        toggleSharedFlag(epId, qIdx);
        state.sharedMap = getSharedMap();
        renderMainContent(state, meta, data, {
          onToggleShared: (id2, idx2) => {
            toggleSharedFlag(id2, idx2);
            state.sharedMap = getSharedMap();
            selectEpisode(epId);
          },
          onToggleOnlyUnshared: () => {
            state.onlyUnshared = !state.onlyUnshared;
            selectEpisode(epId);
          }
        });
      },
      onToggleOnlyUnshared: () => {
        state.onlyUnshared = !state.onlyUnshared;
        selectEpisode(epId);
      }
    });
  } catch (err) {
    mainEl.innerHTML = `<div class="pending-box"><h3>Veri yüklenemedi</h3><p>${err.message}</p></div>`;
  }
}

async function init() {
  applyTheme(state.theme);
  initPreviewModal();

  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    applyTheme(state.theme === "light" ? "dark" : "light");
  });

  document.getElementById("mobileMenuBtn").addEventListener("click", openMobileDrawer);
  document.getElementById("drawerBackdrop").addEventListener("click", closeMobileDrawer);

  document.getElementById("searchInput").addEventListener("input", (e) => {
    state.search = e.target.value;
    renderSidebar(state, selectEpisode);
  });

  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      state.filter = tab.dataset.filter;
      renderSidebar(state, selectEpisode);
    });
  });

  try {
    const catalog = await loadCatalog();
    state.episodes = (catalog.episodes || []).slice().sort((a, b) => Number(a.plateCode) - Number(b.plateCode));
    const firstReady = state.episodes.find((e) => e.ready) || state.episodes[0];
    renderSidebar(state, selectEpisode);
    if (firstReady) {
      await selectEpisode(firstReady.id);
    }
  } catch (err) {
    document.getElementById("mainContent").innerHTML = `
      <div class="pending-box">
        <h3>Katalog okunamadı</h3>
        <p>${err.message}. Yerel bilgisayarda açıyorsanız <code>python3 -m http.server</code> veya Vercel üzerinden açın.</p>
      </div>
    `;
  }
}

init();
