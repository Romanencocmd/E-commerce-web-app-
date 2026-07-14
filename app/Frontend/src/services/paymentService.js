export const paymentMethods = [
  {
    id: "card",
    name: "Credit or debit card",
    description: "Visa, Mastercard, Amex, and other major cards",
    settlement: "Instant confirmation",
    requires_card: true,
  },
  {
    id: "paypal",
    name: "PayPal",
    description: "Use your PayPal balance, card, or linked bank account",
    settlement: "Instant confirmation",
  },
  {
    id: "apple_pay",
    name: "Apple Pay",
    description: "Fast wallet checkout on supported Apple devices",
    settlement: "Instant confirmation",
  },
  {
    id: "google_pay",
    name: "Google Pay",
    description: "Checkout with cards saved in your Google wallet",
    settlement: "Instant confirmation",
  },
  {
    id: "bank_transfer",
    name: "Bank transfer",
    description: "Reserve the order and pay from your bank",
    settlement: "Manual review",
  },
  {
    id: "installments",
    name: "Pay in installments",
    description: "Split the order into flexible monthly payments",
    settlement: "Provider approval",
  },
  {
    id: "cod",
    name: "Cash on delivery",
    description: "Pay when your order arrives",
    settlement: "Due at delivery",
  },
];

export function getPaymentMethods() {
  return paymentMethods;
}

export async function createPaymentIntent({ amount, method }) {
  await new Promise((resolve) => window.setTimeout(resolve, 650));

  return {
    amount,
    method,
    message: "Demo payment confirmed locally",
    orderNumber: `MK-${Date.now().toString().slice(-6)}`,
    status: "confirmed",
  };
}
