// Currency formatting utilities
export const currencyFmt = (n: number, ccy: string) =>
  n.toLocaleString(undefined, { style: "currency", currency: ccy });

export const currencySymbol = (ccy: string) => 
  ({ PHP: "₱", USD: "$", EUR: "€", JPY: "¥" } as any)[ccy] || ccy + " ";

// Date formatting utilities
export const fmtDate = (iso: string) => new Date(iso).toDateString();

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
