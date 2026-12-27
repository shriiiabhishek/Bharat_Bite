document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menuToggle");
  const siteNav = document.getElementById("siteNav");
  const stateSelector = document.getElementById("stateSelector");
  const metaBox = document.getElementById("selectedLocationMeta");
  const productGrid = document.getElementById("productGrid");

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      siteNav.classList.toggle("is-open");
    });
  }

  if (stateSelector && metaBox && productGrid) {
    stateSelector.addEventListener("change", async () => {
      const code = stateSelector.value;
      const selectedOption = stateSelector.options[stateSelector.selectedIndex];
      const suggestedLang = selectedOption.getAttribute("data-lang") || "English / Hindi";

      metaBox.innerHTML = `Suggested Language: <strong>${suggestedLang}</strong>`;

      try {
        const res = await fetch(`/api/products?state=${encodeURIComponent(code)}`);
        if (!res.ok) return;
        const data = await res.json();

        productGrid.innerHTML = data.products
          .map((p) => {
            const isHighlighted = code && p.origin_code === code && p.is_famous_regional;
            const hasDiscount = p.effective_discount_pct > 0;
            return `
              <article class="product-card anim-card ${isHighlighted ? "is-highlighted" : ""}">
                <p class="product-meta">
                  ${p.category} · ${p.origin_state}
                  ${isHighlighted ? " · <strong>Home Region Specialty</strong>" : ""}
                </p>
                <h3>${p.name}</h3>
                <p class="product-desc">${p.description}</p>
                <div class="product-footer">
                  <span class="price">₹${p.final_price.toFixed(2)} / ${p.unit}</span>
                  ${
                    hasDiscount
                      ? `<span class="discount-note">${p.effective_discount_pct}% Off (was ₹${p.regular_price.toFixed(2)})</span>`
                      : ""
                  }
                </div>
              </article>
            `;
          })
          .join("");
      } catch (err) {
        console.error("Failed to refresh products:", err);
      }
    });
  }
});
