import { useNavigate } from "react-router-dom";
import CartLineItem from "../components/cart/CartLineItem.jsx";
import CartSummary from "../components/cart/CartSummary.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { useCart } from "../hooks/useCart.js";

export default function CartPage() {
  const { items } = useCart();
  const navigate = useNavigate();

  if (!items.length) {
    return (
      <div className="page cart-page">
        <EmptyState
          title="Your cart is empty"
          message="Add something from the catalog before checking out"
          actionLabel="Browse products"
          action={() => navigate("/products")}
        />
      </div>
    );
  }

  return (
    <div className="page cart-page">
      <div className="section-header">
        <div>
          <p className="eyebrow">Cart</p>
          <h1>Your selected pieces</h1>
        </div>
      </div>
      <div className="cart-page-grid">
        <section className="cart-page-list" aria-label="Cart items">
          {items.map((item) => (
            <CartLineItem key={item.product.id} item={item} />
          ))}
        </section>
        <CartSummary />
      </div>
    </div>
  );
}
