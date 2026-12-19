const MESSAGES = {
  bn: {
    title: '🛒 আমার বাজার — নতুন অর্ডারের অনুরোধ', customer: '👤 ক্রেতার তথ্য', details: '🍔 অর্ডারের বিবরণ', summary: '💰 অর্ডারের হিসাব',
    name: 'নাম', phone: 'মোবাইল', address: 'ঠিকানা', area: 'ডেলিভারির এলাকা', instructions: 'বিশেষ নির্দেশনা', none: 'নেই',
    shops: 'দোকান', quantity: 'পরিমাণ', medicineCategory: 'ওষুধের ধরন', customerNote: 'ক্রেতার নোট',
    pharmacy: 'ফার্মেসি: অর্ডার গ্রহণের আগে সঠিক ওষুধ, প্রেসক্রিপশনের প্রয়োজন, মজুত ও দাম নিশ্চিত করুন',
    confirmPrice: 'দাম: হোয়াটসঅ্যাপে আমার বাজারের সঙ্গে নিশ্চিত করুন', unitPrice: 'একক দাম (আনুমানিক)', itemTotal: 'পণ্যের মোট (আনুমানিক)',
    priceTbd: 'দোকানের সঙ্গে নিশ্চিত করতে হবে', delivery: 'ডেলিভারি চার্জ (আনুমানিক)', groceryWeight: 'মুদি পণ্যের ওজন ফি',
    foodGuidance: 'খাবার প্রস্তুত: অর্ডার নিশ্চিত হওয়ার পর খাবার তৈরিতে প্রায় ৩০ মিনিট সময় দিন। এরপর রাইডার খাবার সংগ্রহ করবেন। আপনার এলাকার দূরত্ব অনুযায়ী পৌঁছাতে আরও সময় লাগবে।',
    groceryGuidance: 'মুদি ডেলিভারি: এলাকার ডেলিভারি চার্জের সঙ্গে কেজিভিত্তিক প্রতিটি মুদি পণ্যে প্রতি কেজিতে ২০ টাকা যোগ হবে।',
    medicineGuidance: 'ওষুধ: ফার্মেসি সঠিক ওষুধ, শক্তি, মজুত ও দাম নিশ্চিত করবে। প্রেসক্রিপশনের ওষুধ ফার্মাসিস্ট যাচাই করবেন।',
    preorderGuidance: 'আগাম অর্ডার: বেছে নেওয়া বিকল্প, পণ্যের মজুত ও ডেলিভারির সময় হোয়াটসঅ্যাপে নিশ্চিত করা হবে।',
    subtotal: 'পণ্যের মোট (আনুমানিক)', knownSubtotal: 'দাম জানা পণ্যের মোট (আনুমানিক)', partialNote: 'এই হিসাবে দাম নিশ্চিত হওয়া পণ্যগুলোই আছে; বাকি পণ্যের দাম WhatsApp-এ নিশ্চিত হবে।', estimatedTotal: 'সর্বমোট (আনুমানিক)', totalAfterCheck: 'পণ্যের দাম নিশ্চিত হলে জানানো হবে',
    reference: 'অস্থায়ী অর্ডার নম্বর', date: 'অর্ডারের সময়',
    requestOnly: 'এটি শুধু অর্ডারের অনুরোধ। অর্ডার গ্রহণের আগে পণ্যের মজুত, দাম ও ডেলিভারি ফি আমার বাজার নিশ্চিত করবে।',
    send: 'অর্ডার পাঠাতে WhatsApp-এ পাঠান বোতাম চাপুন। না পাঠানো পর্যন্ত অর্ডারটি আমাদের কাছে পৌঁছায়নি বা নিশ্চিত হয়নি।',
    thankYou: 'আমার বাজার বেছে নেওয়ার জন্য ধন্যবাদ!', tagline: 'আপনার এলাকার বাজার, আমাদের দায়িত্ব।', partner: 'আমার বাজারের সহযোগী দোকান',
  },
  en: {
    title: '🛒 AMAR BAZAR — NEW ORDER REQUEST', customer: '👤 CUSTOMER INFORMATION', details: '🍔 ORDER DETAILS', summary: '💰 ORDER SUMMARY',
    name: 'Name', phone: 'Phone', address: 'Address', area: 'Delivery area', instructions: 'Instructions', none: 'None',
    shops: 'Shop(s)', quantity: 'Quantity', medicineCategory: 'Medicine category', customerNote: 'Customer note',
    pharmacy: 'Pharmacy: confirm the exact medicine, prescription requirement, stock and price before acceptance',
    confirmPrice: 'Price: Confirm with Amar Bazar on WhatsApp', unitPrice: 'Unit price (estimate)', itemTotal: 'Item total (estimate)',
    priceTbd: 'To be confirmed with the shop', delivery: 'Delivery charge (estimate)', groceryWeight: 'Grocery weight fee',
    foodGuidance: 'Food preparation: allow about 30 minutes after order confirmation for preparation. A rider can collect the food after that. Travel time from pickup depends on your area’s distance.',
    groceryGuidance: 'Grocery delivery: the area delivery fee applies, plus Tk 20 per kg for each kg-based grocery item.',
    medicineGuidance: 'Medicine: the pharmacy confirms the exact medicine, strength, stock and price. A pharmacist reviews prescription medicines.',
    preorderGuidance: 'Pre-orders: selected options, availability and delivery timing will be confirmed with you on WhatsApp.',
    subtotal: 'Subtotal (estimate)', knownSubtotal: 'Known-price items subtotal (estimate)', partialNote: 'This subtotal includes only items with known prices; confirm the remaining item prices on WhatsApp.', estimatedTotal: 'Estimated total', totalAfterCheck: 'To be confirmed after product prices are confirmed',
    reference: 'Temporary order reference', date: 'Order date',
    requestOnly: 'This is an order request only. Amar Bazar must confirm product availability, prices and delivery fee before accepting it.',
    send: 'To send the order, press Send in WhatsApp. Until you press Send, we have not received or confirmed it.',
    thankYou: 'Thank you for choosing Amar Bazar!', tagline: 'Your Neighborhood Market, Our Responsibility.', partner: 'Amar Bazar partner',
  },
};

const BDT = new Intl.NumberFormat('en-BD', { maximumFractionDigits: 2 });
const BN_NUMBERS = new Intl.NumberFormat('bn-BD', { maximumFractionDigits: 2 });

function clean(value) { return String(value ?? '').trim(); }
function money(value, locale) { return `৳${(locale === 'bn' ? BN_NUMBERS : BDT).format(Number(value))}`; }
function quantity(value, locale) { return (locale === 'bn' ? BN_NUMBERS : BDT).format(Number(value)); }
function normalizeBangladeshMobile(raw) {
  const compact = clean(raw).replace(/[\s()-]/g, '');
  if (/^\+?8801[3-9]\d{8}$/.test(compact)) return compact.replace(/^\+/, '');
  if (/^01[3-9]\d{8}$/.test(compact)) return `88${compact}`;
  throw new Error('INVALID_PHONE');
}

export { normalizeBangladeshMobile };

export function buildWhatsAppOrderMessage({ customer, cart, products, deliveryArea, reference, locale = 'en', createdAt = new Date(), compact = false }) {
  const lang = locale === 'bn' ? 'bn' : 'en';
  const text = MESSAGES[lang];
  const name = clean(customer?.name);
  const phone = clean(customer?.phone);
  const address = clean(customer?.address);
  const instructions = clean(customer?.instructions);
  if (!name) throw new Error('NAME_REQUIRED');
  if (!address) throw new Error('ADDRESS_REQUIRED');
  const normalizedPhone = normalizeBangladeshMobile(phone);
  if (!Array.isArray(cart) || cart.length === 0) throw new Error('CART_EMPTY');
  if (!deliveryArea?.name || !Number.isFinite(Number(deliveryArea.fee)) || Number(deliveryArea.fee) < 0) throw new Error('AREA_REQUIRED');

  const lines = cart.map((row) => {
    if (!Number.isFinite(Number(row?.qty)) || Number(row.qty) <= 0) throw new Error('INVALID_QUANTITY');
    const product = products.find((item) => String(item.id) === String(row.id));
    if (!product || (!product.customPrice && (!Number.isFinite(Number(product.price)) || Number(product.price) < 0))) throw new Error('PRODUCT_UNAVAILABLE');
    const variant = product.variants?.find((option) => option.label === row.variantSize || option.labelBn === row.variantSize);
    const unitPrice = product.customPrice ? null : Number(variant?.price ?? product.price);
    const unitLabel = product.customPrice
      ? (lang === 'bn' ? (variant?.quantityUnitBn || variant?.quantityUnit || (variant?.brand ? product.unit : variant?.labelBn || variant?.label || product.unit)) : (variant?.quantityUnit || (variant?.brand ? product.unit : variant?.label || product.unit)))
      : (lang === 'bn' ? (variant?.unitBn || variant?.unit || product.unitBn || product.unit) : (variant?.unit || product.unit));
    const selectedOption = variant?.brand ? (lang === 'bn' ? (variant.labelBn || variant.label) : variant.label) : '';
    return { product, qty: Number(row.qty), unitPrice, unitLabel, selectedOption, lineTotal: unitPrice === null ? null : unitPrice * Number(row.qty) };
  });
  const hasCustomPrice = lines.some((item) => item.unitPrice === null);
  const knownSubtotal = lines.reduce((sum, item) => sum + (item.lineTotal ?? 0), 0);
  const subtotal = hasCustomPrice ? null : knownSubtotal;
  const deliveryFee = Number(deliveryArea.fee);
  const baseFee = Number(deliveryArea.baseFee ?? deliveryFee);
  const groceryFee = Number(deliveryArea.groceryFee ?? 0);
  const deliveryBreakdown = groceryFee > 0
    ? `${text.delivery}: ${money(baseFee, lang)} + ${text.groceryWeight} ${money(groceryFee, lang)} = ${money(deliveryFee, lang)}`
    : `${text.delivery}: ${money(deliveryFee, lang)}`;
  const vendors = [...new Set(lines.map(({ product }) => clean(lang === 'bn' ? product.shopBn || product.shop : product.shop)).filter(Boolean))];
  const isGrocery = ({ product }) => product.shop === 'Amar Bazar Grocery';
  const isMedicine = ({ product }) => product.shop === 'Amar Bazar Medicine' || product.category === 'medicine-request' || product.kind === 'medicine';
  const isPreorder = ({ product }) => product.shop === 'Amar Bazar Pre-Order' || product.category === 'preorder' || product.orderType === 'preorder';
  const hasFood = lines.some((line) => !isGrocery(line) && !isMedicine(line) && !isPreorder(line));
  const serviceGuidance = [];
  if (hasFood) serviceGuidance.push(text.foodGuidance);
  if (lines.some(isGrocery)) serviceGuidance.push(text.groceryGuidance);
  if (lines.some(isMedicine)) serviceGuidance.push(text.medicineGuidance);
  if (lines.some(isPreorder)) serviceGuidance.push(text.preorderGuidance);

  if (compact) {
    const compactItems = lines.map(({ product, qty, unitPrice, unitLabel, selectedOption }) => {
      const shop = clean(lang === 'bn' ? product.shopBn || product.shop : product.shop);
      const medicineType = clean(lang === 'bn' ? product.medicineTypeBn || product.medicineType : product.medicineType);
      const details = [
        `${clean(product.name)}${selectedOption ? ` (${clean(selectedOption)})` : ''} ×${quantity(qty, lang)} ${clean(unitLabel)}`.trim(),
        unitPrice === null ? text.confirmPrice : `${money(unitPrice, lang)}${unitLabel ? ` / ${clean(unitLabel)}` : ''}`,
        unitPrice === null ? '' : `${text.itemTotal}: ${money(unitPrice * qty, lang)}`,
        medicineType,
        clean(product.customerNote),
      ].filter(Boolean).join(' · ');
      return `${shop ? `${shop}: ` : ''}${details}`;
    });
    const compactGuidance = [];
    if (hasFood) compactGuidance.push(lang === 'bn' ? 'খাবার: নিশ্চিতের পর প্রস্তুতিতে ৩০ মিনিট; এরপর রাইডার সংগ্রহ করবেন, পৌঁছানোর সময় দূরত্বনির্ভর।' : 'Food: allow 30 minutes for preparation after confirmation; travel time depends on distance.');
    if (lines.some(isGrocery)) compactGuidance.push(lang === 'bn' ? 'মুদি: প্রতি কেজিতে ৳২০ অতিরিক্ত; মজুত ও দাম দোকান নিশ্চিত করবে।' : 'Grocery: Tk 20 per kg extra; shop confirms stock and price.');
    if (lines.some(isMedicine)) compactGuidance.push(lang === 'bn' ? 'ওষুধ: প্রেসক্রিপশন ফার্মাসিস্ট যাচাই করবেন।' : 'Medicine: a pharmacist checks prescription items.');
    if (lines.some(isPreorder)) compactGuidance.push(lang === 'bn' ? 'আগাম অর্ডার: পণ্য ও সময় WhatsApp-এ নিশ্চিত হবে।' : 'Pre-order: item and timing will be confirmed on WhatsApp.');
    return [
      `${lang === 'bn' ? '🛒 অর্ডার অনুরোধ' : '🛒 ORDER REQUEST'} · ${reference}`,
      `${text.name}: ${name} · ${text.phone}: +${normalizedPhone}`,
      `${text.address}: ${address}`,
      `${text.area}: ${clean(deliveryArea.name)}${clean(deliveryArea.unionName) ? ` · ${clean(deliveryArea.unionName)}` : ''}`,
      instructions ? `${text.instructions}: ${instructions}` : '',
      `${lang === 'bn' ? 'পণ্য' : 'Items'}:`,
      ...compactItems,
      ...compactGuidance,
      `${hasCustomPrice ? text.knownSubtotal : text.subtotal}: ${money(knownSubtotal, lang)}`,
      hasCustomPrice ? text.partialNote : '',
      `${text.delivery}: ${money(deliveryFee, lang)}${groceryFee > 0 ? ` (${text.groceryWeight} ${money(groceryFee, lang)})` : ''}`,
      `${text.estimatedTotal}: ${subtotal === null ? text.priceTbd : money(subtotal + deliveryFee, lang)}`,
      lang === 'bn' ? 'দাম ও মজুত যাচাই সাপেক্ষে। পাঠাতে WhatsApp-এ Send চাপুন; পাঠানো না হলে অর্ডার পৌঁছায়নি।' : 'Stock and prices require confirmation. Press Send in WhatsApp; until then the request has not been received.',
    ].filter(Boolean).join('\n');
  }

  const date = new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-BD', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' }).format(createdAt);
  const itemText = lines.map(({ product, qty, unitPrice, unitLabel, selectedOption, lineTotal }, index) => [
    `${index + 1}. ${clean(product.name)}${selectedOption ? ` — ${clean(selectedOption)}` : ''}`,
    `   ${text.shops}: ${clean(lang === 'bn' ? product.shopBn || product.shop : product.shop) || text.partner}`,
    `   ${text.quantity}: ${qty} ${clean(unitLabel)}`.trim(),
    (lang === 'bn' ? product.medicineTypeBn || product.medicineType : product.medicineType) ? `   ${text.medicineCategory}: ${clean(lang === 'bn' ? product.medicineTypeBn || product.medicineType : product.medicineType)}` : '',
    product.customerNote ? `   ${text.customerNote}: ${clean(product.customerNote)}` : '',
    isMedicine({ product }) ? `   ${text.pharmacy}` : '',
    unitPrice === null ? `   ${text.confirmPrice}` : `   ${text.unitPrice}: ${money(unitPrice, lang)}`,
    lineTotal === null ? '' : `   ${text.itemTotal}: ${money(lineTotal, lang)}`,
  ].filter(Boolean).join('\n')).join('\n\n');

  return [
    text.title,
    '━━━━━━━━━━━━━━━━━━',
    text.customer,
    `${text.name}: ${name}`,
    `${text.phone}: +${normalizedPhone}`,
    `${text.address}: ${address}`,
    `${text.area}: ${clean(deliveryArea.name)}${clean(deliveryArea.unionName) ? ` · ${clean(deliveryArea.unionName)}` : ''}`,
    `${text.instructions}: ${instructions || text.none}`,
    '━━━━━━━━━━━━━━━━━━',
    text.details,
    `${text.shops}: ${vendors.join(', ') || text.partner}`,
    itemText,
    ...serviceGuidance,
    '━━━━━━━━━━━━━━━━━━',
    text.summary,
    `${text.subtotal}: ${subtotal === null ? text.priceTbd : money(subtotal, lang)}`,
    deliveryBreakdown,
    `${text.estimatedTotal}: ${subtotal === null ? text.totalAfterCheck : money(subtotal + deliveryFee, lang)}`,
    '━━━━━━━━━━━━━━━━━━',
    `${text.reference}: ${reference}`,
    `${text.date}: ${date} (${lang === 'bn' ? 'বাংলাদেশ সময়' : 'Bangladesh time'})`,
    '',
    text.requestOnly,
    text.send,
    text.thankYou,
    text.tagline,
  ].join('\n');
}

export function buildWhatsAppOrderUrl(rawBusinessNumber, message) {
  const number = clean(rawBusinessNumber).replace(/[\s+()-]/g, '');
  if (!/^8801[3-9]\d{8}$/.test(number)) throw new Error('WHATSAPP_NUMBER_NOT_CONFIGURED');
  const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  if (url.length > 7500) throw new Error('MESSAGE_TOO_LONG');
  return url;
}

export function createTemporaryOrderReference() {
  const random = globalThis.crypto?.randomUUID?.().replaceAll('-', '').slice(0, 8).toUpperCase();
  if (random) return `AB-WA-${random}`;
  return `AB-WA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}
