import { useEffect, useMemo, useReducer } from "react";
import { getProducts } from "../services/productService.js";
import { CartContext } from "./cartContextValue.js";
const CART_STORAGE_KEY = "marketly-cart";

function getInitialCartState() {
  try {
    const catalog = getProducts();
    const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);

    if (!savedCart) {
      return { items: [] };
    }

    const parsedCart = JSON.parse(savedCart);

    if (!Array.isArray(parsedCart.items)) {
      return { items: [] };
    }

    return {
      items: parsedCart.items.map((item) => {
        const currentProduct = catalog.find((product) => product.id === item.product?.id);
        return {
          ...item,
          product: currentProduct ? { ...currentProduct, ...item.product, ...currentProduct } : item.product,
        };
      }),
    };
  } catch {
    return { items: [] };
  }
}

function cartReducer(state, action) {
  switch (action.type) {
    case "add": {
      const existingItem = state.items.find((item) => item.product.id === action.product.id);

      if (existingItem) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.product.id === action.product.id ? { ...item, quantity: item.quantity + 1 } : item,
          ),
        };
      }

      return {
        ...state,
        items: [{ product: action.product, quantity: 1 }, ...state.items],
      };
    }
    case "increment":
      return {
        ...state,
        items: state.items.map((item) =>
          item.product.id === action.productId ? { ...item, quantity: item.quantity + 1 } : item,
        ),
      };
    case "decrement":
      return {
        ...state,
        items: state.items
          .map((item) =>
            item.product.id === action.productId ? { ...item, quantity: item.quantity - 1 } : item,
          )
          .filter((item) => item.quantity > 0),
      };
    case "remove":
      return {
        ...state,
        items: state.items.filter((item) => item.product.id !== action.productId),
      };
    case "clear":
      return { ...state, items: [] };
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, getInitialCartState);

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ items: state.items }));
  }, [state.items]);

  const value = useMemo(() => {
    const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = state.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const shipping = subtotal > 120 || subtotal === 0 ? 0 : 9;
    const total = subtotal + shipping;

    return {
      items: state.items,
      itemCount,
      subtotal,
      shipping,
      total,
      addToCart: (product) => dispatch({ type: "add", product }),
      incrementItem: (productId) => dispatch({ type: "increment", productId }),
      decrementItem: (productId) => dispatch({ type: "decrement", productId }),
      removeItem: (productId) => dispatch({ type: "remove", productId }),
      clearCart: () => dispatch({ type: "clear" }),
    };
  }, [state.items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
