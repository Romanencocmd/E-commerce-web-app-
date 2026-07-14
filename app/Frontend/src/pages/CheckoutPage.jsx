import { Link } from "react-router-dom";
import CartSummary from "../components/cart/CartSummary.jsx";
import PaymentMethodForm from "../components/cart/PaymentMethodForm.jsx";
import Button from "../components/ui/Button.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { useCart } from "../hooks/useCart.js";

export default function CheckoutPage() {
  const { items } = useCart();

  if (!items.length) {
    return (
      <div className="page checkout-page">
        <EmptyState
          title="Nothing to pay for yet"
          message="Add products to your cart before choosing a payment method"
        />
        <div className="checkout-empty-action">
          <Button as={Link} to="/products">
            Browse products
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="page checkout-page">
      <div className="section-header">
        <div>
          <p className="eyebrow">Checkout</p>
          <h1>Payment method</h1>
          <p>Choose a payment method, review the order, and confirm securely</p>
        </div>
      </div>
      <div className="checkout-grid">
        <section className="checkout-panel">
          <PaymentMethodForm />
        </section>
        <CartSummary />
      </div>
    </div>
  );
}
