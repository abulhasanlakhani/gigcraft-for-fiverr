(() => {
  const buttons = document.querySelectorAll("[data-copy-target]");
  for (const button of buttons) {
    button.addEventListener("click", async () => {
      const targetId = button.getAttribute("data-copy-target");
      if (!targetId) return;
      const target = document.getElementById(targetId);
      if (!target) return;

      const text = (target.textContent || "").trim();
      if (!text) return;

      const originalLabel = button.getAttribute("data-default-label") || button.textContent || "Copy";
      if (!button.hasAttribute("data-default-label")) {
        button.setAttribute("data-default-label", originalLabel);
      }

      try {
        await navigator.clipboard.writeText(text);
        button.textContent = "Copied!";
        button.classList.add("is-copied");
      } catch {
        button.textContent = "Select & copy";
      }

      window.setTimeout(() => {
        button.textContent = originalLabel;
        button.classList.remove("is-copied");
      }, 1800);
    });
  }
})();
