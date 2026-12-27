document.querySelectorAll("[data-insights-filter]").forEach(button => {
  button.addEventListener("click", () => {
    const filter = button.dataset.insightsFilter;
    document.querySelectorAll("[data-insights-filter]").forEach(item => {
      item.setAttribute("aria-pressed", String(item === button));
    });
    document.querySelectorAll("[data-insights-category]").forEach(card => {
      card.hidden = filter === "featured"
        ? card.dataset.insightsFeatured !== "true"
        : filter !== "all" && card.dataset.insightsCategory !== filter;
    });
  });
});
