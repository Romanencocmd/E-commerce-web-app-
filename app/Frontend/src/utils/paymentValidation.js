export function cleanCardNumber(value) {
  return value.replace(/\D/g, "").slice(0, 16);
}

export function formatCardNumber(value) {
  return cleanCardNumber(value).replace(/(\d{4})(?=\d)/g, "$1 ");
}

export function formatExpiry(value) {
  const cleanValue = value.replace(/\D/g, "").slice(0, 4);

  if (cleanValue.length <= 2) {
    return cleanValue;
  }

  return `${cleanValue.slice(0, 2)}/${cleanValue.slice(2)}`;
}

export function validatePaymentDetails({
  cardNumber,
  cvv,
  email,
  expiry,
  method,
  name,
  requiresCardFields,
}) {
  const errors = {};

  if (!email.includes("@")) {
    errors.email = "Enter a valid email address";
  }

  if (method === "bank_transfer" && !email.includes("@")) {
    errors.email = "Bank transfer instructions need a valid email address";
  }

  if (requiresCardFields || method === "card") {
    if (!name.trim()) {
      errors.name = "Enter the cardholder name";
    }

    if (cleanCardNumber(cardNumber).length < 15) {
      errors.cardNumber = "Enter a valid card number";
    }

    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      errors.expiry = "Use MM/YY format";
    }

    if (!/^\d{3,4}$/.test(cvv)) {
      errors.cvv = "Enter the CVV";
    }
  }

  return errors;
}
