import { formatCurrency } from "../../utils/formatCurrency.js";

function getCurrencyParts(value) {
  const numericValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const amount = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(numericValue);
  return {
    formatted: formatCurrency(numericValue),
    amount,
    symbol: "$",
  };
}

export default function PriceDisplay({ as: Component = "span", className = "", value }) {
  const { amount, formatted, symbol } = getCurrencyParts(value);
  const classNames = ["price-display", className].filter(Boolean).join(" ");

  return (
    <Component aria-label={formatted} className={classNames}>
      <span aria-hidden="true" className="price-number">
        {amount}
      </span>
      <span aria-hidden="true" className="price-symbol">
        {"\u00a0"}
        {symbol}
      </span>
    </Component>
  );
}
