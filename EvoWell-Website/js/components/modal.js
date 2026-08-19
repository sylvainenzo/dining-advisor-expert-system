import { el } from "../utils/dom.js";

export function openModal(contentNode, { onClose } = {}) {
  const region = document.getElementById("modal-region");
  region.innerHTML = "";

  const closeBtn = el("button", { class: "modal-close", "aria-label": "Close" }, "✕");
  const box = el("div", { class: "modal-box" }, [closeBtn, contentNode]);
  box.style.position = "relative";
  const overlay = el("div", { class: "modal-overlay" }, [box]);

  function close() {
    overlay.classList.remove("open");
    setTimeout(() => {
      region.innerHTML = "";
      if (onClose) onClose();
    }, 220);
  }

  closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });
  document.addEventListener("keydown", function esc(e) {
    if (e.key === "Escape") {
      close();
      document.removeEventListener("keydown", esc);
    }
  });

  region.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add("open"));
  return close;
}
