import { Trash2 } from "lucide-react";
import { useCart } from "../../hooks/useCart.js";
import PriceDisplay from "../ui/PriceDisplay.jsx";
import QuantityStepper from "../ui/QuantityStepper.jsx";

export default function CartLineItem({ item }) {
  const { decrementItem, incrementItem, removeItem } = useCart();
  const { product, quantity } = item;

  return (
    <article className="cart-line">
      <img alt={product.name} src={product.image} />
      <div>
        <h3>{product.name}</h3>
        <p>
          {product.collection ? `${product.collection} - ` : ""}
          <PriceDisplay className="cart-line-price" value={product.price} /> each
        </p>
        <div className="cart-line-actions">
          <QuantityStepper
            onDecrease={() => decrementItem(product.id)}
            onIncrease={() => incrementItem(product.id)}
            quantity={quantity}
          />
          <button
            className="button button-ghost icon-button"
            type="button"
            onClick={() => removeItem(product.id)}
            aria-label={`Remove ${product.name}`}
          >
            <Trash2 aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
