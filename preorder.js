import { webConfig } from './web-config.js';
import { buildWhatsAppOrderUrl } from './whatsapp-order.js?v=food-images-20261218-v13';
import { language } from './localization.js?v=delivery-bilingual-v4';

const copy = {
  en: {
    eyebrow: 'PLAN A LITTLE AHEAD', title: 'Pre-Order & Custom Requests',
    tagline: 'Make Every Occasion Special. We’ll Take Care of the Rest.',
    intro: 'Request a cake, bouquet, special meal, gift hamper, or something unique. Amar Bazar will check with local suppliers and confirm the price and availability with you.',
    categories: {
      cakes: ['Cakes & Bakery', '🎂', 'Birthday, photo, theme and occasion cakes, plus bakery boxes.'],
      flowers: ['Flowers & Bouquets', '💐', 'Choose flowers, colors and a bouquet size for your occasion.'],
      food: ['Special Food Orders', '🍲', 'Ask us to source ingredients and arrange cooking for your gathering.'],
      gifts: ['Gift Hampers', '🎁', 'Build a personal gift package to match your occasion and budget.'],
      custom: ['Request Anything Special', '✦', 'Can’t find what you need? Describe it and we’ll see what we can arrange.']
    },
    start: 'Make a request', formTitle: 'Tell us what you need', removeRequest: 'Remove this request', customChoice: 'Write my own', customPlaceholder: 'Type your choice or exact amount', customChoiceLabel: 'Your custom choice',
    labels: {
      customerName: 'Your name *', phone: 'Mobile number *', deliveryDate: 'Required delivery date *', deliveryTime: 'Preferred delivery time',
      location: 'Delivery area / village *', address: 'Delivery address *', instructions: 'Additional instructions',
      cakeType: 'Cake type *', flavor: 'Cake flavor', size: 'Cake size (pounds)', design: 'Design preference', cakeMessage: 'Message on the cake', quantity: 'Quantity *', budget: 'Estimated budget range', reference: 'Reference image (optional)',
      flowerType: 'Bouquet type *', flowerPreference: 'Flower type preference', colors: 'Preferred colors', bouquetSize: 'Bouquet size', flowerQuantity: 'Quantity *', flowerBudget: 'Estimated budget range', cardMessage: 'Message for the card',
      foodType: 'Food or ingredient *', foodDetails: 'What would you like us to arrange? *', foodQuantity: 'Quantity *', cooking: 'Cooking / preparation preference', guests: 'Number of guests (optional)', foodBudget: 'Estimated budget range',
      giftType: 'Gift package type *', giftBudget: 'Estimated budget range', preferredItems: 'Preferred items in the package', recipient: 'Recipient name (optional)', giftMessage: 'Personalized message',
      customItem: 'What would you like? *', customDetails: 'Describe your requirements *', customQuantity: 'Quantity (if applicable)', customBudget: 'Estimated budget (optional)',
      photoReference: 'Reference image (optional)'
    },
    placeholders: {
      phone: '01XXXXXXXXX', location: 'e.g. Amishapara, Noagaon', address: 'House, road, landmark and directions',
      design: 'Colors, theme, or a short description', cakeMessage: 'e.g. Happy Birthday, Rafi', flowerPreference: 'e.g. roses, seasonal flowers', colors: 'e.g. red and white',
      cardMessage: 'Write a short greeting', foodDetails: 'Example: source four ducks, clean and cook them for a family gathering.', foodQuantity: 'e.g. 4 ducks, 2 kg, or 20 servings', cooking: 'Cooking style, spice level, preparation or sourcing needs',
      preferredItems: 'List any items you would like included', recipient: 'Name on the gift', giftMessage: 'A short note for the recipient', customItem: 'e.g. a rare ingredient or a local service', customDetails: 'Tell us the details, quality, timing or other preferences', customQuantity: 'e.g. 3 pieces or 5 kg',
      instructions: 'Anything else our team should know?'
    },
    options: {
      cakeType: ['Birthday cake', 'Customized photo cake', 'Anniversary cake', 'Theme cake', 'Chocolate cake', 'Bento cake', 'Cupcake box', 'Special occasion cake'],
      flavor: ['Chocolate', 'Vanilla', 'Red velvet', 'Black forest', 'Fruit', 'Other / discuss'],
      size: ['1 pound', '2 pounds', '3 pounds', '4 pounds', '5 pounds'],
      budget: ['Under ৳1,000', '৳1,000–৳2,000', '৳2,000–৳3,000', 'Above ৳3,000', 'Discuss with me'],
      flowerType: ['Birthday flower bouquet', 'Anniversary bouquet', 'Rose bouquet', 'Mixed flower bouquet', 'Premium flower arrangement', 'Special person bouquet', 'Customized floral gift'],
      bouquetSize: ['Small', 'Medium', 'Large', 'Premium / discuss'],
      flowerBudget: ['Under ৳500', '৳500–৳1,000', '৳1,000–৳2,000', 'Above ৳2,000', 'Discuss with me'],
      foodType: ['Duck meat / duck cooking order', 'Chicken cooking order', 'Beef special dish', 'Mutton special dish', 'Kacchi biryani', 'Morog polao', 'Beef kala bhuna', 'Special polao', 'Family food package', 'Request something special'],
      foodBudget: ['Under ৳1,000', '৳1,000–৳2,500', '৳2,500–৳5,000', 'Above ৳5,000', 'Discuss with me'],
      giftType: ['Birthday gift hamper', 'Chocolate gift box', 'Flower + cake combo', 'Personalized gift box', 'Anniversary gift package', 'Surprise gift package', 'Customized occasion hamper', 'Custom package'],
      giftBudget: ['Under ৳1,000', '৳1,000–৳2,000', '৳2,000–৳5,000', 'Above ৳5,000', 'Discuss with me']
    },
    selectPrompt: 'Choose an option', optional: 'Optional', requestButton: 'Review request & continue to WhatsApp',
    privacy: 'No fixed price is shown for custom requests. We’ll check supplier availability, preparation time and price before anything is confirmed.',
    workflowNote: 'This page prepares a WhatsApp draft; the request reaches Amar Bazar only after you press Send.',
    sentTitle: 'Your request draft is ready', sentBody: 'WhatsApp has not received the request yet. Review the message, attach your selected reference image if needed, and press Send. Our team can review it after it arrives.',
    requestId: 'Request ID', whatsappButton: 'Open WhatsApp message', copyButton: 'Copy message', copied: 'Message copied', copyFail: 'Copy the message below into WhatsApp.',
    referenceNote: 'The image stays on this device. After WhatsApp opens, attach it to the chat yourself.',
    dateHint: 'Supplier availability, price and delivery details are confirmed with you before the request becomes an order.',
    phoneError: 'Enter a valid Bangladesh mobile number (01XXXXXXXXX).', setupError: 'WhatsApp ordering is not configured yet. Please contact Amar Bazar directly.',
    header: 'AMAR BAZAR — PRE-ORDER REQUEST', customer: 'CUSTOMER', request: 'REQUEST DETAILS', delivery: 'DELIVERY DETAILS', none: 'Not provided',
    common: { customerName: 'Your name', phone: 'Mobile number', deliveryDate: 'Required date', deliveryTime: 'Preferred time', location: 'Area / village', address: 'Address', instructions: 'Additional instructions' }
  },
  bn: {
    eyebrow: 'আগে থেকে পরিকল্পনা করুন', title: 'প্রি-অর্ডার ও বিশেষ অনুরোধ',
    tagline: 'বিশেষ মুহূর্তের আয়োজন—বাকি দায়িত্ব আমাদের।',
    intro: 'কেক, ফুলের তোড়া, বিশেষ খাবার, উপহারের হ্যাম্পার বা অন্য কোনো পণ্যের অনুরোধ পাঠান। আমরা স্থানীয় সরবরাহকারীর সঙ্গে খোঁজ নিয়ে দাম ও পণ্য পাওয়া যাবে কি না জানাব।',
    categories: {
      cakes: ['কেক ও বেকারি', '🎂', 'জন্মদিন, ছবি, থিম বা বিশেষ দিনের কেক ও বেকারি বক্স।'],
      flowers: ['ফুল ও তোড়া', '💐', 'অনুষ্ঠান অনুযায়ী ফুল, রং ও তোড়ার আকার বেছে নিন।'],
      food: ['বিশেষ খাবারের অর্ডার', '🍲', 'অনুষ্ঠানের জন্য উপকরণ জোগাড় ও রান্নার অনুরোধ জানান।'],
      gifts: ['উপহারের হ্যাম্পার', '🎁', 'অনুষ্ঠান ও বাজেট অনুযায়ী উপহারের প্যাকেজ সাজান।'],
      custom: ['বিশেষ কিছু চাই?', '✦', 'তালিকায় নেই? কী দরকার লিখুন, আমরা ব্যবস্থা করা যায় কি না দেখব।']
    },
    start: 'অনুরোধ করুন', formTitle: 'আপনার প্রয়োজনটি জানান', removeRequest: 'এই অনুরোধটি বাদ দিন', customChoice: 'নিজের মতো লিখুন', customPlaceholder: 'নিজের পছন্দ বা নির্দিষ্ট পরিমাণ লিখুন', customChoiceLabel: 'আপনার নিজের পছন্দ',
    labels: {
      customerName: 'আপনার নাম *', phone: 'মোবাইল নম্বর *', deliveryDate: 'যে তারিখে লাগবে *', deliveryTime: 'পছন্দের সময়',
      location: 'ডেলিভারি এলাকা / গ্রাম *', address: 'ডেলিভারির ঠিকানা *', instructions: 'অতিরিক্ত নির্দেশনা',
      cakeType: 'কেকের ধরন *', flavor: 'কেকের ফ্লেভার', size: 'কেকের সাইজ (পাউন্ড)', design: 'ডিজাইন কেমন চান', cakeMessage: 'কেকের ওপরের লেখা', quantity: 'পরিমাণ *', budget: 'আনুমানিক বাজেট', reference: 'নমুনা ছবি (ঐচ্ছিক)',
      flowerType: 'তোড়ার ধরন *', flowerPreference: 'কোন ফুল পছন্দ', colors: 'পছন্দের রং', bouquetSize: 'তোড়ার আকার', flowerQuantity: 'পরিমাণ *', flowerBudget: 'আনুমানিক বাজেট', cardMessage: 'কার্ডে যে বার্তা লিখবেন',
      foodType: 'খাবার বা উপকরণ *', foodDetails: 'কী ব্যবস্থা করতে হবে? *', foodQuantity: 'পরিমাণ *', cooking: 'রান্না / প্রস্তুতির পছন্দ', guests: 'অতিথির সংখ্যা (ঐচ্ছিক)', foodBudget: 'আনুমানিক বাজেট',
      giftType: 'উপহারের প্যাকেজ *', giftBudget: 'আনুমানিক বাজেট', preferredItems: 'প্যাকেজে কী কী চান', recipient: 'যাকে উপহার দেবেন (ঐচ্ছিক)', giftMessage: 'ব্যক্তিগত বার্তা',
      customItem: 'আপনি কী চান? *', customDetails: 'প্রয়োজনের বিবরণ *', customQuantity: 'পরিমাণ (প্রযোজ্য হলে)', customBudget: 'আনুমানিক বাজেট (ঐচ্ছিক)',
      photoReference: 'নমুনা ছবি (ঐচ্ছিক)'
    },
    placeholders: {
      phone: '01XXXXXXXXX', location: 'যেমন: আমিশাপাড়া, নোয়াগাঁও', address: 'বাড়ি, রাস্তা, কাছের চেনা জায়গা ও দিকনির্দেশ',
      design: 'রং, থিম বা ছোট করে বর্ণনা করুন', cakeMessage: 'যেমন: শুভ জন্মদিন, রাফি', flowerPreference: 'যেমন: গোলাপ বা মৌসুমি ফুল', colors: 'যেমন: লাল ও সাদা',
      cardMessage: 'ছোট করে শুভেচ্ছা লিখুন', foodDetails: 'যেমন: পারিবারিক অনুষ্ঠানের জন্য ৪টি হাঁস কিনে পরিষ্কার করে রান্না করে দিন।', foodQuantity: 'যেমন: ৪টি হাঁস, ২ কেজি বা ২০ জনের খাবার', cooking: 'রান্নার ধরন, ঝাল, প্রস্তুতি বা উপকরণ জোগাড়ের কথা লিখুন',
      preferredItems: 'প্যাকেজে কী কী রাখতে চান লিখুন', recipient: 'উপহার কার নামে', giftMessage: 'উপহারগ্রহীতার জন্য ছোট বার্তা', customItem: 'যেমন: বিরল কোনো উপকরণ বা স্থানীয় সেবা', customDetails: 'পণ্য, মান, সময় বা অন্য পছন্দের কথা লিখুন', customQuantity: 'যেমন: ৩টি বা ৫ কেজি',
      instructions: 'আমাদের আর কিছু জানানো দরকার?'
    },
    options: {
      cakeType: ['জন্মদিনের কেক', 'ছবিসহ কাস্টম কেক', 'বার্ষিকীর কেক', 'থিম কেক', 'চকলেট কেক', 'বেন্টো কেক', 'কাপকেক বক্স', 'বিশেষ দিনের কেক'],
      flavor: ['চকলেট', 'ভ্যানিলা', 'রেড ভেলভেট', 'ব্ল্যাক ফরেস্ট', 'ফ্রুট', 'অন্য / আলোচনা করুন'],
      size: ['১ পাউন্ড', '২ পাউন্ড', '৩ পাউন্ড', '৪ পাউন্ড', '৫ পাউন্ড'],
      budget: ['৳১,০০০-এর কম', '৳১,০০০–৳২,০০০', '৳২,০০০–৳৩,০০০', '৳৩,০০০-এর বেশি', 'আলোচনা করতে চাই'],
      flowerType: ['জন্মদিনের ফুলের তোড়া', 'বার্ষিকীর তোড়া', 'গোলাপের তোড়া', 'মিশ্র ফুলের তোড়া', 'প্রিমিয়াম ফুলের সাজ', 'প্রিয়জনের জন্য তোড়া', 'কাস্টম ফুলের উপহার'],
      bouquetSize: ['ছোট', 'মাঝারি', 'বড়', 'প্রিমিয়াম / আলোচনা করুন'],
      flowerBudget: ['৳৫০০-এর কম', '৳৫০০–৳১,০০০', '৳১,০০০–৳২,০০০', '৳২,০০০-এর বেশি', 'আলোচনা করতে চাই'],
      foodType: ['হাঁসের মাংস / হাঁস রান্না', 'মুরগির রান্না', 'গরুর বিশেষ পদ', 'খাসির বিশেষ পদ', 'কাচ্চি বিরিয়ানি', 'মোরগ পোলাও', 'গরুর কালা ভুনা', 'বিশেষ পোলাও', 'পারিবারিক খাবারের প্যাকেজ', 'বিশেষ কিছু চাই'],
      foodBudget: ['৳১,০০০-এর কম', '৳১,০০০–৳২,৫০০', '৳২,৫০০–৳৫,০০০', '৳৫,০০০-এর বেশি', 'আলোচনা করতে চাই'],
      giftType: ['জন্মদিনের উপহারের হ্যাম্পার', 'চকলেট গিফট বক্স', 'ফুল ও কেকের কম্বো', 'কাস্টম উপহারের বক্স', 'বার্ষিকীর উপহার প্যাকেজ', 'সারপ্রাইজ উপহার প্যাকেজ', 'বিশেষ দিনের হ্যাম্পার', 'নিজের মতো প্যাকেজ'],
      giftBudget: ['৳১,০০০-এর কম', '৳১,০০০–৳২,০০০', '৳২,০০০–৳৫,০০০', '৳৫,০০০-এর বেশি', 'আলোচনা করতে চাই']
    },
    selectPrompt: 'একটি বেছে নিন', optional: 'ঐচ্ছিক', requestButton: 'অনুরোধ দেখে WhatsApp-এ যান',
    privacy: 'বিশেষ অনুরোধের নির্দিষ্ট দাম দেখানো হয় না। অর্ডার নিশ্চিত করার আগে সরবরাহকারী, প্রস্তুতির সময় ও দাম আপনার সঙ্গে মিলিয়ে নেওয়া হবে।',
    workflowNote: 'এই পেজে অনুরোধটি সংরক্ষণ হয় না। WhatsApp বার্তা তৈরি হবে; আপনি Send চাপলেই আমাদের কাছে পৌঁছাবে।',
    sentTitle: 'অনুরোধের বার্তা তৈরি হয়েছে', sentBody: 'WhatsApp-এ বার্তাটি এখনো পৌঁছায়নি। বার্তাটি দেখে, দরকার হলে নমুনা ছবিটি যুক্ত করে Send চাপুন। বার্তা পাওয়ার পরেই আমাদের দল অনুরোধটি দেখতে পারবে।',
    requestId: 'অনুরোধ নম্বর', whatsappButton: 'WhatsApp বার্তা খুলুন', copyButton: 'বার্তা কপি করুন', copied: 'বার্তা কপি হয়েছে', copyFail: 'নিচের বার্তাটি কপি করে WhatsApp-এ পাঠান।',
    referenceNote: 'ছবিটি এই ডিভাইসেই থাকবে। WhatsApp খুললে নিজে থেকে চ্যাটে ছবিটি যুক্ত করুন।',
    dateHint: 'অনুরোধ অর্ডার হওয়ার আগে সরবরাহকারী, দাম ও ডেলিভারির তথ্য আপনার সঙ্গে নিশ্চিত করা হবে।',
    phoneError: 'বাংলাদেশের সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)।', setupError: 'WhatsApp অর্ডার সেটআপ করা নেই। সরাসরি আমার বাজারে যোগাযোগ করুন।',
    header: 'আমার বাজার — প্রি-অর্ডারের অনুরোধ', customer: 'ক্রেতার তথ্য', request: 'অনুরোধের বিবরণ', delivery: 'ডেলিভারির তথ্য', none: 'দেওয়া হয়নি',
    common: { customerName: 'নাম', phone: 'মোবাইল নম্বর', deliveryDate: 'যে তারিখে লাগবে', deliveryTime: 'পছন্দের সময়', location: 'এলাকা / গ্রাম', address: 'ঠিকানা', instructions: 'অতিরিক্ত নির্দেশনা' }
  }
};

const schema = {
  cakes: [
    ['cakeType','select',true],['flavor','select'],['size','select'],['design','textarea'],['cakeMessage','text'],['quantity','number',true,'1'],['budget','select'],['reference','file']
  ],
  flowers: [
    ['flowerType','select',true],['flowerPreference','text'],['colors','text'],['bouquetSize','select'],['flowerQuantity','number',true,'1'],['flowerBudget','select'],['cardMessage','textarea']
  ],
  food: [
    ['foodType','select',true],['foodDetails','textarea',true],['foodQuantity','text',true],['cooking','textarea'],['guests','number'],['foodBudget','select']
  ],
  gifts: [
    ['giftType','select',true],['giftBudget','select'],['preferredItems','textarea'],['recipient','text'],['giftMessage','textarea']
  ],
  custom: [
    ['customItem','text',true],['customDetails','textarea',true],['customQuantity','text'],['customBudget','text'],['photoReference','file']
  ]
};

let selectedCategory = '';
let formValues = {};
let selectedFile = null;
let preparedRequest = null;
const root = () => document.querySelector('#preorder');
const locale = () => copy[language() === 'bn' ? 'bn' : 'en'];
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

function optionsFor(fieldId) {
  const english = copy.en.options[fieldId] || [];
  const translated = locale().options[fieldId] || english;
  return english.map((value,index) => ({ en:value, label:translated[index] || value }));
}
function fieldMarkup([id,type,required=false,min]) {
  const labels = locale().labels;
  const label = labels[id] || labels.photoReference;
  const value = formValues[id] ?? '';
  const full = type === 'textarea' || type === 'file' || ['foodDetails','design','preferredItems','customDetails'].includes(id) ? ' full-width' : '';
  const requiredAttr = required ? ' required' : '';
  const fieldId = `preorder-${id}`;
  let input = '';
  if (type === 'select') {
    const optionNames = optionsFor(id);
    const selectedValue = value;
    const customName = `${id}Custom`;
    const customValue = formValues[customName] ?? '';
    const customActive = selectedValue === '__custom__';
    input = `<select id="${fieldId}" name="${id}" data-custom-choice${requiredAttr}><option value="">${escapeHtml(locale().selectPrompt)}</option>${optionNames.map(option => { const optionValue = typeof option === 'string' ? option : option.en; const optionLabel = typeof option === 'string' ? option : option.label; return `<option value="${escapeHtml(optionValue)}"${selectedValue===optionValue?' selected':''}>${escapeHtml(optionLabel)}</option>`; }).join('')}<option value="__custom__"${customActive?' selected':''}>${escapeHtml(id==='size'?(language()==='bn'?'নিজের পছন্দের পাউন্ড':'Enter custom pounds'):locale().customChoice)}</option></select><input class="preorder-custom-choice" ${id==='size'?'type="number" min="0.1" step="any" inputmode="decimal"':'type="text"'} name="${customName}" value="${escapeHtml(customValue)}" placeholder="${escapeHtml(locale().customPlaceholder)}" aria-label="${escapeHtml(locale().customChoiceLabel)}: ${escapeHtml(label.replace(/\s*\*$/, ''))}"${customActive?'':' hidden'}${customActive?' required':''} maxlength="300">`;
  } else if (type === 'textarea') {
    input = `<textarea id="${fieldId}" name="${id}" maxlength="1200" placeholder="${escapeHtml(locale().placeholders[id] || '')}"${requiredAttr}>${escapeHtml(value)}</textarea>`;
  } else if (type === 'file') {
    input = `<input id="${fieldId}" name="${id}" type="file" accept="image/*"${requiredAttr}>${selectedFile?.name?`<small class="preorder-file-name">${escapeHtml(selectedFile.name)}</small>`:''}<small class="preorder-field-hint">${escapeHtml(locale().referenceNote)}</small>`;
  } else {
    const attrs = type === 'number' ? ` min="${min || '1'}" step="1"` : type === 'tel' ? ' inputmode="tel" autocomplete="tel" pattern="(01[3-9][0-9]{8}|\\+?8801[3-9][0-9]{8})" maxlength="14"' : type === 'date' ? ` min="${new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Dhaka'})}"` : type === 'time' ? '' : ' maxlength="180"';
    input = `<input id="${fieldId}" name="${id}" type="${type}"${attrs} value="${escapeHtml(value)}" placeholder="${escapeHtml(locale().placeholders[id] || '')}"${requiredAttr}>`;
  }
  return `<div class="preorder-field${full}"><label for="${fieldId}">${escapeHtml(label)}</label>${input}</div>`;
}

function makeForm() {
  const text = locale();
  const category = text.categories[selectedCategory];
  if (!category) return '';
  const common = [
    ['customerName','text',true],['phone','tel',true],['deliveryDate','date',true],['deliveryTime','time'],
    ['location','text',true],['address','textarea',true],['instructions','textarea']
  ];
  const fields = [...(schema[selectedCategory] || []), ...common];
  const names = fields.map(field => field[0]);
  const commonNames = common.map(field => field[0]);
  const customLabels = { deliveryDate: text.labels.deliveryDate, deliveryTime: text.labels.deliveryTime };
  const markup = fields.map(field => fieldMarkup(field)).join('');
  const result = preparedRequest ? `<div class="preorder-result" role="status"><span class="section-kicker">${escapeHtml(text.requestId)}</span><strong class="preorder-id">${escapeHtml(preparedRequest.id)}</strong><h3>${escapeHtml(text.sentTitle)}</h3><p>${escapeHtml(text.sentBody)}</p>${preparedRequest.fileName?`<p class="preorder-attachment-note">${escapeHtml(text.referenceNote)}</p>`:''}<a class="button primary full" href="${escapeHtml(preparedRequest.url || '#')}" ${preparedRequest.url?'target="_blank" rel="noopener noreferrer"':'aria-disabled="true"'}>${escapeHtml(text.whatsappButton)} <span>↗</span></a>${preparedRequest.url?'':`<p class="form-error">${escapeHtml(text.setupError)}</p>`}<button class="button ghost full preorder-copy" type="button" data-copy-preorder>${escapeHtml(text.copyButton)}</button><textarea class="preorder-message-copy" readonly aria-label="${escapeHtml(text.header)}">${escapeHtml(preparedRequest.message)}</textarea></div>` : '';
  return `<div class="preorder-form-panel"><div class="preorder-form-heading"><div><span class="section-kicker">${escapeHtml(category[0])}</span><h3>${escapeHtml(text.formTitle)}</h3><p>${escapeHtml(text.dateHint)}</p></div><button class="preorder-remove-button" type="button" data-remove-preorder>${escapeHtml(text.removeRequest)} <span aria-hidden="true">×</span></button></div><form id="preorderForm" class="preorder-form"><div class="preorder-form-grid">${markup}</div><p class="preorder-note">${escapeHtml(text.privacy)}<br><b>${escapeHtml(text.workflowNote)}</b></p><div id="preorderError" aria-live="polite"></div><button class="button primary full" type="submit">${escapeHtml(text.requestButton)} <span>↗</span></button></form>${result}</div>`;
}

function render() {
  const host = root();
  if (!host) return;
  const text = locale();
  const categoryImages = {
    cakes:[['assets/products/photos/preorder-cakes-v1.jpg','Chocolate celebration cake'],['assets/products/photos/preorder-bakery-v1.jpg','Cupcakes and bakery treats']],
    flowers:[['assets/products/photos/preorder-flowers-v1.jpg','Red and white rose bouquet'],['assets/products/photos/preorder-flowers-seasonal-v1.jpg','Seasonal mixed flower bouquet']],
    food:[['assets/products/photos/preorder-bangladeshi-shagorana-v1.jpg','Bangladeshi Shagorana ceremonial food platter'],['assets/products/photos/preorder-bangladeshi-feast-v1.jpg','Bangladeshi family feast platter']],
    gifts:[['assets/products/photos/preorder-chocolate-hamper-v1.jpg','Chocolate and rose gift hamper'],['assets/products/photos/preorder-chocolate-hamper-v2.jpg','Chocolate gift box']],
    custom:[['assets/products/photos/preorder-couple-gift-v1.jpg','Gift hamper for a couple'],['assets/products/photos/preorder-mother-gift-v1.jpg','Gift hamper for mother']]
  };
  const categoryCards = Object.entries(text.categories).map(([id,[name,icon,description]]) => `<button class="preorder-category-card${selectedCategory===id?' active':''}" type="button" data-preorder-kind="${id}" aria-pressed="${selectedCategory===id}">${categoryImages[id]?`<span class="preorder-category-gallery">${categoryImages[id].map(([src,alt])=>`<img src="${src}" alt="${escapeHtml(alt)}" loading="lazy">`).join('')}</span>`:''}<span class="preorder-category-icon" aria-hidden="true">${icon}</span><strong>${escapeHtml(name)}</strong><small>${escapeHtml(description)}</small><span class="preorder-card-link">${escapeHtml(text.start)} <b>↗</b></span></button>`).join('');
  host.innerHTML = `<div class="shell"><div class="preorder-intro"><span class="section-kicker">${escapeHtml(text.eyebrow)}</span><h2 id="preorderTitle">${escapeHtml(text.title)}</h2><h3>${escapeHtml(text.tagline)}</h3><p>${escapeHtml(text.intro)}</p></div><div class="preorder-category-grid">${categoryCards}</div><div id="preorderFormHost">${makeForm()}</div></div>`;
}

function requestReference() {
  const now = new Date();
  const date = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dhaka',year:'2-digit',month:'2-digit',day:'2-digit'}).format(now).replaceAll('-','');
  let suffix = '';
  try { suffix = [...crypto.getRandomValues(new Uint8Array(5))].map(value => value.toString(36)).join('').slice(0,7).toUpperCase(); }
  catch { suffix = Math.random().toString(36).slice(2,9).toUpperCase(); }
  return `AB-PO-${date}-${suffix}`;
}

function translatedSelectedValue(id, value) {
  const allOptions = Object.keys(copy.en.options).flatMap(key => optionsFor(key));
  return allOptions.find(option => option.en === value)?.label || value;
}

function createMessage(data, id) {
  const text = locale();
  const category = text.categories[selectedCategory][0];
  const fieldDefs = schema[selectedCategory] || [];
  const details = fieldDefs.map(([key]) => {
    if (key === 'reference' || key === 'photoReference') return selectedFile?.name ? `${text.labels[key] || text.labels.photoReference}: ${selectedFile.name}` : '';
    let value = String(data.get(key) || '').trim();
    if (value === '__custom__') {
      value = String(data.get(`${key}Custom`) || '').trim();
      if (key === 'size' && value) value += language() === 'bn' ? ' পাউন্ড' : (Number(value) === 1 ? ' pound' : ' pounds');
    }
    if (!value) return '';
    const label = text.labels[key] || key;
    return `${label.replace(/\s*\*$/, '')}: ${translatedSelectedValue(key, value)}`;
  }).filter(Boolean);
  const general = ['customerName','phone'].map(key=>`${text.common[key]}: ${String(data.get(key)||'').trim()}`);
  const delivery = ['deliveryDate','deliveryTime','location','address','instructions'].map(key=>{
    const value = String(data.get(key)||'').trim();
    return value ? `${text.common[key]}: ${value}` : '';
  }).filter(Boolean);
  return [text.header, `Request ID: ${id}`, '', text.customer, ...general, '', text.request, `Category: ${category}`, ...details, '', text.delivery, ...delivery, '', text.privacy].join('\n');
}

function submitRequest(form) {
  const text = locale();
  const data = new FormData(form);
  const phone = String(data.get('phone') || '').replace(/[\s()-]/g,'');
  if (!/^\+?8801[3-9]\d{8}$/.test(phone) && !/^01[3-9]\d{8}$/.test(phone)) {
    const error = document.querySelector('#preorderError');
    if (error) error.innerHTML = `<p class="form-error">${escapeHtml(text.phoneError)}</p>`;
    return;
  }
  const id = requestReference();
  const message = createMessage(data,id);
  let url = '';
  try { url = buildWhatsAppOrderUrl(webConfig.whatsappBusinessNumber,message); }
  catch { url = ''; }
  preparedRequest = { id, message, url, fileName:selectedFile?.name || '' };
  const host = document.querySelector('#preorderFormHost');
  if (host) host.innerHTML = makeForm();
}

export function initPreorder() {
  const host = root();
  if (!host) return;
  render();
  host.addEventListener('click', async event => {
    if (event.target.closest('[data-remove-preorder]')) {
      selectedCategory = '';
      formValues = {};
      selectedFile = null;
      preparedRequest = null;
      render();
      return;
    }
    const categoryButton = event.target.closest('[data-preorder-kind]');
    if (categoryButton) {
      const nextCategory = categoryButton.dataset.preorderKind;
      selectedCategory = selectedCategory === nextCategory ? '' : nextCategory;
      formValues = {};
      selectedFile = null;
      preparedRequest = null;
      render();
      if (selectedCategory) document.querySelector('#preorderForm')?.scrollIntoView({behavior:'smooth',block:'start'});
      return;
    }
    if (event.target.closest('[data-copy-preorder]')) {
      const message = preparedRequest?.message || '';
      const button = event.target.closest('[data-copy-preorder]');
      try { await navigator.clipboard.writeText(message); if (button) button.textContent = locale().copied; }
      catch { document.querySelector('.preorder-message-copy')?.select(); if (button) button.textContent = locale().copyFail; }
      return;
    }
  });
  host.addEventListener('input', event => {
    const field = event.target;
    if (!field.name) return;
    if (field.type === 'file') {
      selectedFile = field.files?.[0] || null;
      formValues[field.name] = selectedFile?.name || '';
    } else formValues[field.name] = field.value;
  });
  host.addEventListener('change', event => {
    const field = event.target;
    if (field.matches('[data-custom-choice]')) {
      const customInput = field.parentElement.querySelector('.preorder-custom-choice');
      const active = field.value === '__custom__';
      if (customInput) { customInput.hidden = !active; customInput.required = active; if (!active) customInput.value = ''; if (active) customInput.focus(); }
      if (!active) formValues[customInput?.name || `${field.name}Custom`] = '';
    }
    if (!field.name) return;
    if (field.type === 'file') {
      selectedFile = field.files?.[0] || null;
      formValues[field.name] = selectedFile?.name || '';
    } else formValues[field.name] = field.value;
  });
  host.addEventListener('submit', event => {
    if (event.target.id !== 'preorderForm') return;
    event.preventDefault();
    if (!event.target.reportValidity()) return;
    const form = event.target;
    form.querySelector('button[type="submit"]')?.setAttribute('disabled','');
    submitRequest(form);
  });
  window.addEventListener('amar-language-change', () => render());
}
