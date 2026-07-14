import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchPaginatedProducts, fetchProductFilters, fetchProducts } from "../api/productsApi.js";

export function useProducts({ paginated = false, pageSize = 9 } = {}) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({
    hasNext: false,
    hasPrevious: false,
    page: 1,
    pageSize,
    total: 0,
    totalPages: 1,
  });

  const updateSearch = useCallback((value) => {
    setSearch(value);
    setPagination((currentPagination) => ({ ...currentPagination, page: 1 }));
  }, []);

  const updateCategory = useCallback((value) => {
    setCategory(value);
    setPagination((currentPagination) => ({ ...currentPagination, page: 1 }));
  }, []);

  const updateSort = useCallback((value) => {
    setSort(value);
    setPagination((currentPagination) => ({ ...currentPagination, page: 1 }));
  }, []);

  const setPage = useCallback((page) => {
    setPagination((currentPagination) => ({
      ...currentPagination,
      page: Math.min(Math.max(page, 1), currentPagination.totalPages || 1),
    }));
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      const categoryData = await fetchProductFilters();

      if (isMounted) {
        setCategories(categoryData);
      }
    }

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (paginated) {
      return undefined;
    }

    let isMounted = true;

    async function loadProducts() {
      setIsLoading(true);
      const productData = await fetchProducts();

      if (isMounted) {
        setProducts(productData);
        setPagination({
          hasNext: false,
          hasPrevious: false,
          page: 1,
          pageSize: productData.length,
          total: productData.length,
          totalPages: 1,
        });
        setIsLoading(false);
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, [pageSize, paginated]);

  useEffect(() => {
    if (!paginated) {
      return undefined;
    }

    let isMounted = true;

    async function loadProductsPage() {
      setIsLoading(true);
      const pageData = await fetchPaginatedProducts({
        category,
        page: pagination.page,
        pageSize,
        search,
        sort,
      });

      if (isMounted) {
        setProducts(pageData.items);
        setPagination({
          hasNext: pageData.hasNext,
          hasPrevious: pageData.hasPrevious,
          page: pageData.page,
          pageSize: pageData.pageSize,
          total: pageData.total,
          totalPages: pageData.totalPages,
        });
        setIsLoading(false);
      }
    }

    loadProductsPage();

    return () => {
      isMounted = false;
    };
  }, [category, pageSize, paginated, pagination.page, search, sort]);

  const filteredProducts = useMemo(() => {
    if (paginated) {
      return products;
    }

    return products
      .filter((product) => {
        const matchesCategory = category === "All" || product.category === category;
        const matchesSearch = product.name.toLowerCase().includes(search.trim().toLowerCase());
        return matchesCategory && matchesSearch;
      })
      .sort((first, second) => {
        if (sort === "featured") return 0;
        if (sort === "price-low") return first.price - second.price;
        if (sort === "price-high") return second.price - first.price;
        if (sort === "rating") return second.rating - first.rating;
        return first.name.localeCompare(second.name);
      });
  }, [category, paginated, products, search, sort]);

  return {
    categories,
    category,
    filteredProducts,
    isLoading,
    pagination,
    search,
    setCategory: updateCategory,
    setPage,
    setSearch: updateSearch,
    setSort: updateSort,
    sort,
  };
}
