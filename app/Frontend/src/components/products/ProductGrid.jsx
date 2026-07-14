import EmptyState from "../ui/EmptyState.jsx";
import ProductCard from "./ProductCard.jsx";

export default function ProductGrid({ isLoading, products }) {
  if (isLoading) {
    return <div className="empty-state">Loading products</div>;
  }

  if (!products.length) {
    return (
      <EmptyState
        title="No products found"
        message="Try another search term or choose a different category"
      />
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
