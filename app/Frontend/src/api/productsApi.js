import { getCategories, getFeaturedProduct, getProducts } from "../services/productService.js";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function normalizeProduct(product) {
  return {
    ...product,
    image: product.image || product.image_url,
    inventory: product.inventory ?? 0,
    rating: product.rating ?? 0,
    tag: product.tag || "New",
  };
}

async function requestJson(path) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json();
}

export async function fetchProducts() {
  try {
    const products = await requestJson("/products");
    return products.map(normalizeProduct);
  } catch (error) {
    console.warn("Using local product fallback:", error);
    return getProducts();
  }
}

function sortProducts(products, sort = "featured") {
  return [...products].sort((first, second) => {
    if (sort === "price-low") return first.price - second.price;
    if (sort === "price-high") return second.price - first.price;
    if (sort === "rating") return second.rating - first.rating;
    if (sort === "featured") return Number(second.is_featured) - Number(first.is_featured);
    return first.name.localeCompare(second.name);
  });
}

export async function fetchPaginatedProducts({
  category = "All",
  page = 1,
  pageSize = 9,
  search = "",
  sort = "featured",
} = {}) {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
    sort,
  });

  if (category && category !== "All") {
    params.set("category", category);
  }

  if (search.trim()) {
    params.set("search", search.trim());
  }

  try {
    const pageData = await requestJson(`/products/page?${params.toString()}`);

    return {
      ...pageData,
      hasNext: pageData.has_next,
      hasPrevious: pageData.has_previous,
      items: pageData.items.map(normalizeProduct),
      pageSize: pageData.page_size,
      totalPages: pageData.total_pages,
    };
  } catch (error) {
    console.warn("Using local paginated product fallback:", error);
    const filteredProducts = sortProducts(
      getProducts().filter((product) => {
        const matchesCategory = category === "All" || product.category === category;
        const matchesSearch = product.name.toLowerCase().includes(search.trim().toLowerCase());
        return matchesCategory && matchesSearch;
      }),
      sort,
    );
    const total = filteredProducts.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(page, totalPages);
    const startIndex = (currentPage - 1) * pageSize;

    return {
      hasNext: currentPage < totalPages,
      hasPrevious: currentPage > 1,
      items: filteredProducts.slice(startIndex, startIndex + pageSize),
      page: currentPage,
      pageSize,
      total,
      totalPages,
    };
  }
}

export async function fetchProductById(productId) {
  try {
    const product = await requestJson(`/products/${productId}`);
    return normalizeProduct(product);
  } catch (error) {
    console.warn("Using local product detail fallback:", error);
    return getProducts().find((product) => String(product.id) === String(productId)) || null;
  }
}

export async function fetchProductFilters() {
  try {
    return await requestJson("/products/categories");
  } catch (error) {
    console.warn("Using local category fallback:", error);
    return getCategories();
  }
}

export async function fetchFeaturedProduct() {
  try {
    const product = await requestJson("/products/featured");
    return normalizeProduct(product);
  } catch (error) {
    console.warn("Using local featured product fallback:", error);
    return getFeaturedProduct();
  }
}
