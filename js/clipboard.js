let toastTimer = null;

export function showToast(message) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove("show");
  }, 1900);
}

export async function copyText(text, triggerButton = null, label = "Metin") {
  let ok = false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      ok = true;
    }
  } catch {
    ok = false;
  }

  if (!ok) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
  }

  if (ok) {
    showToast(`${label} kopyalandı ✓`);
    if (triggerButton) {
      const original = triggerButton.dataset.origText || triggerButton.textContent;
      triggerButton.dataset.origText = original;
      triggerButton.classList.add("copied");
      triggerButton.textContent = "Kopyalandı ✓";
      setTimeout(() => {
        triggerButton.classList.remove("copied");
        triggerButton.textContent = original;
      }, 1300);
    }
  } else {
    showToast("Kopyalama başarısız oldu, metni seçip kopyalayın.");
  }
}
