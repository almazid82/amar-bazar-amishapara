const MESSAGES = {
  bn: { title: '🛒 *আমার বাজার — নতুন অর্ডার*', customer: '👤 *ক্রেতার তথ্য*', details: '🍽️ *অর্ডারের বিবরণ*', subtotal: '💰 *সাবটোটাল*', knownSubtotal: '💰 *দাম জানা পণ্যের সাবটোটাল*', delivery: '🚚 *ডেলিভারি চার্জ*', toConfirm: 'নিশ্চিত করতে হবে', grandTotal: '🧾 *সবমোট*', knownTotal: 'এখন পর্যন্ত মোট (দাম জানা পণ্য + ডেলিভারি)', totalUnknown: 'দাম নিশ্চিত হলে জানানো হবে', finalTotalPending: 'দাম-অনিশ্চিত পণ্যের মূল্য নিশ্চিত হলে চূড়ান্ত মোট জানানো হবে', areaCharge: 'এলাকা ডেলিভারি', groceryWeightCharge: 'গ্রোসারি ওজন চার্জ', sourceCharge: 'একাধিক উৎসের অতিরিক্ত চার্জ', name: 'নাম', phone: 'মোবাইল', address: 'ঠিকানা', area: 'ডেলিভারির এলাকা', orderDate: 'অর্ডারের তারিখ', orderTime: 'অর্ডারের সময়', instructions: 'বিশেষ নির্দেশনা', itemPriceUnknown: 'দাম WhatsApp-এ নিশ্চিত হবে', thankYou: '❤️ আমার বাজার বেছে নেওয়ার জন্য ধন্যবাদ!', preOrder: 'প্রি-অর্ডার' },
  en: { title: '🛒 *Amar Bazar – New Order*', customer: '👤 *Customer Information*', details: '🍽️ *Order Details*', subtotal: '💰 *Subtotal*', knownSubtotal: '💰 *Known-price subtotal*', delivery: '🚚 *Delivery charge*', toConfirm: 'To be confirmed.', grandTotal: '🧾 *Grand total*', knownTotal: 'Known amount so far (priced items + delivery)', totalUnknown: 'To be confirmed after prices are checked', finalTotalPending: 'Final total will follow after unpriced items are confirmed', areaCharge: 'Area delivery', groceryWeightCharge: 'Grocery weight charge', sourceCharge: 'Multiple-source surcharge', name: 'Name', phone: 'Phone', address: 'Address', area: 'Delivery area', orderDate: 'Order date', orderTime: 'Order time', instructions: 'Instructions', itemPriceUnknown: 'Price to be confirmed on WhatsApp', thankYou: '❤️ Thank you for choosing Amar Bazar!', preOrder: 'Pre-order' },
};
const BDT = new Intl.NumberFormat('en-BD', { maximumFractionDigits: 2 });
const BN_NUMBERS = new Intl.NumberFormat('bn-BD', { maximumFractionDigits: 2 });
function clean(value) { const result=String(value ?? '').trim().replace(/\s+/g,' '); return /^(undefined|null|nan)$/i.test(result)?'':result; }
function money(value, locale) { const amount=Number(value); return Number.isFinite(amount) ? `৳${(locale==='bn'?BN_NUMBERS:BDT).format(amount)}` : ''; }
function quantity(value, locale) { const amount=Number(value); return Number.isFinite(amount) ? (locale==='bn'?BN_NUMBERS:BDT).format(amount) : ''; }
function localized(value, valueBn, lang) { return clean(lang==='bn' ? valueBn || value : value || valueBn); }
// A menu's unit describes one serving. The cart quantity counts ordered servings.
function comparisonKey(value) {
 return clean(value).toLowerCase().replace(/[″"”]/g,' inch').replace(/\b(pieces?|pcs?)\b/g,'pc').replace(/[^\p{L}\p{N}]+/gu,'');
}
function productTitle(name, variant) {
 if(!variant) return name;
 const key=comparisonKey(variant), existing=[...name.matchAll(/\(([^)]+)\)/g)].map(match=>comparisonKey(match[1]));
 if(existing.includes(key)||comparisonKey(name).endsWith(key)) return name;
 return `${name} (${variant})`;
}
function quantityUnit(unit, lang) {
 // Only measured quantities need a unit after the cart quantity.
 const value=clean(unit);
 if(/^(?:per\s+|প্রতি\s+)?(?:kg|kilograms?|কেজি|g|grams?|গ্রাম|lit(?:er|re)s?|l|লিটার|ml|মিলি(?:লিটার)?)$/i.test(value))
  return value.replace(/^(?:per\s+|প্রতি\s+)/i,'');
 return '';
}
function normalizeBangladeshMobile(raw) {
 const compact=clean(raw).replace(/[\s()-]/g,'');
 if (/^\+?8801[3-9]\d{8}$/.test(compact)) return compact.replace(/^\+/,'');
 if (/^01[3-9]\d{8}$/.test(compact)) return `88${compact}`;
 throw new Error('INVALID_PHONE');
}
export { normalizeBangladeshMobile };
export function buildWhatsAppOrderMessage({ customer, cart, products, deliveryArea, reference, locale='en', compact=false, deliveryCharge=null, areaDeliveryCharge=null, groceryDeliveryCharge=0, sourceDeliveryCharge=0 }) {
 const lang=locale==='bn'?'bn':'en', text=MESSAGES[lang];
 const orderInstant=new Date();
 const dateLocale=lang==='bn'?'bn-BD':'en-BD';
 const orderDate=new Intl.DateTimeFormat(dateLocale,{timeZone:'Asia/Dhaka',year:'numeric',month:'long',day:'numeric'}).format(orderInstant);
 const orderTime=new Intl.DateTimeFormat(dateLocale,{timeZone:'Asia/Dhaka',hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true}).format(orderInstant);
 const name=clean(customer?.name), phone=clean(customer?.phone), address=clean(customer?.address), instructions=clean(customer?.instructions), orderReference=clean(reference);
 if(!name) throw new Error('NAME_REQUIRED');
 if(!address) throw new Error('ADDRESS_REQUIRED');
 const normalizedPhone=normalizeBangladeshMobile(phone);
 if(!orderReference) throw new Error('ORDER_REFERENCE_REQUIRED');
 if(!Array.isArray(cart)||cart.length===0) throw new Error('CART_EMPTY');
 if(!Array.isArray(products)) throw new Error('PRODUCT_UNAVAILABLE');
 const lines=cart.map(row=>{
  const qty=Number(row?.qty); if(!Number.isFinite(qty)||qty<=0) throw new Error('INVALID_QUANTITY');
  const product=products.find(item=>String(item.id)===String(row.id)); if(!product) throw new Error('PRODUCT_UNAVAILABLE');
  const selectedVariant=clean(row.variantSize);
  const variant=selectedVariant?product.variants?.find(option=>clean(option.label)===selectedVariant||clean(option.labelBn)===selectedVariant):null;
  if(selectedVariant&&product.variants?.length&&!variant) throw new Error('PRODUCT_UNAVAILABLE');
  const rawPrice=variant?.price??product.price, unitPrice=product.customPrice?null:clean(rawPrice)?Number(rawPrice):NaN;
  if(unitPrice!==null&&(!Number.isFinite(unitPrice)||unitPrice<0)) throw new Error('PRODUCT_UNAVAILABLE');
  const productName=localized(product.name,product.nameBn,lang); if(!productName) throw new Error('PRODUCT_UNAVAILABLE');
  const variantName=localized(variant?.label,variant?.labelBn,lang); const unitLabel=product.customPrice?localized(variant?.quantityUnit||(variant?.brand?product.unit:variant?.label||product.unit),variant?.quantityUnitBn||(variant?.brand?product.unitBn:variant?.labelBn||product.unitBn),lang):localized(variant?.unit||product.unit,variant?.unitBn||product.unitBn,lang);
  const lineTotal=unitPrice===null?null:unitPrice*qty; if(lineTotal!==null&&!Number.isFinite(lineTotal)) throw new Error('PRODUCT_UNAVAILABLE');
  return {qty,unitPrice,productName,variantName,unitLabel,restaurant:Boolean(product.restaurant),shop:localized(product.shop,product.shopBn,lang),medicineType:localized(product.medicineType,product.medicineTypeBn,lang),customerNote:clean(product.customerNote),preOrderOnly:Boolean(product.preOrderOnly),lineTotal};
 });
 const priced=lines.filter(line=>line.lineTotal!==null), knownSubtotal=priced.reduce((sum,line)=>sum+line.lineTotal,0), hasUnpriced=priced.length!==lines.length;
 if(!Number.isFinite(knownSubtotal)) throw new Error('PRODUCT_UNAVAILABLE');
 const customerLines=[`${text.name}: ${name}`,`${text.phone}: +${normalizedPhone}`,address?`${text.address}: ${address}`:'',clean(deliveryArea?.name)?`${text.area}: ${localized(deliveryArea.name,deliveryArea.nameBn,lang)}${localized(deliveryArea.unionName,deliveryArea.unionNameBn,lang)?` · ${localized(deliveryArea.unionName,deliveryArea.unionNameBn,lang)}`:''}`:'',`${text.orderDate}: ${orderDate}`,`${text.orderTime}: ${orderTime}`,instructions?`${text.instructions}: ${instructions}`:''].filter(Boolean);
 const groups=new Map();
 for(const line of lines) {
  const key=line.shop||'';
  if(!groups.has(key)) groups.set(key,[]);
  groups.get(key).push(line);
 }
 const sections=[...groups].map(([shop,group])=>{
  const items=group.map(line=>{
   const measured=line.restaurant?'':quantityUnit(line.unitLabel,lang);
   const title=`• ${line.preOrderOnly?`${text.preOrder} · `:''}${productTitle(line.productName,line.variantName)} × ${quantity(line.qty,lang)}${measured?` ${measured}`:''}`;
   const price=line.unitPrice===null?text.itemPriceUnknown:line.qty===1?money(line.unitPrice,lang):`${money(line.unitPrice,lang)} × ${quantity(line.qty,lang)} = ${money(line.lineTotal,lang)}`;
   const extra=[line.medicineType,line.customerNote].filter(Boolean);
   return `${title} — ${price}${extra.length?` · ${extra.join(' · ')}`:''}`;
  });
  const heading=shop?`${lang==='bn'?'রেস্টুরেন্ট':'Restaurant'}: ${shop}`:'';
  const isRestaurant=group.some(line=>line.restaurant);
  const label=shop?(isRestaurant?heading:shop):'';
  return [label,items.join('\n')].filter(Boolean).join('\n\n');
 });
 const fee=Number(deliveryCharge),hasDeliveryCharge=deliveryCharge!==null&&deliveryCharge!==undefined&&Number.isFinite(fee)&&fee>=0;
 const feeLines=[`${text.delivery}: ${hasDeliveryCharge?money(fee,lang):text.toConfirm}`];
 const summary=hasUnpriced?(priced.length?`${text.knownSubtotal}: ${money(knownSubtotal,lang)}`:`${text.knownSubtotal}: ${text.totalUnknown}`):`${text.subtotal}: ${money(knownSubtotal,lang)}`;
 const totalLine=hasDeliveryCharge?(hasUnpriced?`${text.knownTotal}: ${money(knownSubtotal+fee,lang)}\n${text.finalTotalPending}`:`${text.grandTotal}: ${money(knownSubtotal+fee,lang)}`):`${text.grandTotal}: ${text.totalUnknown}`;
 return [text.title,`🆔 ${orderReference}`,`${text.customer}\n${customerLines.join('\n')}`,`━━━━━━━━━━━━━━\n\n${text.details}\n\n${sections.join('\n\n')}`,`━━━━━━━━━━━━━━\n\n${summary}\n${feeLines.join('\n')}\n${totalLine}`,text.thankYou].join('\n\n');
}
export function buildWhatsAppOrderUrl(rawBusinessNumber,message) {
 const number=clean(rawBusinessNumber).replace(/[\s+()-]/g,''); if(!/^8801[3-9]\d{8}$/.test(number)) throw new Error('WHATSAPP_NUMBER_NOT_CONFIGURED');
 const url=`https://wa.me/${number}?text=${encodeURIComponent(message)}`; if(url.length>7500) throw new Error('MESSAGE_TOO_LONG'); return url;
}
export function createTemporaryOrderReference() {
 const random=globalThis.crypto?.randomUUID?.().replaceAll('-','').slice(0,8).toUpperCase();
 if(random)return `AB-WA-${random}`; return `AB-WA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;
}
