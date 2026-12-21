const episodeCache = new Map();

export async function loadCatalog() {
  const res = await fetch("./data/index.json");
  if (!res.ok) {
    throw new Error(`Katalog yüklenemedi (${res.status})`);
  }
  return res.json();
}

export async function loadEpisodeData(episodeMeta) {
  if (!episodeMeta || !episodeMeta.ready) {
    return null;
  }
  if (episodeCache.has(episodeMeta.id)) {
    return episodeCache.get(episodeMeta.id);
  }
  const res = await fetch(`./${episodeMeta.dataFile}`);
  if (!res.ok) {
    throw new Error(`${episodeMeta.sahabiName} soruları yüklenemedi (${res.status})`);
  }
  const data = await res.json();
  episodeCache.set(episodeMeta.id, data);
  return data;
}
