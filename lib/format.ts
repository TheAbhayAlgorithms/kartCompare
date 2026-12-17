const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrPaiseFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats integer paise into Indian Rupee display string.
 * Whole rupee amounts omit ".00" for readability; fractional paise keep 2 decimals.
 */
export function formatINRFromPaise(paise: number | null | undefined): string {
  if (paise === null || paise === undefined) {
    return "not known";
  }
  const rupees = paise / 100;
  if (paise % 100 === 0) {
    return inrFormatter.format(rupees);
  }
  return inrPaiseFormatter.format(rupees);
}

/**
 * Formats delivery fee in paise: 0 -> "Free", null -> "not known", >0 -> formatted INR.
 */
export function formatDeliveryFee(deliveryFeePaise: number | null | undefined): string {
  if (deliveryFeePaise === null || deliveryFeePaise === undefined) {
    return "not known";
  }
  if (deliveryFeePaise === 0) {
    return "Free";
  }
  return formatINRFromPaise(deliveryFeePaise);
}

/**
 * Formats availability boolean: true -> "In stock", false -> "Out of stock", null -> "not known".
 */
export function formatAvailability(inStock: boolean | null | undefined): string {
  if (inStock === true) return "In stock";
  if (inStock === false) return "Out of stock";
  return "not known";
}

/**
 * Formats an ISO timestamp in Asia/Kolkata (IST).
 */
export function formatCheckedAtIST(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "not known";
  }

  const formatted = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);

  return `${formatted} IST`;
}
