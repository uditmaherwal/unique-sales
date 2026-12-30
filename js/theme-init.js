(function () {
  try {
    var saved = localStorage.getItem("unique-sales-theme");
    if (saved === "dark" || saved === "light") {
      document.documentElement.setAttribute("data-theme", saved);
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute("content", saved === "dark" ? "#111110" : "#F5EFE6");
      }
    }
  } catch (e) {
    // Ignore storage errors (e.g., restricted browser contexts)
  }
})();
