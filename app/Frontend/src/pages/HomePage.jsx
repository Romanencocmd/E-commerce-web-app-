import CartSummary from "../components/cart/CartSummary.jsx";
import FeaturedStrip from "../components/products/FeaturedStrip.jsx";
import ProductFilters from "../components/products/ProductFilters.jsx";
import ProductGrid from "../components/products/ProductGrid.jsx";
import ProductPagination from "../components/products/ProductPagination.jsx";
import { useProducts } from "../hooks/useProducts.js";

export default function HomePage() {
  const productState = useProducts({ paginated: true, pageSize: 6 });

  return (
    <div className="page">
      <FeaturedStrip />

      <div className="section-header">
        <div>
          <p className="eyebrow">Catalog</p>
          <h2>Featured collection</h2>
        </div>
      </div>

      <div className="shop-layout">
        <section className="catalog-surface" aria-label="Product catalog">
          <ProductFilters {...productState} />
          <ProductGrid isLoading={productState.isLoading} products={productState.filteredProducts} />
          <ProductPagination
            isLoading={productState.isLoading}
            pagination={productState.pagination}
            setPage={productState.setPage}
          />
        </section>
        <CartSummary compact />
      </div>
    </div>
  );
}
