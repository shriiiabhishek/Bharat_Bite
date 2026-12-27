import { FormEvent, useState } from "react";
import { X } from "lucide-react";
import { ProductRecord, STATES_AND_UTS } from "../data/bharatbiteData";

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultStateCode: string;
  editingProduct?: ProductRecord | null;
  onSave: (product: ProductRecord) => void;
}

const CATEGORIES: ProductRecord["category"][] = [
  "Indian Meals",
  "South Indian",
  "North Indian",
  "Fast Food",
  "Beverages",
  "Ice Cream & Desserts",
  "Hotel Essentials",
];

const UNITS = ["Plate", "Piece", "Kg", "Gram", "Litre", "Bottle", "Glass"];

export function AddProductModal({
  isOpen,
  onClose,
  defaultStateCode,
  editingProduct,
  onSave,
}: AddProductModalProps) {
  const [name, setName] = useState(editingProduct?.name ?? "");
  const [category, setCategory] = useState<ProductRecord["category"]>(
    editingProduct?.category ?? "Indian Meals"
  );
  const [originStateCode, setOriginStateCode] = useState(
    editingProduct?.originStateCode ?? defaultStateCode
  );
  const [regularPrice, setRegularPrice] = useState(
    editingProduct ? String(editingProduct.regularPrice) : ""
  );
  const [unit, setUnit] = useState(editingProduct?.unit ?? "Plate");
  const [description, setDescription] = useState(editingProduct?.description ?? "");
  const [isFamousRegional, setIsFamousRegional] = useState(
    editingProduct?.isFamousRegional ?? true
  );
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericPrice = Number(regularPrice);

    if (!trimmedName) {
      setError("Please enter a product name.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Please enter a valid price greater than ₹0.");
      return;
    }

    const stateObj = STATES_AND_UTS.find((s) => s.code === originStateCode);
    const saved: ProductRecord = {
      id: editingProduct?.id ?? `custom-${Date.now()}`,
      name: trimmedName,
      hindiName: editingProduct?.hindiName ?? trimmedName,
      category,
      originStateCode: originStateCode || null,
      originStateName: stateObj ? stateObj.name : "All India",
      description:
        description.trim() ||
        `Freshly prepared ${trimmedName} available for order in ${stateObj?.name ?? "All India"}.`,
      regularPrice: Math.round(numericPrice * 100) / 100,
      unit,
      isFamousRegional,
      image: editingProduct?.image,
      aliases: Array.from(
        new Set([...(editingProduct?.aliases ?? []), trimmedName.toLowerCase()])
      ),
    };

    onSave(saved);
    onClose();
  };

  return (
    <div
      className="bb-backdrop bb-backdrop-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bb-modal bb-modal-anim"
        role="dialog"
        aria-label={editingProduct ? "Edit Product" : "Add New Product"}
      >
        <div className="bb-panel-header">
          <h2 className="bb-panel-title">
            {editingProduct ? "Edit Product" : "Add Your Product"}
          </h2>
          <button
            type="button"
            className="bb-icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="bb-panel-body">
            <p style={{ margin: "0 0 18px", fontSize: "0.85rem", color: "var(--bb-ink-secondary)" }}>
              Products added here appear immediately in the Products catalog and can be ordered
              right away.
            </p>

            <div className="bb-form-grid">
              <div className="bb-field bb-field-full">
                <label className="bb-label" htmlFor="prodName">
                  Product Name
                </label>
                <input
                  id="prodName"
                  type="text"
                  className="bb-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bhutte Ka Kees"
                />
              </div>

              <div className="bb-field">
                <label className="bb-label" htmlFor="prodCategory">
                  Category
                </label>
                <select
                  id="prodCategory"
                  className="bb-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductRecord["category"])}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bb-field">
                <label className="bb-label" htmlFor="prodState">
                  Origin State
                </label>
                <select
                  id="prodState"
                  className="bb-select"
                  value={originStateCode}
                  onChange={(e) => setOriginStateCode(e.target.value)}
                >
                  <option value="">All India</option>
                  {STATES_AND_UTS.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bb-field">
                <label className="bb-label" htmlFor="prodPrice">
                  Regular Price (₹)
                </label>
                <input
                  id="prodPrice"
                  type="number"
                  min="1"
                  step="0.5"
                  className="bb-input bb-tabular"
                  value={regularPrice}
                  onChange={(e) => setRegularPrice(e.target.value)}
                  placeholder="120"
                />
              </div>

              <div className="bb-field">
                <label className="bb-label" htmlFor="prodUnit">
                  Unit
                </label>
                <select
                  id="prodUnit"
                  className="bb-select"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bb-field bb-field-full">
                <label className="bb-label" htmlFor="prodDesc">
                  Description
                </label>
                <textarea
                  id="prodDesc"
                  rows={2}
                  className="bb-textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description of ingredients or serving style"
                />
              </div>

              <div className="bb-field bb-field-full">
                <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "0.875rem", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={isFamousRegional}
                    onChange={(e) => setIsFamousRegional(e.target.checked)}
                  />
                  Mark as Famous Regional Dish (qualifies for 10% home-state offer)
                </label>
              </div>
            </div>

            {error && (
              <p style={{ color: "#a12622", fontSize: "0.84rem", margin: "14px 0 0" }}>{error}</p>
            )}
          </div>

          <div
            className="bb-panel-footer"
            style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}
          >
            <button
              type="button"
              className="bb-btn bb-btn-outline bb-btn-sm"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="bb-btn bb-btn-primary bb-btn-sm">
              {editingProduct ? "Save Changes" : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
