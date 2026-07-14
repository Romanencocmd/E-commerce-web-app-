import {
  BadgeDollarSign,
  Banknote,
  CheckCircle2,
  CircleDollarSign,
  CreditCard,
  HandCoins,
  ReceiptText,
  Smartphone,
  WalletCards,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { fetchPaymentMethods, submitPayment } from "../../api/paymentsApi.js";
import { useCart } from "../../hooks/useCart.js";
import {
  formatCardNumber,
  formatExpiry,
  validatePaymentDetails,
} from "../../utils/paymentValidation.js";
import { removeSentenceDots } from "../../utils/removeSentenceDots.js";
import Button from "../ui/Button.jsx";
import PriceDisplay from "../ui/PriceDisplay.jsx";

const methodIcons = {
  apple_pay: Smartphone,
  bank_transfer: Banknote,
  card: CreditCard,
  cod: HandCoins,
  google_pay: WalletCards,
  installments: BadgeDollarSign,
  paypal: CircleDollarSign,
};

const initialForm = {
  cardNumber: "",
  cvv: "",
  email: "",
  expiry: "",
  method: "card",
  name: "",
};

export default function PaymentMethodForm() {
  const { itemCount, total } = useCart();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [methods, setMethods] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadMethods() {
      const data = await fetchPaymentMethods();

      if (isMounted) {
        setMethods(data);
      }
    }

    loadMethods();

    return () => {
      isMounted = false;
    };
  }, []);

  const selectedMethod = useMemo(
    () => methods.find((method) => method.id === form.method),
    [form.method, methods],
  );
  const requiresCardFields = selectedMethod?.requires_card || form.method === "card";

  function updateField(field, value) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [field]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validatePaymentDetails({
      ...form,
      requiresCardFields,
    });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsProcessing(true);
    try {
      const result = await submitPayment({
        amount: total,
        billingAddress: null,
        deliveryAddress: null,
        itemsCount: itemCount,
        method: form.method,
        receiptEmail: form.email,
      });
      setConfirmation(result);
    } catch (error) {
      setErrors((currentErrors) => ({
        ...currentErrors,
        submit: error.message || "Payment request failed",
      }));
    } finally {
      setIsProcessing(false);
    }
  }

  if (confirmation) {
    return (
      <section className="payment-confirmation" aria-live="polite">
        <CheckCircle2 aria-hidden="true" />
        <div>
          <p className="eyebrow">Payment confirmed</p>
          <h2>Order {confirmation.orderNumber}</h2>
          <p>
            Your {selectedMethod?.name.toLowerCase() || "payment"} order for{" "}
            <PriceDisplay className="checkout-inline-price" value={confirmation.amount} /> is {confirmation.status}
          </p>
          {confirmation.message ? <p>{removeSentenceDots(confirmation.message)}</p> : null}
        </div>
      </section>
    );
  }

  return (
    <form className="payment-form" onSubmit={handleSubmit}>
      <section aria-labelledby="payment-method-title">
        <p className="eyebrow">Payment</p>
        <h2 id="payment-method-title">Choose payment method</h2>
        
        <div className="payment-methods">
          {methods.map((method) => {
            const Icon = methodIcons[method.id] || CreditCard;
            const isSelected = form.method === method.id;

            return (
              <label className={`payment-method ${isSelected ? "selected" : ""}`} key={method.id}>
                <input
                  type="radio"
                  name="method"
                  value={method.id}
                  checked={isSelected}
                  onChange={(event) => updateField("method", event.target.value)}
                />
                <Icon aria-hidden="true" />
                <span>
                  <strong>{method.name}</strong>
                  <small>{removeSentenceDots(method.description)}</small>
                  {method.settlement ? <em>{method.settlement}</em> : null}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="billing-title">
        <h2 id="billing-title">Billing details</h2>
        <div className="payment-grid">
          <label className="field full-field">
            Email for receipt
            <input
              type="email"
              value={form.email}
              onChange={(event) => updateField("email", event.target.value)}
              placeholder="you@example.com"
            />
            {errors.email ? <span className="field-error">{errors.email}</span> : null}
          </label>

          {requiresCardFields ? (
            <>
              <label className="field full-field">
                Cardholder name
                <input
                  type="text"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="Name Surname"
                />
                {errors.name ? <span className="field-error">{errors.name}</span> : null}
              </label>
              <label className="field full-field">
                Card number
                <input
                  inputMode="numeric"
                  value={form.cardNumber}
                  onChange={(event) => updateField("cardNumber", formatCardNumber(event.target.value))}
                  placeholder="**** **** **** ****"
                />
                {errors.cardNumber ? <span className="field-error">{errors.cardNumber}</span> : null}
              </label>
              <label className="field">
                Expiry
                <input
                  inputMode="numeric"
                  value={form.expiry}
                  onChange={(event) => updateField("expiry", formatExpiry(event.target.value))}
                  placeholder="MM/YY"
                />
                {errors.expiry ? <span className="field-error">{errors.expiry}</span> : null}
              </label>
              <label className="field">
                CVV
                <input
                  inputMode="numeric"
                  value={form.cvv}
                  onChange={(event) => updateField("cvv", event.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder="***"
                />
                {errors.cvv ? <span className="field-error">{errors.cvv}</span> : null}
              </label>
            </>
          ) : null}
        </div>
      </section>

      {errors.submit ? <p className="field-error">{removeSentenceDots(errors.submit)}</p> : null}
      <div className="payment-submit-row">
        <div>
          <span>Total due</span>
          <PriceDisplay as="strong" className="checkout-total-price" value={total} />
          <small>{itemCount} items in this order</small>
        </div>
        <Button
          className="payment-action-button"
          icon={requiresCardFields ? CreditCard : form.method === "cod" ? HandCoins : ReceiptText}
          type="submit"
          disabled={isProcessing}
        >
          {isProcessing ? "Processing" : "Pay now"}
        </Button>
      </div>
    </form>
  );
}
