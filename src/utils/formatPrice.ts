import type { VenvyEventTicketPricing } from "~/api/getVenvyEvents";

export const formatPrice = (ticketPricing: VenvyEventTicketPricing) => {
  return Intl.NumberFormat(undefined, {
    style: "currency",
    currency: ticketPricing.currency,
  }).format(ticketPricing.price);
};
