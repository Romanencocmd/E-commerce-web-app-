import { Minus, Plus } from "lucide-react";

export default function QuantityStepper({ onDecrease, onIncrease, quantity }) {
  return (
    <div className="quantity-stepper" aria-label="Quantity controls">
      <button type="button" onClick={onDecrease} aria-label="Decrease quantity">
        <Minus aria-hidden="true" size={16} />
      </button>
      <span>{quantity}</span>
      <button type="button" onClick={onIncrease} aria-label="Increase quantity">
        <Plus aria-hidden="true" size={16} />
      </button>
    </div>
  );
}
