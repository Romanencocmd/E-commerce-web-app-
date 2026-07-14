import ProductFilters from "../components/products/ProductFilters.jsx";
import ProductGrid from "../components/products/ProductGrid.jsx";
import ProductPagination from "../components/products/ProductPagination.jsx";
import { useProducts } from "../hooks/useProducts.js";

export default function ProductsPage() {
  const productState = useProducts({ paginated: true, pageSize: 9 });

  return (
    <div className="page products-page">
      <div className="section-header">
        <div>
          <p className="eyebrow">Products</p>
          <h1>Browse the collection</h1>
          <p>Filter by category, compare details, and add selected pieces to your cart</p>
        </div>
      </div>
      <section className="catalog-surface" aria-label="All products">
        <ProductFilters {...productState} />
        <ProductGrid isLoading={productState.isLoading} products={productState.filteredProducts} />
        <ProductPagination
          isLoading={productState.isLoading}
          pagination={productState.pagination}
          setPage={productState.setPage}
        />
      </section>
    </div>
  );
}
