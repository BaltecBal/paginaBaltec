export const SITE_URL = 'https://www.balanceobaltec.com';

export const OFFICE_WHATSAPP = '5491535744732';
export const SALES_WHATSAPP = '541149397144';

export const whatsappUrl = (number: string, text: string): string =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
