import { shopInfo } from '@/data/shopInfo';

const { address } = shopInfo;

/** "Near Mahadev Temple, Opposite Water Tank, Mogar, Anand, Gujarat" (+ PIN when set) */
export const FULL_ADDRESS = [address.line1, address.line2, address.city, address.taluka_district, address.state, address.pin]
  .filter(Boolean)
  .join(', ');

export const MAPS_HREF = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${shopInfo.name}, ${address.line1}, ${address.city}, ${address.taluka_district}, ${address.state}`,
)}`;

/** WhatsApp chat with the shop, with a message already typed */
export const whatsappHref = (text: string) =>
  `https://wa.me/${shopInfo.phone2.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

export const telHref = (phone: string) => `tel:${phone.replace(/\s+/g, '')}`;
