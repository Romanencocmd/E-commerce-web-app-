import { Layers3, Search, SlidersHorizontal } from "lucide-react";
import CustomSelect from "../ui/CustomSelect.jsx";

const sortOptions = [
  { label: "Featured", value: "featured" },
  { label: "Highest rated", value: "rating" },
  { label: "Price low to high", value: "price-low" },
  { label: "Price high to low", value: "price-high" },
];

export default function ProductFilters({
  categories,
  category,
  search,
  setCategory,
  setSearch,
  setSort,
  sort,
}) {
  const categoryOptions = categories.map((item) => ({ label: item, value: item }));

  return (
    <div className="filters" aria-label="Product filters">
      <label className="field filter-field">
        <span>Search</span>
        <div className="filter-control">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products"
          />
        </div>
      </label>

      <CustomSelect
        className="filter-field"
        icon={Layers3}
        label="Category"
        onChange={setCategory}
        options={categoryOptions}
        value={category}
      />

      <CustomSelect
        className="filter-field"
        icon={SlidersHorizontal}
        label="Sort"
        onChange={setSort}
        options={sortOptions}
        value={sort}
      />
    </div>
  );
}
