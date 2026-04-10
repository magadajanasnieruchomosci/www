const filtersForm = document.querySelector("[data-offer-filters]");
const cards = Array.from(document.querySelectorAll("[data-offer-card]"));
const emptyState = document.querySelector("[data-empty-state]");

function toNumber(value) {
  if (!value) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function applyFilters() {
  if (!filtersForm || cards.length === 0) {
    return;
  }

  const formData = new FormData(filtersForm);
  const active = {
    country: formData.get("country"),
    city: formData.get("city"),
    propertyType: formData.get("propertyType"),
    minPrice: toNumber(formData.get("minPrice")),
    maxPrice: toNumber(formData.get("maxPrice")),
    minArea: toNumber(formData.get("minArea")),
    maxArea: toNumber(formData.get("maxArea"))
  };

  let visibleCount = 0;

  for (const card of cards) {
    const price = Number(card.dataset.price || 0);
    const area = Number(card.dataset.area || 0);
    const matches =
      (!active.country || card.dataset.country === active.country) &&
      (!active.city || card.dataset.city === active.city) &&
      (!active.propertyType || card.dataset.propertyType === active.propertyType) &&
      (active.minPrice === null || price >= active.minPrice) &&
      (active.maxPrice === null || price <= active.maxPrice) &&
      (active.minArea === null || area >= active.minArea) &&
      (active.maxArea === null || area <= active.maxArea);

    card.hidden = !matches;

    if (matches) {
      visibleCount += 1;
    }
  }

  if (emptyState) {
    emptyState.hidden = visibleCount > 0;
  }
}

if (filtersForm) {
  filtersForm.addEventListener("input", applyFilters);
  filtersForm.addEventListener("change", applyFilters);
  applyFilters();
}

