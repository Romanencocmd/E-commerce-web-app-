import { CreditCard } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../hooks/useCart.js";
import Button from "../ui/Button.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import PriceDisplay from "../ui/PriceDisplay.jsx";
import CartLineItem from "./CartLineItem.jsx";

export default function CartSummary({ compact = false }) {
  const { items, shipping, subtotal, total } = useCart();

  if (!items.length) {
    return (
      <aside className="cart-summary">
        <EmptyState title="Your cart is empty" message="Add products to start an order" />
      </aside>
    );
  }

  return (
    <aside className="cart-summary">
      <div className="section-header">
        <div>
          <p className="eyebrow">Cart</p>
        </div>
      </div>
      <div className="cart-lines">
        {(compact ? items.slice(0, 3) : items).map((item) => (
          <CartLineItem key={item.product.id} item={item} />
        ))}
      </div>
      <div className="totals">
        <div className="total-row">
          <span>Subtotal</span>
          <PriceDisplay as="strong" className="cart-price" value={subtotal} />
        </div>
        <div className="total-row">
          <span>Shipping</span>
          {shipping === 0 ? <strong>Free</strong> : <PriceDisplay as="strong" className="cart-price" value={shipping} />}
        </div>
        <div className="total-row">
          <span>Total</span>
          <PriceDisplay as="strong" className="cart-price cart-price-total" value={total} />
        </div>
        <Button as={Link} className="checkout-action-button" icon={CreditCard} to="/checkout">
          Checkout
        </Button>
      </div>
    </aside>
  );
}
