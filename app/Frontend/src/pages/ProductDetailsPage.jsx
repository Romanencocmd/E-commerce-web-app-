import {
  ArrowLeft,
  BadgeCheck,
  Layers3,
  ShoppingCart,
  Star,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchProductById } from "../api/productsApi.js";
import Button from "../components/ui/Button.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import PriceDisplay from "../components/ui/PriceDisplay.jsx";
import { useCart } from "../hooks/useCart.js";
import { removeSentenceDots } from "../utils/removeSentenceDots.js";

export default function ProductDetailsPage() {
  const { productId } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      setIsLoading(true);
      const productData = await fetchProductById(productId);

      if (isMounted) {
        setProduct(productData);
        setIsLoading(false);
      }
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  if (isLoading) {
    return (
      <div className="page product-detail-page">
        <div className="empty-state">Loading product details</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page product-detail-page">
        <EmptyState
          title="Product not found"
          message="This product may be unavailable or removed from the collection"
        />
        <div className="detail-empty-action">
          <Button as={Link} icon={ArrowLeft} to="/products" variant="secondary">
            Back to products
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="page product-detail-page">
      <Button as={Link} icon={ArrowLeft} to="/products" variant="ghost">
        Back to products
      </Button>

      <section
        className="hero product-showcase product-detail-layout"
        aria-labelledby="product-detail-title"
      >
        <div className="hero-frame">
          <div className="hero-copy">
            <div className="hero-copy-content" key={product.id}>
              <p className="eyebrow">{product.collection}</p>
              <h1 id="product-detail-title">{product.name}</h1>
              <p>{removeSentenceDots(product.description)}</p>

              <div className="hero-proof" aria-label={`${product.name} details`}>
                <span>
                  <Layers3 aria-hidden="true" />
                  {product.category}
                </span>
                <span>
                  <Star aria-hidden="true" />
                  {product.rating} rating
                </span>
                <span>
                  <BadgeCheck aria-hidden="true" />
                  {product.tag}
                </span>
              </div>

              <div className="hero-actions">
                <PriceDisplay as="strong" className="hero-price" value={product.price} />
                <Button icon={ShoppingCart} onClick={() => addToCart(product)} type="button">
                  Add to cart
                </Button>
              </div>
            </div>
          </div>

          <div className="spotlight" aria-label={`Product image: ${product.name}`}>
            <img alt={product.name} key={product.id} src={product.image} />
          </div>
        </div>
      </section>
    </div>
  );
}
