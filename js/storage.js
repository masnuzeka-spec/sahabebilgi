const THEME_KEY = "sahabeyi_tani_ig_theme_v2";
const SHARED_KEY = "sahabeyi_tani_ig_shared_v1";

export function getSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore storage errors
  }
}

export function getSharedMap() {
  try {
    const raw = localStorage.getItem(SHARED_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function toggleSharedFlag(episodeId, questionIndex) {
  const key = `${episodeId}::${questionIndex}`;
  const map = getSharedMap();
  if (map[key]) {
    delete map[key];
  } else {
    map[key] = true;
  }
  try {
    localStorage.setItem(SHARED_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
  return Boolean(map[key]);
}

export function isQuestionShared(episodeId, questionIndex, sharedMap) {
  return Boolean(sharedMap[`${episodeId}::${questionIndex}`]);
}
