import { getPaymentMethods } from "../services/paymentService.js";
import { requestJson } from "./apiClient.js";


function normalizeIntent(intent) {
  return {
    ...intent,
    orderNumber: intent.orderNumber || intent.order_number,
  };
}


export async function fetchPaymentMethods() {
  try {
    return await requestJson("/payments/methods");
  } catch (error) {
    if (error.status) {
      throw error;
    }

    console.warn("Using local payment methods fallback:", error);
    return getPaymentMethods();
  }
}


export async function submitPayment(payload) {
  const intent = await requestJson(
    "/payments/intents",
    {
      method: "POST",
      body: JSON.stringify({
        amount: payload.amount,
        billing_address: payload.billingAddress,
        delivery_address: payload.deliveryAddress,
        items_count: payload.itemsCount,
        method: payload.method,
        receipt_email: payload.receiptEmail,
      }),
    },
    { authRequired: true },
  );
  return normalizeIntent(intent);
}
