import { Layers3, PackageCheck, ShoppingCart, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../hooks/useCart.js";
import { removeSentenceDots } from "../../utils/removeSentenceDots.js";
import Button from "../ui/Button.jsx";
import PriceDisplay from "../ui/PriceDisplay.jsx";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  function openProductDetails() {
    navigate(`/products/${product.id}`);
  }

  function handleCardKeyDown(event) {
    if (event.target !== event.currentTarget) {
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProductDetails();
    }
  }

  function handleAddToCart(event) {
    event.stopPropagation();
    addToCart(product);
  }

  return (
    <article
      aria-label={`Open details for ${product.name}`}
      className="product-card"
      onClick={openProductDetails}
      onKeyDown={handleCardKeyDown}
      role="link"
      tabIndex={0}
    >
      <div className="product-media">
        <img alt={product.name} src={product.image} />
      </div>
      <div className="product-body">
        <div className="product-title-row">
          <h3>{product.name}</h3>
        </div>
        <p className="product-description">{removeSentenceDots(product.description)}</p>
        <div className="product-meta">
          <span>
            <Layers3 aria-hidden="true" size={15} /> {product.category}
          </span>
          <span>
            <Star aria-hidden="true" size={15} /> {product.rating}
          </span>
          <span>
            <PackageCheck aria-hidden="true" size={15} /> {product.inventory} left
          </span>
        </div>
        <p className="product-material">{product.material}</p>
        <div className="product-footer">
          <PriceDisplay className="price" value={product.price} />
          <div className="product-actions">
            <Button icon={ShoppingCart} onClick={handleAddToCart} type="button">
              Add
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
