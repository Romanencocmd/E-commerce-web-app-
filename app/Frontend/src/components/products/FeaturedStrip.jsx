import { ArrowRight, BadgeCheck, ChevronLeft, ChevronRight, Layers3, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchProducts } from "../../api/productsApi.js";
import { getProducts } from "../../services/productService.js";
import { removeSentenceDots } from "../../utils/removeSentenceDots.js";
import Button from "../ui/Button.jsx";
import PriceDisplay from "../ui/PriceDisplay.jsx";

const SHOWCASE_INTERVAL_MS = 5000;
const SHOWCASE_LIMIT = 5;
const fallbackShowcaseProducts = selectShowcaseProducts(getProducts());

function selectShowcaseProducts(products) {
  const availableProducts = products.filter((product) => product?.image && product?.name);
  const featuredProducts = availableProducts.filter((product) => product.is_featured);
  const sourceProducts = featuredProducts.length > 1 ? featuredProducts : availableProducts;

  return [...sourceProducts]
    .sort((firstProduct, secondProduct) => {
      const featuredSort =
        Number(Boolean(secondProduct.is_featured)) - Number(Boolean(firstProduct.is_featured));

      if (featuredSort !== 0) return featuredSort;

      return (
        Number(secondProduct.rating || 0) - Number(firstProduct.rating || 0) ||
        String(firstProduct.name).localeCompare(String(secondProduct.name))
      );
    })
    .slice(0, SHOWCASE_LIMIT);
}

export default function FeaturedStrip() {
  const [showcaseProducts, setShowcaseProducts] = useState(fallbackShowcaseProducts);
  const [activeIndex, setActiveIndex] = useState(0);
  const featured = showcaseProducts[activeIndex] || showcaseProducts[0] || fallbackShowcaseProducts[0];

  useEffect(() => {
    let isMounted = true;

    async function loadShowcaseProducts() {
      const products = await fetchProducts();
      const selectedProducts = selectShowcaseProducts(products);

      if (isMounted && selectedProducts.length) {
        setShowcaseProducts(selectedProducts);
        setActiveIndex((currentIndex) => currentIndex % selectedProducts.length);
      }
    }

    loadShowcaseProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (showcaseProducts.length < 2) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % showcaseProducts.length);
    }, SHOWCASE_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [showcaseProducts.length]);

  function showPreviousProduct() {
    setActiveIndex((currentIndex) =>
      currentIndex === 0 ? showcaseProducts.length - 1 : currentIndex - 1,
    );
  }

  function showNextProduct() {
    setActiveIndex((currentIndex) => (currentIndex + 1) % showcaseProducts.length);
  }

  return (
    <section
      className="hero product-showcase"
      aria-labelledby="hero-title"
    >
      {showcaseProducts.length > 1 ? (
        <button
          type="button"
          className="showcase-arrow showcase-arrow-left"
          aria-label="Previous featured product"
          onClick={showPreviousProduct}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
      ) : null}
      <div className="hero-frame">
        <div className="hero-copy">
          <div className="hero-copy-content" key={featured.id}>
            <p className="eyebrow">{featured.collection}</p>
            <h1 id="hero-title">{featured.name}</h1>
            <p>{removeSentenceDots(featured.description)}</p>
            <div className="hero-proof" aria-label={`${featured.name} details`}>
              <span>
                <Layers3 aria-hidden="true" />
                {featured.category}
              </span>
              <span>
                <Star aria-hidden="true" />
                {featured.rating} rating
              </span>
              <span>
                <BadgeCheck aria-hidden="true" />
                {featured.tag}
              </span>
            </div>
            <div className="hero-actions">
              <PriceDisplay as="strong" className="hero-price" value={featured.price} />
              <Button as={Link} icon={ArrowRight} to={`/products/${featured.id}`}>
                View product
              </Button>
            </div>
            <div className="hero-carousel-dots" aria-label="Featured products">
              {showcaseProducts.map((product, index) => (
                <button
                  type="button"
                  className={`hero-dot${index === activeIndex ? " active" : ""}`}
                  aria-label={`Show ${product.name}`}
                  aria-current={index === activeIndex ? "true" : undefined}
                  onClick={() => setActiveIndex(index)}
                  key={product.id}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="spotlight" aria-label={`Featured product: ${featured.name}`}>
          <img alt={featured.name} key={featured.id} src={featured.image} />
        </div>
      </div>
      {showcaseProducts.length > 1 ? (
        <button
          type="button"
          className="showcase-arrow showcase-arrow-right"
          aria-label="Next featured product"
          onClick={showNextProduct}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      ) : null}
    </section>
  );
}
