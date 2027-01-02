import * as backend from './web-backend.js';
import { webConfig } from './web-config.js';
import { getDhakaClock, isRestaurantOrderingOpen, isRestaurantPreorderWindow, secondsUntilRestaurantDaytime, formatRestaurantCountdown } from './restaurant-availability.js?v=overnight-preorder-v3';
import { buildWhatsAppOrderMessage, buildWhatsAppOrderUrl, createTemporaryOrderReference } from './whatsapp-order.js?v=delivery-single-v3';
import { restaurantPartners, restaurantProducts } from './restaurant-catalog.js?v=dhanshiri-afternoon-v10';
import { ayojonMenuProducts, ayojonPartner } from './ayojon-catalog.js?v=food-images-20261218-v13';
import { halfTimeMenu, halfTimePartner } from './halftime-catalog.js?v=half-time-offer-3day-countdown-v2';
import { foodsHubMenu, foodsHubPartner } from './foods-hub-catalog.js?v=food-images-20261218-v13';
import { foodiGoodiMenu, foodiGoodiPartner } from './foodigoodi-catalog.js?v=alfaham-kabsa-v4';
import { amarBazarGroceryMenu } from './amar-bazar-grocery-catalog.js?v=market-slider-20261218-v6';
import { localDeliveryAreas, deliveryUnions, deliveryUnionForName } from './delivery-areas.js?v=delivery-unions-20261218-v2';
import { liveBakeryMenu, liveBakeryPartner } from './live-bakery-catalog.js?v=market-slider-20261218-v4';
import { t, translatedProductName, language, setLanguage } from './localization.js?v=product-notes-bengali-20270101-v2';
import { initMedicineUpload } from './medicine-upload.js?v=medicine-share-v2';
import { initPreorder } from './preorder.js?v=cake-pounds-v3';
Object.assign(restaurantPartners, ayojonPartner);
Object.assign(restaurantPartners, halfTimePartner);
Object.assign(restaurantPartners, foodsHubPartner, foodiGoodiPartner);
Object.assign(restaurantPartners, liveBakeryPartner);
restaurantPartners['Foodi Goodi'].logo='assets/products/photos/restaurants/foodi-goodi-supplied-v1.jpg';
restaurantPartners['Foods Hub'].logo='assets/products/photos/restaurants/foods-hub-supplied-v1.jpg';
const WA_LINK = webConfig.whatsappSupportLink;
const PHONE = webConfig.supportPhone;
let whatsappDraftFingerprint = '';
let whatsappDraftReference = '';
let whatsappOrderIdempotencyKey = '';
let whatsappRequestFingerprint = '';
let backendSettings = null;
let catalogReady = false;
let catalogError = '';
let otpRequestedFor = '';
let orderIdempotencyKey = sessionStorage.getItem('amarOrderRequestKey') || '';
let categories = [
  { id:'all', name:'Everything', icon:'✳' }, { id:'restaurants', name:'Restaurants', icon:'🍽' }, { id:'sweets', name:'Sweets', icon:'🍬' },
  { id:'groceries', name:'Groceries', icon:'▤' }, { id:'medicines', name:'Medicine', icon:'＋' }, { id:'preorder', name:'Pre-Order', icon:'✦' }, { id:'food', name:'Food', icon:'◒' }, { id:'snacks', name:'Snacks', icon:'◉' },
  { id:'drinks', name:'Drinks', icon:'◒' }, { id:'rice', name:'Rice & grains', icon:'▥' },
  { id:'oil', name:'Cooking oil', icon:'◍' }, { id:'spices', name:'Spices', icon:'✣' },
  { id:'daily', name:'Daily needs', icon:'⌂' }
];
// Union-specific area lists and fee amounts supplied by the owner.
let deliveryAreas = [...localDeliveryAreas];
// Demonstration-only catalog. Replace these illustrative records with owner-confirmed products before launch.
let products = [];
// Replaces the old Half Time menu wholesale with the latest owner-supplied list.
products.push(...halfTimeMenu);
products.push(...restaurantProducts);
products.push(...ayojonMenuProducts);
products.push(...foodsHubMenu);
products.push(...foodiGoodiMenu);
products.push(...amarBazarGroceryMenu);
products.push(...liveBakeryMenu);
products.push(...readJSON('amarMedicineRequests', []));
const state={category:'all',search:'',selectedRestaurant:null,cart:readJSON('amarCart',[]).filter(row=>products.some(product=>product.id===row.id)),orders:[],activeOrder:null,expandedShops:new Set(),variantSelections:{},variantGroupSelections:{},quantitySelections:{}};
const $=s=>document.querySelector(s); const $$=s=>[...document.querySelectorAll(s)];
function productPhotoMarkup(product,alt,detail=false){const image=product.image||`assets/products/photos/${product.symbol==='veg'?'vegetables':product.symbol}.jpg`;if(image.startsWith('sprite:')){const [,file,indexText]=image.split(':');const index=Number(indexText)||0;const x=(index%4)*100/3,y=Math.floor(index/4)*100/3;return `<div class="product-sprite${detail?' product-detail-sprite':''}" role="img" aria-label="${escapeHTML(alt)}" style="--sprite-image:url('${escapeHTML(`assets/products/photos/${file}.jpg`)}');--sprite-x:${x}%;--sprite-y:${y}%"></div>`}return `<img${detail?' class="product-detail-image"':''} src="${escapeHTML(image)}" alt="${escapeHTML(alt)}"${detail?'':' loading="lazy"'}/>`}
function readJSON(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}}
function optionsForVariantGroup(product,group,selections){if(!group.optionsBySelection)return group.options||[];const [dependency,choices]=Object.entries(group.optionsBySelection)[0]||[];return choices?.[selections?.[dependency]]||[]}
function resolveVariantGroupSelections(product){const saved=state.variantGroupSelections[product.id]||{},resolved={};for(const group of product.variantGroups||[]){const options=optionsForVariantGroup(product,group,resolved);const candidate=saved[group.id];resolved[group.id]=options.some(option=>option.value===candidate)?candidate:options[0]?.value}return resolved}
function save(){localStorage.setItem('amarCart',JSON.stringify(state.cart))}
function money(n){return '৳'+Number(n||0).toLocaleString(language()==='bn'?'bn-BD':'en-BD')}
function configureContactLinks(){document.querySelectorAll('[data-whatsapp-support]').forEach(link=>{if(WA_LINK)link.href=WA_LINK;else{link.href='#support';link.setAttribute('aria-disabled','true')}});document.querySelectorAll('[data-support-phone]').forEach(link=>{if(PHONE)link.href=`tel:${PHONE}`;else{link.href='#support';link.setAttribute('aria-disabled','true')}})}
function icon(name){const paths={rice:'<path d="M7 20c0-5 2-9 5-14 3 5 5 9 5 14M8 15h8M9 11h6M10 7h4"/><path d="M5 20h14"/>',lentil:'<ellipse cx="12" cy="12" rx="8" ry="6"/><path d="M5 11c4-2 10-2 14 1M7 15c3-2 8-2 11 0"/>',oil:'<path d="M9 3h6v3l2 2v13H7V8l2-2V3Z"/><path d="M7 11h10M10 3v3"/>',spice:'<path d="M12 3c1 5 7 7 7 12a7 7 0 0 1-14 0c0-5 5-8 7-12Z"/><path d="M9 16c.5 1.5 1.5 2 3 2"/>',snack:'<path d="M5 8h14l-2 12H7L5 8Z"/><path d="M8 8c0-3 2-5 4-5s4 2 4 5M9 12h.1M14 14h.1"/>',tea:'<path d="M5 8h12v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8ZM17 10h2a2 2 0 1 1 0 4h-2"/><path d="M8 4c-1 1 1 2 0 3M12 3c-1 1 1 2 0 3"/>',veg:'<path d="M12 20V9M12 12C7 12 5 9 5 6c4 0 7 2 7 6ZM12 10c0-4 3-7 7-7 0 4-2 7-7 7Z"/><path d="M5 20h14"/>',meal:'<path d="M4 13a8 8 0 0 0 16 0H4ZM6 10h12M8 7c0-2 1-3 2-4M13 7c0-2 1-3 2-4"/>',plus:'<path d="M12 5v14M5 12h14"/>',cart:'<path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.5L22 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',default:'<path d="M4 7h16v13H4zM8 7V4h8v3M8 12h8"/>'};return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.default}</svg>`}
function categoryIconMarkup(id){const icons={restaurants:'<path d="M3 10h18M5 10V6h14v4M5 10v10h14V10M9 20v-6h6v6M3 6l2-3h14l2 3"/>',groceries:'<path d="M4 8h16l-1.5 12h-13L4 8ZM8 8l4-5 4 5M9 12v4M12 12v4M15 12v4"/>',medicines:'<rect x="4" y="7" width="16" height="10" rx="5" transform="rotate(-35 12 12)"/><path d="m7 15 10-6M12 10v4M10 12h4"/>',preorder:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h3M8 17h7"/>',food:'<path d="M4 12h16M6 12a6 6 0 0 0 12 0M12 6v2M3 20h18"/>',snacks:'<path d="M5 8h14l-2 12H7L5 8ZM8 8c0-3 2-5 4-5s4 2 4 5"/>',drinks:'<path d="M8 3h8l-1 18H9L8 3ZM8 8h8M10 5h4"/>',rice:'<path d="M7 20c0-5 2-9 5-14 3 5 5 9 5 14M8 15h8M5 20h14"/>',oil:'<path d="M9 3h6v3l2 2v13H7V8l2-2V3Z"/><path d="M7 11h10"/>',spices:'<path d="M12 3c1 5 7 7 7 12a7 7 0 0 1-14 0c0-5 5-8 7-12Z"/><path d="M9 16c.5 1.5 1.5 2 3 2"/>',daily:'<path d="m3 11 9-8 9 8M5 10v10h14V10M9 20v-6h6v6"/>',sweets:'<path d="M4 8h16v8l-8 5-8-5V8Z"/><path d="m4 8 8 5 8-5M4 16l-3 2m19-2 3 2M9 10h.01M15 10h.01"/>'};return `<svg class="category-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[id]||icons.food}</svg>`}
function renderCategories(){ $$('[data-market-category]').forEach(link=>{const active=link.dataset.marketCategory===state.category;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')}); $('#categories').innerHTML=categories.map(c=>`<button class="category-chip ${state.category===c.id?'active':''} ${c.id==='preorder'?'preorder-category-chip':''}" type="button" data-category="${c.id}"><span class="category-icon-wrap">${categoryIconMarkup(c.id)}</span>${t(c.name)}</button>`).join('');$$('[data-category]').forEach(b=>b.onclick=()=>{state.category=b.dataset.category;state.selectedRestaurant=null;if(['restaurants','drinks','rice','daily','preorder','sweets'].includes(state.category)){state.search='';$('#searchInput').value=''}marketCarouselOverride='';if(state.category==='medicines'&&$('#medicineName'))$('#medicineName').value=state.search;renderCategories();renderProducts();if(state.category==='medicines')requestAnimationFrame(()=>{const field=$('#medicineName');field?.scrollIntoView({behavior:'smooth',block:'center'});field?.focus({preventScroll:true})})});renderDrawerCategories() }
function renderDrawerCategories(){const host=$('#drawerCategories');if(!host)return;host.innerHTML=categories.map(c=>`<button class="drawer-category-link ${state.category===c.id?'active':''}" type="button" data-drawer-category="${c.id}"><span class="category-icon-wrap">${categoryIconMarkup(c.id)}</span><span>${t(c.name)}</span><b aria-hidden="true">›</b></button>`).join('');host.querySelectorAll('[data-drawer-category]').forEach(button=>button.onclick=()=>{selectedShopMenu=null;shopMenuReturn=null;state.category=button.dataset.drawerCategory;state.selectedRestaurant=null;state.search='';$('#searchInput').value='';marketCarouselOverride='';if(state.category==='medicines'&&$('#medicineName'))$('#medicineName').value='';renderCategories();renderProducts();closeCategoryMenu();requestAnimationFrame(()=>{if(state.category!=='medicines'){scrollToMarketStart();return}const target=document.querySelector('#medicineName');target?.scrollIntoView({behavior:'smooth',block:state.category==='medicines'?'center':'start'});if(state.category==='medicines')target?.focus({preventScroll:true})})}) }
function openCategoryMenu(){const drawer=$('#categoryDrawer'),backdrop=$('#menuBackdrop');if(!drawer||!backdrop)return;renderDrawerCategories();backdrop.hidden=false;requestAnimationFrame(()=>{drawer.classList.add('open');backdrop.classList.add('visible')});drawer.setAttribute('aria-hidden','false');$('#menuOpen')?.setAttribute('aria-expanded','true');document.body.classList.add('menu-open')}
function closeCategoryMenu(){const drawer=$('#categoryDrawer'),backdrop=$('#menuBackdrop');if(!drawer||!backdrop)return;drawer.classList.remove('open');backdrop.classList.remove('visible');drawer.setAttribute('aria-hidden','true');$('#menuOpen')?.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open');setTimeout(()=>{if(!backdrop.classList.contains('visible'))backdrop.hidden=true},220)}
function refreshPreorderTeaser(){const bn=language()==='bn',kicker=$('#preorderTeaserKicker'),title=$('#preorderTeaserTitle'),body=$('#preorderTeaserText'),link=$('#preorderTeaserLink');if(!kicker||!title||!body||!link)return;kicker.textContent=bn?'আগে থেকে পরিকল্পনা করুন':'PLAN A LITTLE AHEAD';title.innerHTML=bn?'আগে থেকে অর্ডার দিন, <em>দিনটিকে করুন বিশেষ।</em>':'Make it special <em>with a pre-order.</em>';body.textContent=bn?'কেক, ফুল, বিশেষ খাবার ও উপহার—প্রিয়জনের জন্য আগেই অর্ডার করুন।':'Order cakes, flowers, special food and gifts for the people you love.';link.innerHTML=`${bn?'আগাম অর্ডার খুলুন':'Open Pre-Order'} <span>↗</span>`}
let marketCarouselCategory='',marketCarouselIndex=0,marketCarouselTimer=null,marketCarouselOverride='';
const medicineSlides=[
  {titleBn:'ডাক্তার দেখান, প্রেসক্রিপশন নিন',titleEn:'See a doctor and get a prescription',descriptionBn:'ডাক্তারের পরামর্শে প্রেসক্রিপশন তৈরি হয়—প্রয়োজনীয় ওষুধের তালিকা সেখান থেকেই শুরু।',descriptionEn:'A doctor writes the prescription, setting out the medicine the patient needs.',captionBn:'ডাক্তারের প্রেসক্রিপশন',captionEn:'Doctor’s prescription',image:'assets/market/medicine-doctor-village.png',action:'medicine'},
  {titleBn:'প্রেসক্রিপশনের ছবি পাঠান',titleEn:'Send a photo of the prescription',descriptionBn:'কাস্টমার প্রেসক্রিপশনের ছবি তুলে আমার বাজারে পাঠান। ফার্মেসি নাম, শক্তি ও পরিমাণ যাচাই করে।',descriptionEn:'The customer sends a clear prescription photo; the pharmacy checks the medicine, strength and quantity.',captionBn:'ছবি তুলে অনুরোধ পাঠান',captionEn:'Share a prescription photo',image:'assets/medicine/prescription-share.png',action:'medicine-photo'},
  {titleBn:'আমিশাপাড়া সেন্ট্রাল হসপিটাল',titleEn:'Amishapara Central Hospital',descriptionBn:'আমিশাপাড়া, সোনাইমুড়ীতে হাসপাতাল। জরুরি চিকিৎসার জন্য যাওয়ার আগে ফোন করে সেবা ও প্রাপ্যতা নিশ্চিত করুন।',descriptionEn:'Hospital in Amishapara, Sonaimuri. Call ahead to confirm services and availability for urgent care.',captionBn:'হাসপাতালের ঠিকানা ও ফোন',captionEn:'Hospital address and phone',image:'https://lh3.googleusercontent.com/grass-cs/AL4_8WgeUD_TbC3jtM65baPtnU6MgFcFBJyZp-YZ8psKARUa9OEGgAOULL8ys9P4BgboY2zg6fMKuekOKFm1eytfN1wxGIrVVl8g-vCZ7ZZCh5gZGNQakYyDeNob6CVOqO_5R0HrzLc=w408-h544-k-no',action:'hospital'},
  {titleBn:'ফার্মেসি থেকে আপনার দরজায়',titleEn:'From the pharmacy to your door',descriptionBn:'ফার্মেসি ওষুধ প্রস্তুত করে, সবুজ পোশাকের রাইডার তা আপনার হাতে পৌঁছে দেয়।',descriptionEn:'The pharmacy prepares the order and a green-uniform rider brings it to the customer.',captionBn:'আমার বাজার মেডিসিন',captionEn:'Amar Bazar Medicine',image:'assets/market/medicine-service-story.png',action:'medicine'}
];
const preorderSlides=[
  {"titleBn":"কেক ও বেকারি আগেই অর্ডার করুন","titleEn":"Order cakes and bakery treats ahead","descriptionBn":"বেকারিতে পছন্দের কেক যত্ন করে প্যাক করছেন কর্মী। আগাম অনুরোধ দিন বিশেষ দিনের জন্য।","descriptionEn":"The bakery carefully packs your chosen cake. Request it ahead for a special day.","captionBn":"কেক ও বেকারি","captionEn":"Cakes & bakery","image":"assets/market/preorder-story-cake-v1.jpg","action":"preorder"},
  {"titleBn":"প্রিয়জনের জন্য ফুলের তোড়া","titleEn":"A bouquet for someone special","descriptionBn":"বিদেশ থেকে অর্ডার দিন। আমরা যত্নে ফুল সংগ্রহ করি, রাইডার তা আপনার প্রিয়জনের হাতে পৌঁছে দেন।","descriptionEn":"Order from abroad. We carefully collect your flowers, and our rider delivers them to your loved ones.","captionBn":"ফুলের তোড়া","captionEn":"Flower bouquets","image":"assets/market/preorder-story-journey-v3.jpg","action":"preorder"},
  {"titleBn":"বিশেষ দিনের খাবার আগেই বুক করুন","titleEn":"Plan a special meal","descriptionBn":"রেস্টুরেন্টে প্রস্তুত বিশেষ খাবার সবুজ রাইডার সংগ্রহ করে আপনার ঠিকানায় পৌঁছে দেন।","descriptionEn":"Our green-uniform rider collects your special meal from the restaurant and brings it to your door.","captionBn":"বিশেষ খাবার","captionEn":"Special meals","image":"assets/market/preorder-story-food-v1.jpg","action":"preorder"},
  {"titleBn":"উপহার হ্যাম্পারে আনন্দ পাঠান","titleEn":"Send a gift hamper","descriptionBn":"সাজানো উপহার হ্যাম্পার আগেই অনুরোধ করুন। সবুজ রাইডার পৌঁছে দেবেন প্রিয়জনের হাতে।","descriptionEn":"Request a curated gift hamper ahead and our green-uniform rider brings it to your loved one.","captionBn":"গিফট হ্যাম্পার","captionEn":"Gift hampers","image":"assets/market/preorder-story-hamper-v1.jpg","action":"preorder"},
  {"titleBn":"বিশেষ কিছু চাই? আগেই জানান","titleEn":"Something special in mind?","descriptionBn":"দূর থেকে পরিবারের জন্য বিশেষ উপহারের অনুরোধ দিন। আমার বাজার সংগ্রহ করে পৌঁছে দেওয়ার ব্যবস্থা করবে।","descriptionEn":"Request a special gift for family from afar. Amar Bazar will help arrange collection and delivery.","captionBn":"বিশেষ উপহার","captionEn":"Special gifts","image":"assets/market/preorder-story-special-v1.jpg","action":"preorder"}
];
const superShopSlide={storyCategory:'super-shop',titleBn:'আমার বাজার সুপার শপে অর্ডার শুরু',titleEn:'Amar Bazar Super Shop is open',descriptionBn:'এখন থেকে আমার বাজার সুপার শপে নিত্যপ্রয়োজনীয় ও পছন্দের পণ্য অর্ডার করুন—সাশ্রয়ী মূল্যে, আপনার দোরগোড়ায়।',descriptionEn:'Order everyday essentials and your favourites from Amar Bazar Super Shop at affordable prices, delivered to your door.',captionBn:'আমার বাজার সুপার শপ · এখন খোলা',captionEn:'Amar Bazar Super Shop · Now open',image:'assets/market/amar-bazar-super-shop-open-v1.jpg',action:'groceries'};
const groceryStorySlides=[superShopSlide,
  {"storyCategory":"groceries","titleBn":"রান্নার মাঝেই গ্যাস শেষ?","titleEn":"Gas finished while cooking?","descriptionBn":"গ্যাস শেষ হলে সিলিন্ডার অর্ডার দিন। আমাদের রাইডার দোকান থেকে সংগ্রহ করে আপনার ঠিকানায় পৌঁছে দেবেন।","descriptionEn":"Order a replacement cylinder. Our rider collects it from the shop and brings it to your address.","captionBn":"গ্যাস সিলিন্ডার","captionEn":"Gas cylinder","image":"assets/market/grocery-story-cylinder-v2.jpg","action":"groceries"},
  {"storyCategory":"groceries","titleBn":"চালের বস্তা দরকার?","titleEn":"Need a sack of rice?","descriptionBn":"চাল ফুরিয়ে গেলে পছন্দের বস্তা বেছে নিন। দোকানে প্যাক করা চাল রাইডার সংগ্রহ করে পৌঁছে দেন।","descriptionEn":"Choose a sack when your rice runs low. Our rider collects it from the shop and delivers it.","captionBn":"চালের বস্তা","captionEn":"Rice sack","image":"assets/market/grocery-story-rice-v2.jpg","action":"groceries"},
  {"storyCategory":"groceries","titleBn":"রান্নার জন্য মুরগি চাই?","titleEn":"Need chicken for cooking?","descriptionBn":"মুরগি অর্ডার করুন। দোকান থেকে সিল করা প্যাকেট সংগ্রহ করে রাইডার আপনার ঘরে পৌঁছে দেন।","descriptionEn":"Order chicken for your meal. The rider collects the sealed package and brings it to your door.","captionBn":"মুরগি","captionEn":"Chicken","image":"assets/market/grocery-story-chicken-v2.jpg","action":"groceries"},
  {"storyCategory":"groceries","titleBn":"তাজা মাছের বাজার ঘরে","titleEn":"Fresh fish to your door","descriptionBn":"মাছ বেছে অর্ডার দিন। মাছের দোকান থেকে প্যাকেট সংগ্রহ করে রাইডার আপনার ঠিকানায় পৌঁছে দেন।","descriptionEn":"Choose your fish. Our rider collects the packed fish from the market and delivers it to your address.","captionBn":"মাছ","captionEn":"Fish","image":"assets/market/grocery-story-fish-v2.jpg","action":"groceries"},
  {"storyCategory":"groceries","titleBn":"হঠাৎ সবজি ফুরিয়ে গেছে?","titleEn":"Run out of vegetables?","descriptionBn":"রান্নার সবজি শেষ হলে অর্ডার দিন। স্থানীয় দোকান থেকে তাজা সবজি সংগ্রহ করে রাইডার পৌঁছে দেন।","descriptionEn":"If you run out of vegetables, order from the local shop. Our rider collects the fresh produce and delivers it.","captionBn":"তাজা সবজি","captionEn":"Fresh vegetables","image":"assets/market/grocery-story-vegetables-v2.jpg","action":"groceries"}
];
const amarBazarTeamSlide={storyCategory:'team',titleBn:'আমিশাপাড়ার গর্ব, আমার বাজারের টিম',titleEn:'Amar Bazar, built by local talent',descriptionBn:'প্রযুক্তি, ব্যবসা, কৌশল ও দৈনন্দিন পরিচালনায়—এই চার তরুণের নিরলস কাজেই এগিয়ে যাচ্ছে আমার বাজার।',descriptionEn:'Four young local leaders bring technology, business, strategy and daily operations together to move Amar Bazar forward.',captionBn:'আমাদের টিম',captionEn:'Meet the team',action:'team',teamMembers:[
 {image:'assets/team/shamsul-al-mazid.jpg',nameBn:'শামসুল আল মাজিদ',nameEn:'Shamsul Al Mazid',roleBn:'প্রযুক্তি ও ওয়েবসাইট',roleEn:'Technology & website'},
 {image:'assets/team/fojla-rabby.jpg',nameBn:'ফজলে রাব্বি',nameEn:'Fojla Rabby',roleBn:'ব্যবসা ও ডিজিটাল কার্যক্রম',roleEn:'Business & digital operations'},
 {image:'assets/team/yeasin-arafat.jpg',nameBn:'ইয়াসিন আরাফাত',nameEn:'Yeasin Arafat',roleBn:'কৌশলগত পরামর্শ',roleEn:'Strategy & advice'},
 {image:'assets/team/fakhrul-islam.jpg',nameBn:'ফখরুল ইসলাম',nameEn:'Fakhrul Islam',roleBn:'দৈনন্দিন পরিচালনা',roleEn:'Daily operations'}
]};
function timedPromoSlides(){
  const slides=[];
  if(isDhakaCampaignActive('2026-12-31','2027-01-06')){
    const product=products.find(item=>item.id==='ayojon-10');
    if(product)slides.push({...productCarouselSlide(product),storyCategory:'restaurants',image:'assets/market/ayojon-anniversary-offer-2027.jpg',titleBn:'আয়োজনের ৫ বছর পূর্তি',titleEn:'Ayojon’s 5th Anniversary',descriptionBn:'আয়োজনের সব পণ্যে ১০% ছাড় · ৩১ ডিসেম্বর ২০২৬ থেকে ৬ জানুয়ারি ২০২৭।',descriptionEn:'10% off all Ayojon items · Dec 31, 2026 to Jan 6, 2027.',captionBn:'আয়োজনের ৫ বছর পূর্তি · ১০% ছাড়',captionEn:'Ayojon 5th Anniversary · 10% off',action:'restaurants',offerKey:'ayojon'});
  }
  if(isDhakaCampaignActive('2026-12-31','2027-01-03')){
    slides.push({storyCategory:'restaurants',titleBn:'হাফ টাইমের নববর্ষ কম্বো',titleEn:'Half Time New Year Combo',descriptionBn:'২টি মিট বক্স + ২টি বার্গার + ২টি চিকেন ফ্রাই · কম্বো মূল্য ৳৪৯০ · ১–৩ জানুয়ারি ২০২৭।',descriptionEn:'2 Meat Boxes + 2 Burgers + 2 Chicken Fry · Combo price ৳490 · Jan 1–3, 2027.',captionBn:'নববর্ষ কম্বো · ৳৪৯০',captionEn:'New Year Combo · ৳490',image:'assets/market/half-time-new-year-combo-2027-v2.jpg',action:'restaurants',offerKey:'halftime'});
  }
  return slides;
}
function marketStorySlides(){
  return[
    {storyCategory:'new-year',titleBn:'শুভ নববর্ষ ২০২৭',titleEn:'Happy New Year 2027',descriptionBn:'আমার বাজারের পক্ষ থেকে সবাইকে নতুন বছরের আন্তরিক শুভেচ্ছা।',descriptionEn:'Warm New Year wishes to everyone from Amar Bazar.',captionBn:'আমার বাজারের শুভেচ্ছা',captionEn:'Greetings from Amar Bazar',image:'assets/market/new-year-team-family-2027.jpg',action:'home'},
    superShopSlide,
    amarBazarTeamSlide,
    ...timedPromoSlides(),
    {storyCategory:'restaurants',titleBn:'রেস্টুরেন্টের খাবার পৌঁছে যায় আপনার ঘরে',titleEn:'Restaurant meals delivered to your home',descriptionBn:'পছন্দের খাবার, রেস্টুরেন্ট থেকে সরাসরি আপনার দরজায়।',descriptionEn:'Your favourite restaurant meal, delivered right to your door.',captionBn:'আমার বাজার রেস্টুরেন্ট ডেলিভারি',captionEn:'Amar Bazar restaurant delivery',image:'assets/market/restaurant-delivery-story.png',action:'restaurants'},
    ...groceryStorySlides,
    medicineSlides[3],
    ...preorderSlides
  ];
}
function restaurantStorySlidesBase(){return [
  {"storyCategory":"restaurants","titleBn":"বাচ্চাদের পছন্দের পিৎজা","titleEn":"Pizza for the family","descriptionBn":"বাচ্চারা অভিভাবকের সঙ্গে পিৎজা বেছে অর্ডার করে। রেস্টুরেন্টে তৈরি হলে সবুজ রাইডার ঘরে পৌঁছে দেন।","descriptionEn":"Children choose pizza with a parent. The restaurant prepares it and our green-uniform rider delivers it home.","captionBn":"পিৎজা","captionEn":"Pizza","image":"assets/market/restaurant-story-pizza-v2.jpg","action":"restaurants"},
  {"storyCategory":"restaurants","titleBn":"মচমচে ফ্রাইড চিকেন","titleEn":"Crispy fried chicken","descriptionBn":"ফ্রাইড চিকেন অর্ডার দিন। রেস্টুরেন্ট যত্নে প্যাক করে, রাইডার তা পরিবারের কাছে পৌঁছে দেন।","descriptionEn":"Order crispy fried chicken. The restaurant packs it and our rider brings it to the family.","captionBn":"ফ্রাইড চিকেন","captionEn":"Fried chicken","image":"assets/market/restaurant-story-fried-chicken-v2.jpg","action":"restaurants"},
  {"storyCategory":"restaurants","titleBn":"বিশেষ দিনের কাচ্চি","titleEn":"Kacchi for special days","descriptionBn":"কাচ্চির অর্ডার রেস্টুরেন্ট প্রস্তুত করে। রাইডার সংগ্রহ করে আপনার বাড়িতে পৌঁছে দেন।","descriptionEn":"The restaurant prepares your kacchi order. Our rider collects it and delivers it to your home.","captionBn":"কাচ্চি","captionEn":"Kacchi","image":"assets/market/restaurant-story-kacchi-v2.jpg","action":"restaurants"},
  {"storyCategory":"restaurants","titleBn":"পরিবারের জন্য ফুচকা","titleEn":"Fuchka to share","descriptionBn":"ফুচকা ও তেঁতুলের পানি আলাদা প্যাক করে রেস্টুরেন্ট। রাইডার তা আপনার ঠিকানায় পৌঁছে দেন।","descriptionEn":"The shop packs fuchka and tamarind water separately. Our rider brings them to your door.","captionBn":"ফুচকা","captionEn":"Fuchka","image":"assets/market/restaurant-story-fuchka-v2.jpg","action":"restaurants"},
  {"storyCategory":"restaurants","titleBn":"কেক ও বেকারির আনন্দ","titleEn":"Cakes and bakery treats","descriptionBn":"বিশেষ দিনের কেক বা বেকারি খাবার বেছে নিন। বেকারি থেকে রাইডার সংগ্রহ করে সাবধানে পৌঁছে দেন।","descriptionEn":"Choose a cake or bakery treat for a special day. Our rider collects the carefully packed order.","captionBn":"বেকারি","captionEn":"Bakery","image":"assets/market/restaurant-story-bakery-v2.jpg","action":"restaurants"},
  {"storyCategory":"restaurants","titleBn":"ধোঁয়া ওঠা কাবাবের স্বাদ","titleEn":"Freshly grilled kebab","descriptionBn":"কাবাব অর্ডার দিলে রেস্টুরেন্ট গ্রিল করে প্যাক করে। সবুজ রাইডার তা আপনার ঘরে পৌঁছে দেন।","descriptionEn":"The restaurant grills and packs your kebab. Our green-uniform rider delivers it to your door.","captionBn":"কাবাব","captionEn":"Kebab","image":"assets/market/restaurant-story-kebab-v2.jpg","action":"restaurants"}
]}
function restaurantStorySlides(){return [...timedPromoSlides(),...restaurantStorySlidesBase()]}
function productCampaignCopy(product){
  const details=`${product.name} ${product.menuCategory||''} ${product.shop}`.toLowerCase();
  if(product.shop==='Amar Bazar Grocery'){
    if(/rice|চাল/.test(details))return{descriptionBn:'চালের পছন্দ—কেজি বা বস্তা, যেভাবে সুবিধা বেছে নিন।',descriptionEn:'Choose rice by the kilogram or by the sack, whichever suits you.'};
    if(/oil|তেল/.test(details))return{descriptionBn:'কত লিটার লাগবে লিখুন, পছন্দের ব্র্যান্ডটিও বেছে নিন।',descriptionEn:'Enter the litres you need and choose your preferred brand.'};
    if(/gas|গ্যাস/.test(details))return{descriptionBn:'গ্যাস সিলিন্ডার লাগবে? এক্সচেঞ্জের অনুরোধ পাঠান।',descriptionEn:'Need an LPG cylinder? Send us an exchange request.'};
    if(/chicken|মুরগি|চিকেন/.test(details))return{descriptionBn:'রান্নার জন্য মুরগি চাই? পরিমাণ লিখে তালিকায় রাখুন।',descriptionEn:'Need chicken for cooking? Choose the amount for your list.'};
    if(/drink|cola|pepsi|mojo|পানীয়|কোক|পেপসি/.test(details))return{descriptionBn:'পছন্দের পানীয়টিও বাজারের তালিকায় যোগ করুন।',descriptionEn:'Add your favorite drink to the grocery list too.'};
    return{descriptionBn:'বাজারের তালিকায় যোগ করতে ছবিতে চাপ দিন।',descriptionEn:'Tap the picture to add this to your market list.'};
  }
  const copy=[
    [/kacchi|biryani|khichuri|khichuri|কাচ্চি|বিরিয়ানি|খিচুড়ি/,'কাচ্চির ঘ্রাণে মন বলে—আজ একটু জমিয়ে খাই!','That biryani aroma is your sign to make mealtime special.'],
    [/pizza|পিৎজা/,'চিজি কামড়ে আড্ডার মুড অন!','Make the hangout better with a cheesy bite.'],
    [/burger|বার্গার/,'এক কামড় বার্গার, মুখে হাসি ডাবল!','One burger bite, double the smile.'],
    [/momo|মোমো/,'মোমো ডাকছে—ডিপিং সস নিয়ে হাজির?','The momos are calling. Bring your favorite dip!'],
    [/shawarma|শর্মা|শাওয়ারমা/,'রোল খুলুন—শর্মার মজাটা ভাগ করে নিন!','Unwrap a shawarma roll and make snack time fun.'],
    [/seafood|coral|fish|crab|তেলাপিয়া|মাছ/,'সমুদ্রের স্বাদে আজকের প্লেটটা জমুক!','Bring a little seaside flavor to the table.'],
    [/al-faham|al didash|al-laham|arabian|খাবসা/,'আরবীয় স্বাদের আয়োজন—চলুন, প্লেট সাজাই!','Arabian flavors make room for a feast.'],
    [/meat ?box|meatbox|মিট বক্স/,'এক বক্সে মজার মজার কামড়—প্রথমটা কার?','A box full of tasty bites. Who gets the first one?'],
    [/sizz|সিজলিং/,'সিজলিং প্লেটের ঝাঁঝে খাবারের মুড জমে!','Let that sizzling plate set the mood for dinner.'],
    [/soup|সুপ/,'এক বাটি গরম স্যুপে আরামটা জমে যাক!','Settle in with a warm, comforting bowl of soup.'],
    [/wing|crispy|strips|fried chicken|chicken|চিকেন/,'চিকেনের মচমচে কামড়ে আড্ডা জমে!','Crispy chicken bites make snack time more fun.'],
    [/pasta|noodle|chowmein|নুডলস|পাস্তা/,'নুডলস-পাস্তার মজায় বাটি হোক খালি!','A bowl of noodles or pasta is always a good idea.'],
    [/fried rice|rice|pulao|polao|ভাত|পোলাও/,'ভাতের সঙ্গে পছন্দের পদ—প্লেটটা হোক জমজমাট!','Pair your favorite dish with rice and make a meal of it.'],
    [/salad|সালাদ/,'রঙিন সালাদে প্লেটে আসুক ফ্রেশ মুড!','Add a fresh, colorful lift to your meal.'],
    [/lassi|juice|coffee|shake|drink|লাচ্ছি|জুস|কফি/,'চুমুক দিন—পছন্দের পানীয়ে মুডটা হোক ফুরফুরে!','Take a sip and give your day a refreshing lift.'],
    [/fuchka|chotpoti|bhelpuri|jhalmuri|ফুচকা|চটপটি|ঝালমুড়ি/,'টক-ঝাল-মজার ডাক—স্ট্রিট ফুডের আড্ডা জমুক!','Tangy, spicy, and fun—let the street-food mood begin.'],
    [/bread|bun|cake|pastry|bakery|pauruti|pauroti|পাউরুটি|কেক/,'বেকারির মিষ্টি স্বাদে চায়ের আড্ডা জমুক!','Make tea time sweeter with a bakery favorite.']
  ];
  const match=copy.find(([pattern])=>pattern.test(details));
  return match?{descriptionBn:match[1],descriptionEn:match[2]}:{descriptionBn:'পছন্দের পদটি দেখে মেনু খুলুন—ক্ষুধার সঙ্গে আপস কেন?',descriptionEn:'Open the menu and pick your favorite. Why compromise with hunger?'};
}
function productCarouselSlide(product){return{product,title:translatedProductName(product),...productCampaignCopy(product),caption:t(product.shop)}}
const carouselShopOrder=['Ayojon Restaurant','Ayojon Sweets','Bornali Mishti Bipani','Bhai Bondhu Dewti Mishtanna Bhandar & Confectionery','Half Time Cafe','Foods Hub','Royal Restaurant & Kebab Ghor','Live Pizza','Hungry Hunt','Dhaka Kacchi Bhai','Kacchi Ghor','Haji Biryani','Foodi Goodi','Tripti Fuchka, Chotpoti House & Jhalmuri','Mayer Doya Chotpoti & Fuchka House','Dhanshiri Hotel & Restaurant','Live Bakery'];
const featuredRestaurantIds=['ayojon-52','halftime-updated-new-year-combo-offer','halftime-updated-fried-chicken','foods-hub-classic-steam-momos','dhaka-kacchi-bhai-1','kacchi-ghor-1','haji-biryani-1','foodi-goodi-al-faham'];
const restaurantFeaturedPhotoOverrides={'foods-hub-classic-steam-momos':'assets/products/photos/restaurants/foods-hub-classic-steam-momos-v1.jpg','dhaka-kacchi-bhai-1':'assets/products/photos/restaurants/dhaka-kacchi-bhai-kacchi-v1.jpg','kacchi-ghor-1':'assets/products/photos/restaurants/kacchi-ghor-kacchi-v1.jpg','haji-biryani-1':'assets/products/photos/restaurants/haji-biryani-kacchi-egg-v1.jpg','foodi-goodi-al-faham':'assets/products/photos/restaurants/foodi-goodi-al-faham-kabsa-v2.jpg'};
function featuredRestaurantSlides(){
  const shops=[...new Set(products.filter(p=>p.restaurant&&p.category!=='medicine-request').map(p=>p.shop))].sort((a,b)=>(carouselShopOrder.indexOf(a)<0?999:carouselShopOrder.indexOf(a))-(carouselShopOrder.indexOf(b)<0?999:carouselShopOrder.indexOf(b)));
  return shops.map(shop=>{
    const items=products.filter(p=>p.restaurant&&p.shop===shop&&p.category!=='medicine-request');
    const pinned=items.find(product=>featuredRestaurantIds.includes(product.id));
    const available=items.filter(isProductAvailableNow);
    const preferred=available.filter(p=>p.featured).sort((a,b)=>(a.featuredRank??999)-(b.featuredRank??999));
    return(pinned&&isProductAvailableNow(pinned)?pinned:null)||preferred[0]||available[0]||pinned||items[0];
  }).filter(Boolean).map(product=>{const slide=productCarouselSlide(product);if(restaurantFeaturedPhotoOverrides[product.id])slide.image=restaurantFeaturedPhotoOverrides[product.id];return slide});
}
const groceryCarouselProductIds=['amar-bazar-grocery-miniket-rice','amar-bazar-grocery-lpg-gas-cylinder','amar-bazar-grocery-chicken-whole','amar-bazar-grocery-rui-fish','amar-bazar-grocery-seasonal-vegetables','amar-bazar-grocery-coca-cola','amar-bazar-grocery-soybean-oil','amar-bazar-grocery-masoor-dal','amar-bazar-grocery-potato','amar-bazar-grocery-eggs','amar-bazar-grocery-bottled-water','amar-bazar-grocery-biscuits','amar-bazar-grocery-pepsi','amar-bazar-grocery-mojo','amar-bazar-grocery-sprite'];
function featuredGrocerySlides(){const selected=groceryCarouselProductIds.map(id=>products.find(product=>product.id===id)).filter(Boolean),used=new Set(selected.map(product=>product.id)),rest=products.filter(product=>product.shop==='Amar Bazar Grocery'&&product.category!=='medicine-request'&&!used.has(product.id)).sort((a,b)=>(a.featuredRank??999)-(b.featuredRank??999));return[...selected,...rest].slice(0,15).map(productCarouselSlide)}
const featuredDrinkIds=['amar-bazar-grocery-bottled-water','amar-bazar-grocery-coca-cola','amar-bazar-grocery-pepsi','amar-bazar-grocery-mojo','amar-bazar-grocery-sprite','amar-bazar-grocery-mountain-dew','dhanshiri-hotel-restaurant-5','foodi-goodi-oporajita-tea','foods-hub-fresh-lemonade-juice','foodi-goodi-regular-coffee'];
const drinkMenuWords=/\b(?:drink|beverage|juice|lassi|lacchi|shake|milkshake|coffee|tea|water|cola|pepsi|mojo|sprite|mountain dew|lemonade|mojito|ghawha|oporajita|borhani|faluda|falooda|soda)\b|পানীয়|পানীয়|শরবত|জুস|লাচ্ছি|লাচি|কফি|চা|পানি/i;
function isDrinkProduct(product){
  const menu=product.menuCategory||'',name=`${product.name||''} ${product.nameBn||''}`;
  if(product.category==='drinks'||menu==='Drinks & Beverages')return true;
  if(product.shop==='Amar Bazar Grocery'&&menu==='Tea, Drinks & Snacks')return drinkMenuWords.test(name);
  return drinkMenuWords.test(`${name} ${menu}`);
}
function featuredDrinkSlides(){const selected=featuredDrinkIds.map(id=>products.find(product=>product.id===id)).filter(product=>product&&isDrinkProduct(product)),used=new Set(selected.map(product=>product.id)),rest=products.filter(product=>isDrinkProduct(product)&&!used.has(product.id)).sort((a,b)=>(a.featuredRank??999)-(b.featuredRank??999));return[...selected,...rest].map(productCarouselSlide)}
function featuredMarketProductSlides(){const selected=[...featuredGrocerySlides().slice(0,6),...featuredRestaurantSlides().slice(0,4),...featuredSnackSlides().slice(0,2),...featuredDrinkSlides().slice(0,2),products.find(product=>product.id==='live-bakery-fruit-cake-large')].filter(Boolean),seen=new Set();return selected.filter(product=>!seen.has(product.id)&&seen.add(product.id)).map(productCarouselSlide)}
const snackMenuWords=/snack|starter|appetizer|momo|fuchka|chotpoti|jhalmuri|bhelpuri|fries?|wings?|roll|patty|patties|bun|bakarkhani|paratha|shawarma|burger|sandwich|popcorn|puff|pastry|meat\s?box|meatbox|naga\s?mix/i;
function isSnackProduct(product){const shop=product.shop||'',detail=`${product.name||''} ${product.menuCategory||''}`;return product.category==='snacks'||shop==='Live Bakery'||(shop==='Tripti Fuchka, Chotpoti House & Jhalmuri'||shop==='Mayer Doya Chotpoti & Fuchka House')||(shop===DHANSHIRI_SHOP&&Boolean(product.serviceWindow))||(product.restaurant&&snackMenuWords.test(detail))}
const featuredSnackIds=['halftime-updated-spicy-chicken','halftime-updated-regular-nachos','halftime-updated-special-nachos','foods-hub-naga-mix-meatbox','halftime-updated-bbq-wings-6-pcs-','halftime-updated-crispy-wings-6-pcs-'];
function featuredSnackSlides(){const selected=featuredSnackIds.map(id=>products.find(product=>product.id===id)).filter(Boolean),used=new Set(selected.map(product=>product.id)),rest=products.filter(product=>isSnackProduct(product)&&!used.has(product.id)).sort((a,b)=>(a.featuredRank??999)-(b.featuredRank??999));return[...selected,...rest].map(productCarouselSlide)}
const groceryCategoryMenus={drinks:['Drinks & Beverages','Tea, Drinks & Snacks'],rice:['Rice & Grains'],spices:['Spices'],daily:['Home & Personal Care','Eggs & Dairy','Bakery & Breakfast']};
function productSearchText(product){return [product.name,product.nameBn,translatedProductName(product),t(product.name),product.shop,t(product.shop),product.category,t(product.category),product.menuCategory,t(product.menuCategory),...(product.searchAliases||[])].filter(Boolean).join(' ').toLocaleLowerCase()}
const foodSearchSynonyms={'pizza':['pizza','পিৎজা','পিজ্জা','পিজা'],'পিৎজা':['pizza','পিৎজা','পিজ্জা','পিজা'],'পিজ্জা':['pizza','পিৎজা','পিজ্জা','পিজা'],'burger':['burger','বার্গার'],'বার্গার':['burger','বার্গার'],'biryani':['biryani','বিরিয়ানি','বিরিয়ানী','কাচ্চি'],'বিরিয়ানি':['biryani','বিরিয়ানি','বিরিয়ানী','কাচ্চি'],'kacchi':['kacchi','কাচ্চি','biryani','বিরিয়ানি'],'কাচ্চি':['kacchi','কাচ্চি','biryani','বিরিয়ানি'],'momo':['momo','মোমো'],'মোমো':['momo','মোমো'],'fuchka':['fuchka','ফুচকা'],'ফুচকা':['fuchka','ফুচকা'],'chicken':['chicken','চিকেন','মুরগি'],'চিকেন':['chicken','চিকেন','মুরগি'],'coffee':['coffee','কফি'],'কফি':['coffee','কফি'],'cake':['cake','কেক'],'কেক':['cake','কেক'],'shawarma':['shawarma','শাওয়ারমা'],'শাওয়ারমা':['shawarma','শাওয়ারমা']};

const medicineSearchIndex=[
{name:'Paracetamol',bn:'প্যারাসিটামল',brands:['Napa','Ace'],aliases:['প্যারাসিটামল','নাপা','এস'],group:'Fever and pain'},
{name:'Ibuprofen',bn:'আইবুপ্রোফেন',brands:[],aliases:['আইবুপ্রোফেন'],group:'Fever and pain'},
{name:'Naproxen',bn:'ন্যাপ্রোক্সেন',brands:[],aliases:['ন্যাপ্রোক্সেন'],group:'Fever and pain'},
{name:'Diclofenac',bn:'ডাইক্লোফেনাক',brands:['Voltaren'],aliases:['ডাইক্লোফেনাক','ভোল্টারেন'],group:'Fever and pain'},
{name:'Aceclofenac',bn:'এসিক্লোফেনাক',brands:[],aliases:['এসিক্লোফেনাক'],group:'Fever and pain'},
{name:'Ketorolac',bn:'কেটোরোলাক',brands:[],aliases:['কেটোরোলাক'],group:'Fever and pain'},
{name:'Esomeprazole',bn:'ইসোমিপ্রাজল',brands:['Sergel','Maxpro','Exium'],aliases:['ইসোমিপ্রাজল','সার্জেল','ম্যাক্সপ্রো','এক্সিয়াম'],group:'Gastric and digestion'},
{name:'Omeprazole',bn:'ওমিপ্রাজল',brands:['Seclo'],aliases:['ওমিপ্রাজল','সেকলো'],group:'Gastric and digestion'},
{name:'Pantoprazole',bn:'প্যান্টোপ্রাজল',brands:['Pantonix'],aliases:['প্যান্টোপ্রাজল','প্যান্টোনিক্স'],group:'Gastric and digestion'},
{name:'Rabeprazole',bn:'র‍্যাবিপ্রাজল',brands:[],aliases:['র‍্যাবিপ্রাজল'],group:'Gastric and digestion'},
{name:'Antacid combinations',bn:'অ্যান্টাসিড কম্বিনেশন',brands:[],aliases:['অ্যান্টাসিড'],group:'Gastric and digestion'},
{name:'Simethicone',bn:'সিমেথিকন',brands:[],aliases:['সিমেথিকন'],group:'Gastric and digestion'},
{name:'Domperidone',bn:'ডমপেরিডন',brands:[],aliases:['ডমপেরিডন'],group:'Gastric and digestion'},
{name:'Ondansetron',bn:'অনড্যানসেট্রন',brands:[],aliases:['অনড্যানসেট্রন'],group:'Gastric and digestion'},
{name:'Oral rehydration salts (ORS)',bn:'ওরাল রিহাইড্রেশন সল্ট (ওআরএস)',brands:['Orsaline-N'],aliases:['ওআরএস','ওরস্যালাইন','স্যালাইন'],group:'Gastric and digestion'},
{name:'Fexofenadine',bn:'ফেক্সোফেনাডিন',brands:['Fexo'],aliases:['ফেক্সোফেনাডিন','ফেক্সো'],group:'Respiratory and allergy'},
{name:'Cetirizine',bn:'সিটিরিজিন',brands:['Alatrol'],aliases:['সিটিরিজিন','এলাট্রল'],group:'Respiratory and allergy'},
{name:'Levocetirizine',bn:'লেভোসিটিরিজিন',brands:[],aliases:['লেভোসিটিরিজিন'],group:'Respiratory and allergy'},
{name:'Loratadine',bn:'লোরাটাডিন',brands:[],aliases:['লোরাটাডিন'],group:'Respiratory and allergy'},
{name:'Desloratadine',bn:'ডেসলোরাটাডিন',brands:[],aliases:['ডেসলোরাটাডিন'],group:'Respiratory and allergy'},
{name:'Montelukast',bn:'মন্টেলুকাস্ট',brands:['Monas'],aliases:['মন্টেলুকাস্ট','মোনাস'],group:'Respiratory and allergy'},
{name:'Salbutamol',bn:'সালবিউটামল',brands:['Ventolin'],aliases:['সালবিউটামল','ভেন্টোলিন'],group:'Respiratory and allergy'},
{name:'Budesonide',bn:'বুডেসোনাইড',brands:[],aliases:['বুডেসোনাইড'],group:'Respiratory and allergy'},
{name:'Ambroxol',bn:'অ্যামব্রক্সল',brands:[],aliases:['অ্যামব্রক্সল'],group:'Respiratory and allergy'},
{name:'Bromhexine',bn:'ব্রোমহেক্সিন',brands:[],aliases:['ব্রোমহেক্সিন'],group:'Respiratory and allergy'},
{name:'Amoxicillin',bn:'অ্যামোক্সিসিলিন',brands:[],aliases:['অ্যামোক্সিসিলিন'],group:'Prescription medicine'},
{name:'Amoxicillin + clavulanic acid',bn:'অ্যামোক্সিসিলিন + ক্ল্যাভুলানিক অ্যাসিড',brands:[],aliases:['অ্যামোক্সিসিলিন ক্ল্যাভুলানিক'],group:'Prescription medicine'},
{name:'Azithromycin',bn:'অ্যাজিথ্রোমাইসিন',brands:[],aliases:['অ্যাজিথ্রোমাইসিন'],group:'Prescription medicine'},
{name:'Cefixime',bn:'সেফিক্সিম',brands:['Cef-3'],aliases:['সেফিক্সিম','সেফ থ্রি'],group:'Prescription medicine'},
{name:'Cefuroxime',bn:'সেফুরক্সিম',brands:[],aliases:['সেফুরক্সিম'],group:'Prescription medicine'},
{name:'Ceftriaxone',bn:'সেফট্রিয়াক্সোন',brands:[],aliases:['সেফট্রিয়াক্সোন'],group:'Prescription medicine'},
{name:'Ciprofloxacin',bn:'সিপ্রোফ্লক্সাসিন',brands:[],aliases:['সিপ্রোফ্লক্সাসিন'],group:'Prescription medicine'},
{name:'Metronidazole',bn:'মেট্রোনিডাজল',brands:[],aliases:['মেট্রোনিডাজল'],group:'Prescription medicine'},
{name:'Flucloxacillin',bn:'ফ্লুক্লক্সাসিলিন',brands:[],aliases:['ফ্লুক্লক্সাসিলিন'],group:'Prescription medicine'},
{name:'Metformin',bn:'মেটফরমিন',brands:['Comet'],aliases:['মেটফরমিন','কমেট'],group:'Diabetes care'},
{name:'Gliclazide',bn:'গ্লিক্লাজাইড',brands:[],aliases:['গ্লিক্লাজাইড'],group:'Diabetes care'},
{name:'Glimepiride',bn:'গ্লিমিপিরাইড',brands:[],aliases:['গ্লিমিপিরাইড'],group:'Diabetes care'},
{name:'Sitagliptin',bn:'সিটাগ্লিপটিন',brands:[],aliases:['সিটাগ্লিপটিন'],group:'Diabetes care'},
{name:'Dapagliflozin',bn:'ডাপাগ্লিফ্লোজিন',brands:[],aliases:['ডাপাগ্লিফ্লোজিন'],group:'Diabetes care'},
{name:'Insulin (various types)',bn:'ইনসুলিন (বিভিন্ন ধরন)',brands:[],aliases:['ইনসুলিন'],group:'Diabetes care'},
{name:'Amlodipine',bn:'অ্যামলোডিপিন',brands:['Amdocal'],aliases:['অ্যামলোডিপিন','অ্যামডোকাল'],group:'Heart health'},
{name:'Losartan',bn:'লোসারটান',brands:['Angilock'],aliases:['লোসারটান','অ্যাঞ্জিলক'],group:'Heart health'},
{name:'Telmisartan',bn:'টেলমিসারটান',brands:[],aliases:['টেলমিসারটান'],group:'Heart health'},
{name:'Bisoprolol',bn:'বিসোপ্রোলল',brands:[],aliases:['বিসোপ্রোলল'],group:'Heart health'},
{name:'Atorvastatin',bn:'অ্যাটরভাস্টাটিন',brands:[],aliases:['অ্যাটরভাস্টাটিন'],group:'Heart health'},
{name:'Rosuvastatin',bn:'রোসুভাস্টাটিন',brands:[],aliases:['রোসুভাস্টাটিন'],group:'Heart health'},
{name:'Clopidogrel',bn:'ক্লোপিডোগ্রেল',brands:[],aliases:['ক্লোপিডোগ্রেল'],group:'Heart health'},
{name:'Vitamin D3 (cholecalciferol)',bn:'ভিটামিন ডি৩',brands:[],aliases:['ভিটামিন ডি','ডি৩'],group:'Vitamins and supplements'},
{name:'Calcium + Vitamin D',bn:'ক্যালসিয়াম + ভিটামিন ডি',brands:[],aliases:['ক্যালসিয়াম','ক্যালসিয়াম ডি'],group:'Vitamins and supplements'},
{name:'Ferrous salts + folic acid',bn:'আয়রন + ফলিক অ্যাসিড',brands:[],aliases:['আয়রন','ফলিক অ্যাসিড'],group:'Vitamins and supplements'},
{name:'Zinc sulfate',bn:'জিঙ্ক সালফেট',brands:[],aliases:['জিঙ্ক','জিংক'],group:'Vitamins and supplements'},
{name:'Vitamin B-complex',bn:'ভিটামিন বি-কমপ্লেক্স',brands:[],aliases:['ভিটামিন বি','বি কমপ্লেক্স'],group:'Vitamins and supplements'},
{name:'Multivitamin + minerals',bn:'মাল্টিভিটামিন + মিনারেল',brands:[],aliases:['মাল্টিভিটামিন'],group:'Vitamins and supplements'},
{name:'Clotrimazole',bn:'ক্লোট্রিমাজল',brands:[],aliases:['ক্লোট্রিমাজল'],group:'Skin care'},
{name:'Terbinafine',bn:'টার্বিনাফিন',brands:[],aliases:['টার্বিনাফিন'],group:'Skin care'},
{name:'Mupirocin',bn:'মিউপিরোসিন',brands:[],aliases:['মিউপিরোসিন'],group:'Skin care'},
{name:'Hydrocortisone (topical)',bn:'হাইড্রোকর্টিসোন (ত্বকে ব্যবহারের)',brands:[],aliases:['হাইড্রোকর্টিসোন'],group:'Skin care'},
{name:'Ketoconazole (topical)',bn:'কেটোকোনাজল (ত্বকে ব্যবহারের)',brands:[],aliases:['কেটোকোনাজল'],group:'Skin care'},
{name:'Artificial tears (lubricants)',bn:'কৃত্রিম অশ্রু / চোখের লুব্রিকেন্ট',brands:[],aliases:['চোখের ড্রপ','কৃত্রিম অশ্রু'],group:'Other'},
{name:'Chloramphenicol (ophthalmic)',bn:'ক্লোরামফেনিকল (চোখের)',brands:[],aliases:['ক্লোরামফেনিকল'],group:'Other'},
{name:'Zinc (paediatric formulations)',bn:'জিঙ্ক (শিশুদের ফর্মুলেশন)',brands:[],aliases:['শিশুদের জিঙ্ক'],group:'Other'},
{name:'Albendazole',bn:'অ্যালবেন্ডাজল',brands:[],aliases:['অ্যালবেন্ডাজল'],group:'Other'},
{name:'Mebendazole',bn:'মেবেন্ডাজল',brands:[],aliases:['মেবেন্ডাজল'],group:'Other'},
{name:'Loperamide',bn:'লোপেরামাইড',brands:[],aliases:['লোপেরামাইড'],group:'Other'},
{name:'Racecadotril',bn:'রেসক্যাডোট্রিল',brands:[],aliases:['রেসক্যাডোট্রিল'],group:'Other'},
{name:'Bizoran',bn:'বিজোরান',brands:['Bizoran'],aliases:['বিজোরান'],group:'Prescription medicine'},
{name:'Nexum',bn:'নেক্সাম',brands:['Nexum'],aliases:['নেক্সাম'],group:'Prescription medicine'}
];

medicineSearchIndex.push(
{name:'Carbamazepine',bn:'কার্বামাজেপিন',brands:['Tegretol'],aliases:['tagetal','ট্যাগেটল','টেগ্রেটল','টেগ্রেটল'],group:'Prescription medicine'},
{name:'Cefradine',bn:'সেফ্রাডিন',brands:[],aliases:['সেফ্রাডিন'],group:'Prescription medicine'},
{name:'Cefixime trihydrate',bn:'সেফিক্সিম ট্রাইহাইড্রেট',brands:['Cef-3'],aliases:['সেফিক্সিম ট্রাইহাইড্রেট'],group:'Prescription medicine'},
{name:'Cefuroxime axetil',bn:'সেফুরক্সিম অ্যাক্সেটিল',brands:[],aliases:['সেফুরক্সিম অ্যাক্সেটিল'],group:'Prescription medicine'},
{name:'Ceftriaxone sodium',bn:'সেফট্রিয়াক্সোন সোডিয়াম',brands:[],aliases:['সেফট্রিয়াক্সোন সোডিয়াম'],group:'Prescription medicine'},
{name:'Azithromycin dihydrate',bn:'অ্যাজিথ্রোমাইসিন ডাইহাইড্রেট',brands:[],aliases:['অ্যাজিথ্রোমাইসিন ডাইহাইড্রেট'],group:'Prescription medicine'},
{name:'Sulphamethoxazole + trimethoprim (co-trimoxazole)',bn:'সালফামেথক্সাজল + ট্রাইমেথোপ্রিম',brands:[],aliases:['co trimoxazole','sulfamethoxazole trimethoprim','কো ট্রাইমক্সাজল','কো ট্রাইমোক্সাজল'],group:'Prescription medicine'},
{name:'Cephradine',bn:'সেফ্রাডিন',brands:[],aliases:['cephradine','সেফ্রাডিন'],group:'Prescription medicine'},
{name:'Pregabalin',bn:'প্রেগাবালিন',brands:[],aliases:['প্রেগাবালিন'],group:'Prescription medicine'},
{name:'Gabapentin',bn:'গ্যাবাপেন্টিন',brands:[],aliases:['গ্যাবাপেন্টিন'],group:'Prescription medicine'},
{name:'Levetiracetam',bn:'লেভেটিরাসিটাম',brands:[],aliases:['লেভেটিরাসিটাম'],group:'Prescription medicine'},
{name:'Sodium valproate',bn:'সোডিয়াম ভ্যালপ্রোয়েট',brands:[],aliases:['ভ্যালপ্রোয়েট','সোডিয়াম ভ্যালপ্রোয়েট'],group:'Prescription medicine'},
{name:'Etoricoxib',bn:'ইটোরিকক্সিব',brands:[],aliases:['ইটোরিকক্সিব'],group:'Fever and pain'},
{name:'Celecoxib',bn:'সেলেকক্সিব',brands:[],aliases:['সেলেকক্সিব'],group:'Fever and pain'},
{name:'Ketoprofen',bn:'কেটোপ্রোফেন',brands:[],aliases:['কেটোপ্রোফেন'],group:'Fever and pain'},
{name:'Aspirin',bn:'অ্যাসপিরিন',brands:[],aliases:['অ্যাসপিরিন'],group:'Heart health'},
{name:'Paracetamol + caffeine',bn:'প্যারাসিটামল + ক্যাফেইন',brands:[],aliases:['প্যারাসিটামল ক্যাফেইন'],group:'Fever and pain'},
{name:'Aceclofenac + paracetamol',bn:'এসিক্লোফেনাক + প্যারাসিটামল',brands:[],aliases:['এসিক্লোফেনাক প্যারাসিটামল'],group:'Fever and pain'},
{name:'Levothyroxine',bn:'লেভোথাইরক্সিন',brands:[],aliases:['লেভোথাইরক্সিন'],group:'Prescription medicine'},
{name:'Lactulose',bn:'ল্যাকটুলোজ',brands:[],aliases:['ল্যাকটুলোজ'],group:'Gastric and digestion'},
{name:'Sucralfate',bn:'সুক্রালফেট',brands:[],aliases:['সুক্রালফেট'],group:'Gastric and digestion'},
{name:'Bisacodyl',bn:'বিসাকোডিল',brands:[],aliases:['বিসাকোডিল'],group:'Gastric and digestion'},
{name:'Metoclopramide',bn:'মেটোক্লোপ্রামাইড',brands:[],aliases:['মেটোক্লোপ্রামাইড'],group:'Gastric and digestion'},
{name:'Itopride',bn:'ইটোপ্রাইড',brands:[],aliases:['ইটোপ্রাইড'],group:'Gastric and digestion'},
{name:'Dextromethorphan',bn:'ডেক্সট্রোমেথরফ্যান',brands:[],aliases:['ডেক্সট্রোমেথরফ্যান'],group:'Respiratory and allergy'},
{name:'Guaifenesin',bn:'গুয়াইফেনেসিন',brands:[],aliases:['গুয়াইফেনেসিন'],group:'Respiratory and allergy'},
{name:'Levosalbutamol',bn:'লেভোসালবিউটামল',brands:[],aliases:['লেভোসালবিউটামল'],group:'Respiratory and allergy'},
{name:'Fluticasone (nasal)',bn:'ফ্লুটিকাসোন (নাকে ব্যবহারের)',brands:[],aliases:['নাসাল ফ্লুটিকাসোন'],group:'Respiratory and allergy'},
{name:'Fluconazole',bn:'ফ্লুকোনাজল',brands:[],aliases:['ফ্লুকোনাজল'],group:'Prescription medicine'},
{name:'Acyclovir',bn:'অ্যাসাইক্লোভির',brands:[],aliases:['অ্যাসাইক্লোভির'],group:'Prescription medicine'},
{name:'Doxycycline',bn:'ডক্সিসাইক্লিন',brands:[],aliases:['ডক্সিসাইক্লিন'],group:'Prescription medicine'},
{name:'Cefadroxil',bn:'সেফাড্রক্সিল',brands:[],aliases:['সেফাড্রক্সিল'],group:'Prescription medicine'},
{name:'Cefpodoxime',bn:'সেফপোডক্সিম',brands:[],aliases:['সেফপোডক্সিম'],group:'Prescription medicine'},
{name:'Miconazole',bn:'মাইকোনাজল',brands:[],aliases:['মাইকোনাজল'],group:'Skin care'},
{name:'Fluconazole (antifungal)',bn:'ফ্লুকোনাজল (অ্যান্টিফাঙ্গাল)',brands:[],aliases:['ফ্লুকোনাজল অ্যান্টিফাঙ্গাল'],group:'Prescription medicine'},
{name:'Enalapril',bn:'এনালাপ্রিল',brands:[],aliases:['এনালাপ্রিল'],group:'Heart health'},
{name:'Valsartan',bn:'ভ্যালসারটান',brands:[],aliases:['ভ্যালসারটান'],group:'Heart health'},
{name:'Atenolol',bn:'অ্যাটেনোলল',brands:[],aliases:['অ্যাটেনোলল'],group:'Heart health'},
{name:'Hydrochlorothiazide',bn:'হাইড্রোক্লোরোথায়াজাইড',brands:[],aliases:['হাইড্রোক্লোরোথায়াজাইড'],group:'Heart health'},
{name:'Furosemide',bn:'ফুরোসেমাইড',brands:[],aliases:['ফুরোসেমাইড'],group:'Heart health'},
{name:'Lisinopril',bn:'লিসিনোপ্রিল',brands:[],aliases:['লিসিনোপ্রিল'],group:'Heart health'},
{name:'Allopurinol',bn:'অ্যালোপিউরিনল',brands:[],aliases:['অ্যালোপিউরিনল'],group:'Prescription medicine'},
{name:'Amlodipine + valsartan',bn:'অ্যামলোডিপিন + ভ্যালসারটান',brands:[],aliases:['অ্যামলোডিপিন ভ্যালসারটান'],group:'Heart health'},
{name:'Cholecalciferol',bn:'কোলেক্যালসিফেরল',brands:[],aliases:['কোলেক্যালসিফেরল'],group:'Vitamins and supplements'},
{name:'Vitamin C (ascorbic acid)',bn:'ভিটামিন সি',brands:[],aliases:['অ্যাসকরবিক অ্যাসিড','ভিটামিন সি'],group:'Vitamins and supplements'},
{name:'Folic acid',bn:'ফলিক অ্যাসিড',brands:[],aliases:['ফলিক অ্যাসিড'],group:'Vitamins and supplements'},
{name:'Ferrous sulfate',bn:'ফেরাস সালফেট',brands:[],aliases:['ফেরাস সালফেট'],group:'Vitamins and supplements'},
{name:'Calcium carbonate',bn:'ক্যালসিয়াম কার্বনেট',brands:[],aliases:['ক্যালসিয়াম কার্বনেট'],group:'Vitamins and supplements'},
{name:'Methylcobalamin',bn:'মিথাইলকোবালামিন',brands:[],aliases:['মিথাইলকোবালামিন'],group:'Vitamins and supplements'},
{name:'Oral contraceptive (brand/form to confirm)',bn:'মৌখিক জন্মনিয়ন্ত্রণ ওষুধ (ব্র্যান্ড/ধরন নিশ্চিত করতে হবে)',brands:[],aliases:['contraceptive','birth control pill','জন্মনিয়ন্ত্রণ পিল','গর্ভনিরোধক'],group:'Women’s health'}
);

const medicineConditionCategories=[
{group:'Fever and pain',terms:['fever','temperature','pain','headache','জ্বর','তাপমাত্রা','ব্যথা','মাথাব্যথা']},
{group:'Gastric and digestion',terms:['gastric','acidity','heartburn','indigestion','nausea','vomiting','গ্যাস্ট্রিক','অম্বল','বুকজ্বালা','বদহজম','বমি','বমিভাব','গ্যাস']},
{group:'Respiratory and allergy',terms:['allergy','allergic','cold','cough','asthma','breathing','এলার্জি','অ্যালার্জি','সর্দি','কাশি','হাঁপানি','শ্বাসকষ্ট']},
{group:'Diabetes care',terms:['diabetes','diabetic','blood sugar','ডায়াবেটিস','ডায়াবেটিস','সুগার','রক্তে শর্করা']},
{group:'Heart health',terms:['blood pressure','hypertension','pressure','heart','cholesterol','প্রেশার','রক্তচাপ','উচ্চ রক্তচাপ','হার্ট','হৃদরোগ','কোলেস্টেরল']},
{group:'Vitamins and supplements',terms:['vitamin','supplement','weakness','ভিটামিন','সাপ্লিমেন্ট','দুর্বলতা']},
{group:'Skin care',terms:['skin','fungal','itch','rash','ত্বক','চামড়া','ছত্রাক','চুলকানি','র‍্যাশ']},
{group:'Other',terms:['diarrhoea','diarrhea','loose motion','worms','worm','eye','ear','ডায়রিয়া','ডায়রিয়া','পাতলা পায়খানা','কৃমি','চোখ','কান']}
];
function normalizeMedicineText(value){return String(value||'').toLocaleLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function medicineEditDistance(a,b){const aa=Array.from(a),bb=Array.from(b);let prev=bb.map((_,i)=>i+1);prev.unshift(0);for(let i=1;i<=aa.length;i++){const row=[i];for(let j=1;j<=bb.length;j++)row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(aa[i-1]===bb[j-1]?0:1));prev=row}return prev[bb.length]}
function medicineNameScore(entry,query){const q=normalizeMedicineText(query);if(!q)return 0;const terms=[entry.name,entry.bn,...entry.aliases,...entry.brands].map(normalizeMedicineText).filter(Boolean);if(terms.some(term=>term===q))return 100;if(terms.some(term=>term.startsWith(q)))return 90;if(terms.some(term=>term.includes(q)))return 80;if(q.length<3)return 0;const threshold=q.length<6?1:2;let best=0;for(const term of terms)for(const word of term.split(' ')){if(Math.abs(word.length-q.length)<=threshold&&medicineEditDistance(q,word)<=threshold)best=Math.max(best,60);for(let size=Math.max(2,q.length-threshold);size<=Math.min(word.length,q.length+threshold);size++){if(Math.abs(size-q.length)>threshold)continue;for(let start=0;start+size<=word.length;start++)if(medicineEditDistance(q,word.slice(start,start+size))<=threshold){best=Math.max(best,55);break}}}return best}
function renderMedicineSuggestions(raw){
 const host=$('#medicineSuggestions');if(!host)return;const query=String(raw||'').trim();if(Array.from(query).length<2){host.hidden=true;host.innerHTML='';return}
 const bn=language()==='bn',normalizedQuery=normalizeMedicineText(query);
 const results=medicineSearchIndex.map(entry=>({entry,score:medicineNameScore(entry,query)})).filter(result=>result.score>0).sort((a,b)=>b.score-a.score||a.entry.name.localeCompare(b.entry.name)).slice(0,6);
 const conditionHits=medicineConditionCategories.filter(item=>item.terms.some(term=>{const normalized=normalizeMedicineText(term);return normalized===normalizedQuery||normalizedQuery.length>=3&&normalized.includes(normalizedQuery)||normalizedQuery.length>3&&normalizedQuery.includes(normalized)}));
 let rows='';
 if(results.length){rows+='<div class="medicine-suggestion-heading">'+(bn?'ওষুধের নাম / ব্র্যান্ড':'Medicine name / brand')+'</div>';rows+=results.map(result=>{const entry=result.entry;return '<button class="medicine-suggestion-item" type="button" role="option" aria-selected="false" data-medicine-pick="'+medicineSearchIndex.indexOf(entry)+'"><span class="medicine-suggestion-name">'+escapeHTML(bn?entry.bn:entry.name)+'</span><span class="medicine-suggestion-detail">'+escapeHTML(bn?entry.name:entry.bn)+(entry.brands.length?' · '+(bn?'ব্র্যান্ড উদাহরণ':'Brand examples')+': '+escapeHTML(entry.brands.join(', ')):'')+'</span><small>'+escapeHTML(t(entry.group))+(result.score<80?' · '+(bn?'কাছাকাছি বানান':'Close spelling'):'')+'</small></button>'}).join('')}
 if(conditionHits.length){rows+='<div class="medicine-suggestion-heading">'+(bn?'রোগ বা উপসর্গের বিভাগ':'Condition category')+'</div>';rows+=conditionHits.slice(0,3).map(item=>'<button class="medicine-condition-suggestion" type="button" data-medicine-condition="'+escapeHTML(item.group)+'"><span>'+(bn?'বিভাগ দেখুন':'Browse category')+': '+escapeHTML(t(item.group))+'</span><small>'+(bn?'এটি শুধু বিভাগ খোঁজার সহায়তা—কোনো চিকিৎসা বা ওষুধের পরামর্শ নয়।':'Category browsing only; this is not a diagnosis or medicine recommendation.')+'</small></button>').join('')}
 if(!rows)rows='<div class="medicine-no-suggestions">'+(bn?'মিল পাওয়া যায়নি—আপনার লেখা নামটি তবুও অনুরোধে পাঠাতে পারবেন।':'No match found, but you can still submit the name you typed.')+'</div>';
 host.innerHTML=rows+'<p class="medicine-suggestion-disclaimer">'+(bn?'তালিকাটি প্রাথমিক সার্চ সহায়তা। পণ্য, শক্তি, ফর্ম, মজুত ও প্রেসক্রিপশন ফার্মাসিস্ট যাচাই করবেন।':'Starter search aid only. A pharmacist must verify product, strength, form, stock and prescription status.')+'</p>';host.hidden=false;
 host.querySelectorAll('[data-medicine-pick]').forEach(button=>button.addEventListener('click',()=>{const entry=medicineSearchIndex[Number(button.dataset.medicinePick)];if(!entry)return;const brand=entry.brands.find(value=>normalizeMedicineText(value).includes(normalizedQuery))||'';$('#medicineName').value=brand||entry.name;const type=$('#medicineType');if(type&&[...type.options].some(option=>option.value===entry.group))type.value=entry.group;host.hidden=true;host.innerHTML='';$('#medicineStrength')?.focus()}));
 host.querySelectorAll('[data-medicine-condition]').forEach(button=>button.addEventListener('click',()=>{const type=$('#medicineType');if(type&&[...type.options].some(option=>option.value===button.dataset.medicineCondition))type.value=button.dataset.medicineCondition;$('#medicineName')?.focus();host.hidden=true;host.innerHTML=''}));
}

function productSearchMatches(product,query){const q=query.trim().toLocaleLowerCase();if(!q)return true;if(/^(?:drinks?|beverages?|পানীয়|পানীয়|পানীয়সমূহ|পানীয়সমূহ)$/i.test(q))return isDrinkProduct(product);const text=productSearchText(product);if(text.includes(q))return true;const tokens=q.split(/\s+/).filter(Boolean);return tokens.every(token=>(foodSearchSynonyms[token]||[token]).some(term=>text.includes(term)))}
function productMatchesCategory(product,category){
  if(category==='all')return product.category!=='medicine-request';
  if(category==='restaurants')return Boolean(product.restaurant)&&product.category!=='medicine-request';
  if(category==='groceries')return product.shop==='Amar Bazar Grocery'&&product.category!=='medicine-request';
  if(category==='sweets')return Boolean(product.restaurant)&&product.menuCategory==='Selected Sweets';
  if(category==='medicines')return product.category==='medicines';
  if(category==='oil')return product.shop==='Amar Bazar Grocery'&&/oil/i.test(product.name||'');
  if(category==='food')return Boolean(product.restaurant)&&product.category==='food'&&!isSnackProduct(product);
  if(category==='drinks')return isDrinkProduct(product);
  if(category==='snacks')return isSnackProduct(product);
  if(category==='daily')return product.shop==='Amar Bazar Grocery'&&product.category!=='medicine-request';
  const menuCategories=groceryCategoryMenus[category];
  if(menuCategories)return menuCategories.includes(product.menuCategory);
  return product.category===category||product.menuCategory===category;
}
function marketCarouselSlides(){
  if(marketCarouselOverride==='preorder'||state.category==='preorder')return preorderSlides;
  if(state.category==='medicines')return medicineSlides;
  if(state.category==='restaurants')return restaurantStorySlides();
  if(state.category==='groceries')return groceryStorySlides;
  if(state.category==='all')return marketStorySlides();
  if(state.category==='food')return featuredRestaurantSlides();
  if(state.category==='snacks')return featuredSnackSlides();
  if(state.category==='drinks')return featuredDrinkSlides();
  return products.filter(product=>(product.id!==HALF_TIME_COMBO_ID||isHalfTimeComboActive())&&productMatchesCategory(product,state.category)&&product.category!=='medicine-request').sort((a,b)=>(a.featuredRank??999)-(b.featuredRank??999)).map(productCarouselSlide);
}
function openCarouselDestination(slide){
  if(slide.action==='super-shop'){
    const existing=document.getElementById('superShopLaunchDialog');if(existing)existing.remove();
    const dialog=document.createElement('dialog');dialog.id='superShopLaunchDialog';dialog.className='super-shop-dialog';
    const bn=language()==='bn';
    dialog.innerHTML='<div class="super-shop-dialog-content"><strong>'+escapeHTML(bn?'আমার বাজার সুপার শপ':'Amar Bazar Super Shop')+'</strong><h2>'+escapeHTML(bn?'খুব শিগগিরই উদ্বোধন!':'Launching soon!')+'</h2><p>'+escapeHTML(bn?'উদ্বোধনের তারিখ জানানো হবে। নতুন আয়োজনের জন্য আমার বাজারের সঙ্গে থাকুন।':'The opening date will be announced. Stay tuned for updates from Amar Bazar.')+'</p><button type="button" class="button primary">'+escapeHTML(bn?'বন্ধ করুন':'Close')+'</button></div>';
    document.body.appendChild(dialog);dialog.querySelector('button').onclick=()=>dialog.close();dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();return;
  }

  if(slide.action==='team'){const directory=document.querySelector('#amarTeamDirectory');if(directory){const details=directory.closest('details');if(details)details.open=true;directory.scrollIntoView({behavior:'smooth',block:'center'})}return}
  if(slide.action==='home'){document.querySelector('#market')?.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(slide.action==='hospital'){state.category='medicines';state.selectedRestaurant=null;state.search='';$('#searchInput').value='';marketCarouselOverride='';renderCategories();renderProducts();requestAnimationFrame(()=>document.querySelector('#medicineHospitalCard')?.scrollIntoView({behavior:'smooth',block:'center'}));return}
  if(slide.product){const product=slide.product;state.search='';$('#searchInput').value='';state.selectedRestaurant=product.restaurant?product.shop:null;state.category=product.restaurant?'restaurants':product.shop==='Amar Bazar Grocery'?'groceries':product.category;marketCarouselOverride='';state.expandedShops.add(product.shop);renderCategories();renderProducts();requestAnimationFrame(()=>document.getElementById(`product-card-${product.id}`)?.scrollIntoView({behavior:'smooth',block:'center'}));return}
  if(slide.action==='restaurants'){state.category='restaurants';state.selectedRestaurant=null;state.search='';$('#searchInput').value='';marketCarouselOverride='';renderCategories();renderProducts();requestAnimationFrame(()=>document.querySelector('#products')?.scrollIntoView({behavior:'smooth',block:'start'}));return}
  if(slide.action==='groceries'){state.category='groceries';state.selectedRestaurant=null;state.search='';$('#searchInput').value='';marketCarouselOverride='';renderCategories();renderProducts();requestAnimationFrame(()=>document.querySelector('#products')?.scrollIntoView({behavior:'smooth',block:'start'}));return}
  if(slide.action==='medicine-photo'){state.category='medicines';state.selectedRestaurant=null;state.search='';$('#searchInput').value='';marketCarouselOverride='';renderCategories();renderProducts();requestAnimationFrame(()=>{document.querySelector('.medicine-photo-panel')?.scrollIntoView({behavior:'smooth',block:'center'});document.querySelector('label[for="medicinePhoto"]')?.focus({preventScroll:true})});return}
  if(slide.action==='medicine'){state.category='medicines';state.selectedRestaurant=null;state.search='';$('#searchInput').value='';marketCarouselOverride='';renderCategories();renderProducts();requestAnimationFrame(()=>{document.querySelector('#medicineTools')?.scrollIntoView({behavior:'smooth',block:'start'});document.querySelector('#medicineName')?.focus({preventScroll:true})});return}
  if(slide.action==='preorder'){state.category='preorder';state.selectedRestaurant=null;state.search='';$('#searchInput').value='';marketCarouselOverride='';renderCategories();renderProducts();requestAnimationFrame(()=>document.querySelector('#preorder')?.scrollIntoView({behavior:'smooth',block:'start'}));return}
}
function renderMarketCarousel(){
  const host=$('#marketFeatureSlider');if(!host)return;const slides=marketCarouselSlides();if(!slides.length){host.hidden=true;return}host.hidden=false;
  const carouselKey=`${state.category}:${marketCarouselOverride}`;if(marketCarouselCategory!==carouselKey){marketCarouselCategory=carouselKey;marketCarouselIndex=0}marketCarouselIndex%=slides.length;
  const slide=slides[marketCarouselIndex],isMedicine=slide.action==='medicine'||slide.action==='medicine-photo',isPreorder=slide.action==='preorder';
  const title=language()==='bn'?(slide.titleBn||slide.title):slide.titleEn||slide.title;
  const description=language()==='bn'?(slide.descriptionBn||slide.description):slide.descriptionEn||slide.description;
  const caption=language()==='bn'?(slide.captionBn||slide.caption):slide.captionEn||slide.caption;
  const photo=slide.teamMembers?`<div class="team-slide-collage">${slide.teamMembers.map(member=>`<article class="team-slide-member"><img src="${escapeHTML(member.image)}" alt="${escapeHTML(language()==='bn'?member.nameBn:member.nameEn)}" loading="eager"/><div><strong>${escapeHTML(language()==='bn'?member.nameBn:member.nameEn)}</strong><small>${escapeHTML(language()==='bn'?member.roleBn:member.roleEn)}</small></div></article>`).join('')}</div>`:slide.image?`<img src="${escapeHTML(slide.image)}" alt="${escapeHTML(caption||title)}" loading="eager"/>`:slide.product?productPhotoMarkup(slide.product,title).replace('loading="lazy"','loading="eager"'):'';
  const renderKey=`${carouselKey}:${language()}:${marketCarouselIndex}:${slide.product?.id||slide.image||slide.title}`;if(host.dataset.marketKey===renderKey)return;host.dataset.marketKey=renderKey;
  const dots=slides.map((_,index)=>`<button type="button" class="market-carousel-dot ${index===marketCarouselIndex?'active':''}" data-market-dot="${index}" aria-label="${t('Show featured image')} ${index+1}" aria-current="${index===marketCarouselIndex?'true':'false'}"></button>`).join('');
  const kicker=slide.storyCategory==='super-shop'?'':slide.storyCategory==='team'?(language()==='bn'?'আমিশাপাড়ার গর্ব':'PROUDLY FROM AMISHAPARA'):isMedicine?'AMAR BAZAR MEDICINE':isPreorder?'GIFT & PRE-ORDER':slide.storyCategory==='restaurants'?'RESTAURANT DELIVERY':slide.storyCategory==='groceries'?'AMAR BAZAR GROCERY':slide.product?.restaurant?'RESTAURANT MENU':slide.product?.shop==='Amar Bazar Grocery'?'AMAR BAZAR GROCERY':'AMAR BAZAR';
  const brand=slide.storyCategory==='new-year'?'<div class="new-year-brand"><img src="assets/amar-bazar-mark.svg" alt="" /><b>'+(language()==='bn'?'আমার বাজার':'Amar Bazar')+'</b></div>':isMedicine?`<div class="market-carousel-brand"><span class="market-carousel-brand-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="7" width="16" height="10" rx="5" transform="rotate(-35 12 12)"/><path d="m7 15 10-6M12 10v4M10 12h4"/></svg></span><span><b>আমার বাজার</b><small>MEDICINE · ওষুধ</small></span></div>`:'';
  const mediaLabel=slide.product?`${title} · ${t(slide.product.shop)}`:slide.action==='super-shop'?title:slide.action==='groceries'?t('Open grocery shop'):slide.storyCategory==='restaurants'?(caption||title):isMedicine?t('Open medicine requests'):t('Explore pre-orders');
  host.innerHTML=`<div class="market-carousel-shell ${slide.storyCategory==='new-year'?'new-year-slide':slide.storyCategory==='super-shop'?'super-shop-slide':''}"><div class="market-carousel-copy"><span class="market-carousel-kicker">${escapeHTML(t(kicker))}</span>${brand}<h3>${escapeHTML(title)}</h3><p>${escapeHTML(description)}</p>${slide.offerKey?offerCountdownMarkup(slide.offerKey):''}<div class="market-carousel-controls"><button type="button" class="market-carousel-arrow" data-market-prev aria-label="${t('Previous image')}">‹</button><div class="market-carousel-dots">${dots}</div><button type="button" class="market-carousel-arrow" data-market-next aria-label="${t('Next image')}">›</button></div></div><button type="button" class="market-carousel-media" aria-label="${escapeHTML(mediaLabel)}">${photo}</button></div>`;
  host.querySelector('.market-carousel-media').onclick=()=>openCarouselDestination(slide);
  const restartTimer=()=>{if(marketCarouselTimer)clearInterval(marketCarouselTimer);marketCarouselTimer=null;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)marketCarouselTimer=setInterval(()=>{const currentSlides=marketCarouselSlides();if(!document.hidden&&$('#marketFeatureSlider')&&!$('#marketFeatureSlider').hidden&&currentSlides.length){marketCarouselIndex=(marketCarouselIndex+1)%currentSlides.length;renderMarketCarousel()}},6500)};
  const move=delta=>{marketCarouselIndex=(marketCarouselIndex+delta+slides.length)%slides.length;restartTimer();renderMarketCarousel()};host.querySelector('[data-market-prev]').onclick=()=>move(-1);host.querySelector('[data-market-next]').onclick=()=>move(1);host.querySelectorAll('[data-market-dot]').forEach(dot=>dot.onclick=()=>{marketCarouselIndex=Number(dot.dataset.marketDot);restartTimer();renderMarketCarousel()});
  if(!marketCarouselTimer)restartTimer();
}
function renderProductsLegacy(){const q=state.search.trim().toLowerCase();const list=products.filter(p=>(state.category==='all'||(state.category==='restaurants'?p.restaurant:p.category===state.category))&&(!q||(p.name+' '+p.shop+' '+p.category+' '+(p.menuCategory||'')).toLowerCase().includes(q)));const shops=[...new Set(list.filter(p=>p.restaurant).map(p=>p.shop))];const card=(p,i)=>`<article class="product-card ${closed?'restaurant-product-closed':''}" style="animation-delay:${i*25}ms"><div class="product-art" data-kind="${p.kind}"><img src="${escapeHTML(p.image||`assets/products/photos/${p.symbol==='veg'?'vegetables':p.symbol}.jpg`)}" alt="${escapeHTML(p.name)} photo" loading="lazy"/></div><div class="product-info"><span class="product-shop">${escapeHTML(t(p.shop))}</span><h3><button class="product-name-button" data-product-details="${escapeHTML(p.id)}">${escapeHTML(p.name)}</button></h3><p class="${p.restaurant||/menu price.*availability.*final total confirmed by the shop/i.test(p.priceNote||'')?'product-image-disclaimer':''}">${p.restaurant||/menu price.*availability.*final total confirmed by the shop/i.test(p.priceNote||'')?t('Note: The image is a close reference; the actual product may not match exactly.'):p.id===HALF_TIME_COMBO_ID?escapeHTML(language()==='bn'?'নববর্ষ কম্বো: ২ মিট বক্স + ২ বার্গার + ২ চিকেন ফ্রাই · অফার ১–৩ জানুয়ারি ২০২৭':'New Year combo: 2 Meat Boxes + 2 Burgers + 2 Chicken Fry · valid Jan 1–3, 2027')+offerCountdownMarkup('halftime'):escapeHTML(t(p.priceNote||'Sample price · confirm with shop'))}</p><div class="product-bottom"><span class="product-price">${money(p.price)}<small>${escapeHTML(p.unit||'per serving')}</small></span><button class="add-button" data-add="${escapeHTML(p.id)}" aria-label="Add ${escapeHTML(p.name)} to cart">${icon('plus')}</button></div></div></article>`;const groceries=list.filter(p=>!p.restaurant).map(card).join('');const menus=shops.map(shop=>{const items=list.filter(p=>p.shop===shop);const expanded=state.expandedShops.has(shop)||q.length>0;const featured=items.filter(p=>p.featured);const shown=expanded?items:(items.some(p=>p.restaurant)?restaurantPreviewItems(items,shop):(featured.length?featured:items).slice(0,3));const cats=[...new Set(shown.map(p=>p.menuCategory||'Menu'))];const sections=expanded?cats.map(cat=>`<section class="menu-category"><h4>${escapeHTML(cat)}</h4><div class="product-grid">${shown.filter(p=>(p.menuCategory||'Menu')===cat).map(card).join('')}</div></section>`).join(''):`<div class="product-grid featured-products">${shown.map(card).join('')}</div>`;const remaining=Math.max(0,items.length-shown.length);const partner=restaurantPartners[shop];const nameBn=partner?.nameBn?`<small class="restaurant-name-bn">${escapeHTML(partner.nameBn)}</small>`:'';const logo=partner?.logo?`<img class="restaurant-logo" src="${escapeHTML(partner.logo)}" alt="${escapeHTML(partner.nameBn||shop)} logo" loading="lazy">`:'';const note=t('Note: The image is a close reference; the actual product may not match exactly.');return `<section class="shop-product-group restaurant-group"><div class="shop-group-heading"><div class="restaurant-heading-copy">${logo}<div><span class="section-kicker">RESTAURANT PARTNER</span><h3><button class="shop-menu-toggle" data-shop-toggle="${escapeHTML(shop)}" aria-expanded="${expanded}">${escapeHTML(t(shop))}<span aria-hidden="true">${expanded?'−':'+'}</span></button>${nameBn}</h3><p class="restaurant-image-disclaimer">${escapeHTML(note)}</p></div></div><button class="partner-pill menu-toggle-button" data-shop-toggle="${escapeHTML(shop)}" aria-expanded="${expanded}">${expanded?'CLOSE MENU':'VIEW MENU'}</button></div>${sections}${!expanded&&remaining?`<button class="more-menu-button" data-shop-toggle="${escapeHTML(shop)}">View ${remaining} more menu items <span>↓</span></button>`:''}</section>`}).join('');$('#products').innerHTML=list.length?groceries+menus:`<div class="no-results">No matching items. Try another search or category.</div>`;$$('[data-add]').forEach(b=>b.onclick=()=>addToCart(b.dataset.add));$$('[data-shop-toggle]').forEach(b=>b.onclick=()=>{const shop=b.dataset.shopToggle;state.expandedShops.has(shop)?state.expandedShops.delete(shop):state.expandedShops.add(shop);renderProducts()})}
const DHANSHIRI_SHOP='Dhanshiri Hotel & Restaurant';
const ROYAL_SHOP='Royal Restaurant & Kebab Ghor';
const HALF_TIME_COMBO_ID='halftime-updated-new-year-combo-offer';
function isDhakaCampaignActive(start,end){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const date=Object.fromEntries(parts.map(part=>[part.type,part.value]));
  const today=`${date.year}-${date.month}-${date.day}`;
  return today>=start&&today<=end;
}
function isHalfTimeComboActive(){return isDhakaCampaignActive('2027-01-01','2027-01-03')}function offerCountdownMarkup(key){return '<div class="offer-countdown" data-offer-countdown="'+key+'" role="timer" aria-live="off"><span class="offer-countdown-sparkle" aria-hidden="true">✨</span><span class="offer-countdown-label"></span><strong class="offer-countdown-time"></strong></div>'}
function updateOfferCountdowns(){
  const bn=language()==='bn',ends={ayojon:Date.parse('2027-01-07T00:00:00+06:00'),halftime:Date.parse('2027-01-04T00:00:00+06:00')};
  document.querySelectorAll('[data-offer-countdown]').forEach(node=>{const remaining=Math.max(0,Math.ceil((ends[node.dataset.offerCountdown]-Date.now())/1000)),label=node.querySelector('.offer-countdown-label'),time=node.querySelector('.offer-countdown-time');
    if(remaining<=0){if(label)label.textContent=bn?'অফার শেষ':'Offer ended';if(time)time.textContent='';node.classList.add('offer-countdown-ended');return}
    const d=Math.floor(remaining/86400),h=Math.floor(remaining%86400/3600),m=Math.floor(remaining%3600/60),s=remaining%60,fmt=n=>new Intl.NumberFormat(bn?'bn-BD':'en-US',{minimumIntegerDigits:2}).format(n);
    if(label)label.textContent=bn?'অফার শেষ হতে বাকি':'Offer ends in';
    if(time)time.textContent=bn?`${fmt(d)} দিন · ${fmt(h)} ঘণ্টা · ${fmt(m)} মিনিট · ${fmt(s)} সেকেন্ড`:`${fmt(d)}d · ${fmt(h)}h · ${fmt(m)}m · ${fmt(s)}s`;
    node.classList.remove('offer-countdown-ended');
  });
}

function isProductAvailableNow(product){return product?.shop!==ROYAL_SHOP&&(product?.id!==HALF_TIME_COMBO_ID||isHalfTimeComboActive());}
function restaurantAvailabilityMessage(product){return product?.shop===ROYAL_SHOP?t('This restaurant is temporarily unavailable. Orders are paused.'):t('This restaurant is temporarily unavailable.');}
function cartHasUnavailableMeal(){return state.cart.some(row=>{const p=itemFor(row);return p?.restaurant&&!isProductAvailableNow(p)})}
function orderableCartRows(){return state.cart.filter(row=>{const p=itemFor(row);return p&&isProductAvailableNow(p)})}
function showCartForUnavailableMeal(){closePanels();openCart();toast(t('A restaurant menu item in your cart is no longer available. Remove it to continue.'));}
function overnightRestaurantNotice(){
  const bn=language()==='bn',night=isRestaurantPreorderWindow();
  if(!night) return '';
  const title=bn?'রাতের আগাম অর্ডার':'Overnight pre-orders';
  const note=bn?'কিছু রেস্টুরেন্ট রাত ১০টা থেকে সকাল ৮টা পর্যন্ত বন্ধ থাকে। তাই আগাম অর্ডার করুন।':'Some restaurants close from 10 PM to 8 AM. Please order in advance.';
  return `<aside class="restaurant-night-notice ${night?'is-night':''}" role="note"><span class="night-icon" aria-hidden="true">◷</span><div class="night-copy"><strong>${title}</strong><span>${note}</span></div>${night?`<span class="night-countdown" data-night-countdown>${formatRestaurantCountdown(secondsUntilRestaurantDaytime(),bn?'bn':'en')}</span>`:''}</aside>`;
}
let restaurantListScroll=0;
let selectedShopMenu=null;
let shopMenuReturn=null;
function returnToRestaurantList(fromHistory=false){
  if(!fromHistory&&history.state?.amarRestaurant){history.back();return}
  state.expandedShops.delete(state.selectedRestaurant);state.selectedRestaurant=null;state.search='';$('#searchInput').value='';renderProducts();
  requestAnimationFrame(()=>window.scrollTo({top:restaurantListScroll,behavior:'instant'}));
}
function returnFromShopMenu(fromHistory=false){
  if(!selectedShopMenu||!shopMenuReturn)return;
  if(!fromHistory&&history.state?.amarShopMenu){history.back();return}
  const previous=shopMenuReturn;state.expandedShops.delete(selectedShopMenu);selectedShopMenu=null;shopMenuReturn=null;
  state.category=previous.category;state.selectedRestaurant=previous.restaurant;state.search=previous.search;
  $('#searchInput').value=state.search;marketCarouselOverride=previous.override;
  renderCategories();renderProducts();
  requestAnimationFrame(()=>window.scrollTo({top:previous.scroll,behavior:'instant'}));
}
function openShopMenu(shop){
  if(selectedShopMenu===shop)return;
  shopMenuReturn={category:state.category,restaurant:state.selectedRestaurant,search:state.search,override:marketCarouselOverride,scroll:window.scrollY};
  selectedShopMenu=shop;state.expandedShops.add(shop);
  history.pushState({amarShopMenu:true},'',location.href);
  state.selectedRestaurant=null;state.search='';$('#searchInput').value='';marketCarouselOverride='';
  if(shop==='Amar Bazar Grocery')state.category='groceries';
  else if(shop==='Amar Bazar Medicine')state.category='medicines';
  else state.category='restaurants';
  renderCategories();renderProducts();
  requestAnimationFrame(()=>$('#products')?.scrollIntoView({behavior:'smooth',block:'start'}));
}
window.addEventListener('popstate',()=>{
  if(selectedShopMenu){returnFromShopMenu(true);return}
  if(state.selectedRestaurant)returnToRestaurantList(true);
});
function refreshFloatingBack(){
  const button=$('#floatingBack');if(!button)return;
  const active=Boolean(state.selectedRestaurant||state.category!=='all'||state.search);
  const header=$('.site-header');const height=header?.getBoundingClientRect().height||0;
  const nav=$('.mobile-market-nav');
  const navHeight=nav&&getComputedStyle(nav).display!=='none'?nav.getBoundingClientRect().height:0;
  const anchor=$('[data-restaurant-list]')||$('.menu-toggle-button[aria-expanded="true"]')||$('#market');
  button.hidden=!active||!anchor||anchor.getBoundingClientRect().top>=height+navHeight;
  button.style.setProperty('--header-height',(height+navHeight)+'px');
  const label=state.selectedRestaurant?(language()==='bn'?'সব রেস্টুরেন্ট':'All restaurants'):(language()==='bn'?'ফিরে যান':'Back');
  if(button.dataset.label!==label){button.dataset.label=label;button.innerHTML='<span aria-hidden="true">←</span><span>'+escapeHTML(label)+'</span>'}
}
function scrollToMarketStart(){
  const slider=$('#marketFeatureSlider');
  const target=slider&&!slider.hidden?slider:$('#products');
  target?.scrollIntoView({behavior:'smooth',block:'start'});
}
function goBackInMarket(){
  if(selectedShopMenu){returnFromShopMenu();return}
  if(state.selectedRestaurant){returnToRestaurantList();return}
  state.category='all';state.search='';$('#searchInput').value='';renderCategories();renderProducts();
  requestAnimationFrame(()=>$('#market')?.scrollIntoView({behavior:'smooth',block:'start'}));
}
window.addEventListener('scroll',refreshFloatingBack,{passive:true});
window.addEventListener('resize',refreshFloatingBack);
$('#floatingBack')?.addEventListener('click',goBackInMarket);
let lastNightWindow=isRestaurantPreorderWindow();
let lastMenuAfternoon=getDhakaClock().hour>=12;
let lastOfferState=isHalfTimeComboActive()+'|'+isAyojonAnniversaryOfferActive();
setInterval(()=>{const night=isRestaurantPreorderWindow(),afternoon=getDhakaClock().hour>=12;if(night!==lastNightWindow||afternoon!==lastMenuAfternoon){lastNightWindow=night;lastMenuAfternoon=afternoon;renderProducts()}const offerState=isHalfTimeComboActive()+'|'+isAyojonAnniversaryOfferActive();if(offerState!==lastOfferState){lastOfferState=offerState;renderProducts();if($('#cartDrawer')?.classList.contains('open'))renderCart();if($('#checkoutModal')?.classList.contains('open'))updateCheckoutEstimate()}const countdown=$('[data-night-countdown]');if(countdown)countdown.textContent=formatRestaurantCountdown(secondsUntilRestaurantDaytime(),language());updateOfferCountdowns()},1000);
function orderedRestaurantMenu(items,shop){
  if(shop!==DHANSHIRI_SHOP&&shop!==ROYAL_SHOP)return [...items];
  const afternoon=getDhakaClock().hour>=12;
  const priority=afternoon?(shop===DHANSHIRI_SHOP?'afternoon':'evening'):'morning';
  const rank=item=>item.serviceWindow===priority?0:item.serviceWindow?1:2;
  return [...items].sort((a,b)=>rank(a)-rank(b));
}
function restaurantPreviewItems(items,shop){
  const ordered=orderedRestaurantMenu(items,shop);
  if(shop===DHANSHIRI_SHOP||shop===ROYAL_SHOP){
    const first=ordered[0]?.serviceWindow;
    return [...ordered.filter(p=>p.serviceWindow===first),...ordered.filter(p=>p.serviceWindow!==first)].slice(0,3);
  }
  return [...ordered.filter(p=>p.featured),...ordered.filter(p=>!p.featured)].slice(0,3);
}
function renderProducts(){
  if(selectedShopMenu&&shopMenuReturn&&state.category!==('Amar Bazar Grocery'===selectedShopMenu?'groceries':'Amar Bazar Medicine'===selectedShopMenu?'medicines':'restaurants')){selectedShopMenu=null;shopMenuReturn=null}
  document.body.dataset.shopMenu=selectedShopMenu||'';
  document.body.dataset.marketView=state.category;
  document.body.dataset.marketPage=state.category==='all'&&!state.search.trim()?'home':'browse';
  const q=state.search.trim().toLowerCase();
  const preorderMode=state.category==='preorder'&&!q;
  const preorderHost=$('#preorder');if(preorderHost)preorderHost.hidden=!preorderMode;
  const productHost=$('#products');if(productHost)productHost.hidden=preorderMode;
  const medicineShop='Amar Bazar Medicine';
  const list=products.filter(p=>(p.id!==HALF_TIME_COMBO_ID||isHalfTimeComboActive())&&(q?p.category!=='medicine-request':productMatchesCategory(p,state.category))&&(!selectedShopMenu||p.shop===selectedShopMenu)&&(!state.selectedRestaurant||q||p.shop===state.selectedRestaurant)&&productSearchMatches(p,q));
  renderMarketCarousel();
  const groceryShop='Amar Bazar Grocery';
  const shopOrder=['Ayojon Restaurant','Ayojon Sweets','Bornali Mishti Bipani','Bhai Bondhu Dewti Mishtanna Bhandar & Confectionery','Half Time Cafe','Foods Hub','Royal Restaurant & Kebab Ghor','Live Pizza','Hungry Hunt','Dhaka Kacchi Bhai','Kacchi Ghor','Haji Biryani','Foodi Goodi','Tripti Fuchka, Chotpoti House & Jhalmuri','Mayer Doya Chotpoti & Fuchka House','Dhanshiri Hotel & Restaurant','Live Bakery'];
  const shops=[...new Set(list.filter(p=>p.restaurant||p.shop===groceryShop||p.shop===medicineShop).map(p=>p.shop))].sort((a,b)=>{if(a===medicineShop&&state.category==='medicines')return -1;if(b===medicineShop&&state.category==='medicines')return 1;if(a===groceryShop)return -1;if(b===groceryShop)return 1;return (shopOrder.indexOf(a)<0?999:shopOrder.indexOf(a))-(shopOrder.indexOf(b)<0?999:shopOrder.indexOf(b))});
  const medicineTools=$('#medicineTools');if(medicineTools)medicineTools.hidden=state.category!=='medicines';
  const card=(p,i)=>{
    const groupSelections=p.variantGroups?resolveVariantGroupSelections(p):null;
    const selected=p.variants?.find(v=>p.variantGroups?p.variantGroups.every(group=>v[group.id]===groupSelections[group.id]):v.label===state.variantSelections[p.id])||p.variants?.[0]||null;
    const displayName=translatedProductName(p);
    const price=selected?.price??p.price;const unit=selected?.unit??p.unit;
    const chosenAmount=Number(state.quantitySelections[p.id]??(p.customPrice?1:0));
    const quantityUnit=p.customPrice?(selected?.quantityUnit||p.unit):unit;
    const amountStep=['kg','litre'].includes(quantityUnit)?'0.1':'1';
    const amountMinimum=amountStep==='0.1'?'0.1':'1';
    const amountControl=p.customPrice?`<div class="grocery-amount-control"><button type="button" data-amount-step="${escapeHTML(p.id)}" data-delta="-1" aria-label="${t('Reduce')} ${escapeHTML(translatedProductName(p))} ${t('quantity')}">−</button><input type="number" inputmode="decimal" min="${amountMinimum}" step="${amountStep==='0.1'?'any':'1'}" value="${chosenAmount||amountMinimum}" data-amount-input="${escapeHTML(p.id)}" aria-label="${t('Custom quantity')} ${escapeHTML(translatedProductName(p))}"><span class="grocery-amount-unit">${escapeHTML(t(quantityUnit))}</span><button type="button" data-amount-step="${escapeHTML(p.id)}" data-delta="1" aria-label="${t('Increase')} ${escapeHTML(translatedProductName(p))} ${t('quantity')}">+</button></div>`:'';
    const picker=p.variantGroups?p.variantGroups.map(group=>{const options=optionsForVariantGroup(p,group,groupSelections);return `<div class="product-option-label">${escapeHTML(t(group.label))}</div><div class="menu-size-options" role="group" aria-label="${escapeHTML(displayName)} ${escapeHTML(t(group.label))}">${options.map(option=>`<button type="button" class="menu-size-option ${option.value===groupSelections[group.id]?'active':''}" data-variant-group-select="${escapeHTML(p.id)}" data-group="${escapeHTML(group.id)}" data-value="${escapeHTML(option.value)}" aria-pressed="${option.value===groupSelections[group.id]}"><span>${escapeHTML(t(option.label))}</span></button>`).join('')}</div>`}).join(''):p.variants?`<div class="product-option-label">${t('Preferred type, brand or pack')}</div><div class="menu-size-options" role="group" aria-label="${escapeHTML(displayName)} options">${p.variants.map(v=>`<button type="button" class="menu-size-option ${v.label===selected?.label?'active':''}" data-size-select="${escapeHTML(p.id)}" data-size="${escapeHTML(v.label)}" aria-pressed="${v.label===selected?.label}"><span>${escapeHTML(t(v.label))}</span>${v.price!=null?priceCompareMarkup(p,v.price):''}</button>`).join('')}</div>`:'';
    const shownPrice=p.customPrice?t('Price confirmed on WhatsApp'):priceCompareMarkup(p,price);const closed=Boolean(p.restaurant&&!isProductAvailableNow(p));
    return `<article id="product-card-${escapeHTML(p.id)}" class="product-card ${closed?'restaurant-product-closed':''}" style="animation-delay:${i*25}ms"><div class="product-art" data-kind="${escapeHTML(p.kind)}">${productPhotoMarkup(p,`${displayName} ${t('photo')}`)}</div><div class="product-info">${closed?`<span class="restaurant-closed-badge">${escapeHTML(t('Currently unavailable'))}</span><span class="restaurant-availability-note">${escapeHTML(p.id===HALF_TIME_COMBO_ID?(language()==='bn'?'কম্বো অফারটি ১–৩ জানুয়ারি ২০২৭ পর্যন্ত':'Combo offer is valid Jan 1–3, 2027'):restaurantAvailabilityMessage(p))}</span>`:''}<span class="product-shop">${t(p.shop)}</span>${p.preOrderOnly?`<span class="preorder-label">${escapeHTML(t('Pre-order'))}</span>`:''}<h3><button class="product-name-button" data-product-details="${escapeHTML(p.id)}">${escapeHTML(displayName)}</button></h3>${picker}${amountControl}<p>${p.id===HALF_TIME_COMBO_ID?escapeHTML(language()==='bn'?'নববর্ষ কম্বো: ২ মিট বক্স + ২ বার্গার + ২ চিকেন ফ্রাই · অফার ১–৩ জানুয়ারি ২০২৭':'New Year combo: 2 Meat Boxes + 2 Burgers + 2 Chicken Fry · valid Jan 1–3, 2027')+offerCountdownMarkup('halftime'):escapeHTML(t(p.priceNote||'Sample price · confirm with shop'))}</p><div class="product-bottom"><span class="product-price">${shownPrice}<small>${escapeHTML(p.customPrice?t('Shop confirms final price'):t(unit||'per serving'))}</small></span><button class="add-button" data-add="${escapeHTML(p.id)}" data-amount="${p.customPrice?chosenAmount:''}" data-variant-size="${selected?escapeHTML(selected.label):''}" ${closed?'disabled aria-disabled="true"':''} aria-label="${t('Add')} ${escapeHTML(displayName)}${p.customPrice?' '+chosenAmount+' '+escapeHTML(t(quantityUnit)):''} ${t('to cart')}">${icon('plus')}</button></div></div></article>`;
  };
  const groceries=list.filter(p=>!p.restaurant&&p.shop!=='Amar Bazar Grocery').map(card).join('');
  const restaurantDirectoryActive=state.category==='restaurants'&&!q&&!state.selectedRestaurant&&!selectedShopMenu;
  const restaurantDirectory=restaurantDirectoryActive?(()=>{
    const restaurantShops=[...new Set(products.filter(p=>p.restaurant&&p.category!=='medicine-request').map(p=>p.shop))].sort((a,b)=>(shopOrder.indexOf(a)<0?999:shopOrder.indexOf(a))-(shopOrder.indexOf(b)<0?999:shopOrder.indexOf(b)));
    const cards=restaurantShops.map(shop=>{
      const items=products.filter(p=>p.restaurant&&p.shop===shop&&p.category!=='medicine-request');
      const afternoon=getDhakaClock().hour>=12;
      const preferredName=shop===ROYAL_SHOP?(afternoon?'Chicken Chap':'Singara'):shop===DHANSHIRI_SHOP?(afternoon?'Chicken Grill (Quarter)':'Singara'):null;
      const preferred=preferredName?items.find(p=>p.name===preferredName&&isProductAvailableNow(p)):null;
      const featured=preferred||items.filter(isProductAvailableNow).filter(p=>p.featured).sort((a,b)=>(a.featuredRank??999)-(b.featuredRank??999))[0]||items[0];
      const partner=restaurantPartners[shop],name=language()==='bn'?(partner?.nameBn||t(shop)):shop;
      const artwork=productPhotoMarkup(featured,translatedProductName(featured));
      const initials=shop.split(/\s+/).filter(Boolean).slice(0,2).map(word=>word[0]).join('').toUpperCase();
      const badge='<span class="restaurant-name-badge" aria-hidden="true"><span>'+escapeHTML(initials)+'</span>'+(partner?.logo?'<img src="'+escapeHTML(partner.logo)+'" alt="" loading="lazy" onerror="this.remove()">':'')+'</span>';
      return '<button type="button" class="restaurant-directory-card restaurant-food-card" data-restaurant-select="'+escapeHTML(shop)+'"><span class="restaurant-food-cover">'+artwork+'</span><span class="restaurant-directory-info"><b class="restaurant-name-line">'+badge+'<span>'+escapeHTML(name)+'</span></b>'+(shop===ROYAL_SHOP?'<small class="restaurant-unavailable-flag">'+escapeHTML(t('Currently unavailable'))+'</small>':'')+'<small>'+escapeHTML(translatedProductName(featured))+'</small></span></button>'
    }).join('');
    const heading=language()==='bn'?'রেস্টুরেন্টসমূহ':'Restaurants';
    return '<div class="restaurant-directory"><div class="restaurant-directory-heading"><button type="button" class="directory-back" data-market-home aria-label="'+escapeHTML(t('Back'))+'">←</button><h3>'+heading+'</h3></div>'+overnightRestaurantNotice()+'<div class="restaurant-directory-grid">'+cards+'</div></div>'
  })():'';
  const shopMenuHeader=false?'<div class="restaurant-menu-return"><button type="button" data-shop-menu-back>← '+escapeHTML(language()==='bn'?'ফিরে যান':'Back')+'</button><strong>'+escapeHTML(t(selectedShopMenu))+'</strong></div>':'';
  const selectedRestaurantHeader=state.category==='restaurants'&&state.selectedRestaurant?'<div class="restaurant-menu-return"><button type="button" data-restaurant-list><span aria-hidden="true">←</span> '+escapeHTML(language()==='bn'?'সব রেস্টুরেন্ট': 'All restaurants')+'</button><strong>'+escapeHTML(t(state.selectedRestaurant))+'</strong></div>'+overnightRestaurantNotice():'';
  const searchSummary=q&&state.category==='restaurants'?'<p class="restaurant-search-summary">'+escapeHTML(t('Results across'))+' '+new Set(list.map(p=>p.shop)).size+' '+escapeHTML(t('restaurants'))+'</p>':'';
  const menus=shops.map(shop=>{
    const allShopItems=list.filter(p=>p.shop===shop);const isDhanshiri=shop===DHANSHIRI_SHOP;const isRoyal=shop===ROYAL_SHOP;const isMedicine=shop===medicineShop;const items=orderedRestaurantMenu(allShopItems,shop);const expanded=state.expandedShops.has(shop)||q.length>0||state.category==='drinks'||state.category==='rice'||state.category==='daily'||(state.category==='groceries'&&shop==='Amar Bazar Grocery')||(state.category==='medicines'&&isMedicine);
    const featured=items.filter(p=>p.featured).sort((a,b)=>(a.featuredRank??0)-(b.featuredRank??0));
    const shown=expanded?items:(items.some(p=>p.restaurant)?restaurantPreviewItems(items,shop):(featured.length?featured:items).slice(0,3));
    const isGrocery=shop==='Amar Bazar Grocery';
    const cats=[...new Set(shown.map(p=>p.menuCategory||'Menu'))];
    const sections=expanded?`${isGrocery&&featured.length?`<section class="menu-category"><h4>${t('Top Selling')}</h4><div class="product-grid featured-products">${featured.map(card).join('')}</div></section>`:''}${cats.map(cat=>`<section class="menu-category"><h4>${escapeHTML(t(cat))}</h4><div class="product-grid">${shown.filter(p=>(p.menuCategory||'Menu')===cat&&(!isGrocery||!p.featured)).map(card).join('')}</div></section>`).join('')}`:`<div class="product-grid featured-products">${shown.map(card).join('')}</div>`;
    const remaining=Math.max(0,items.length-shown.length);const partner=restaurantPartners[shop];
    const nameBn='';
    const logo=partner?.logo?`<img class="restaurant-logo" src="${escapeHTML(partner.logo)}" alt="${escapeHTML(language()==='bn'?`${t(shop)} লোগো`:`${shop} logo`)}" loading="lazy">`:'';
    const note=isRoyal?'This restaurant is temporarily unavailable. Orders are paused.':isMedicine?'Search or enter any medicine above. Pharmacy staff confirm exact product, pack, availability and price; prescription items are reviewed by a pharmacist.':isDhanshiri?'Breakfast and afternoon snack items can be ordered at any time. The restaurant will confirm availability.':isRoyal?'Breakfast and evening items can be ordered at any time. The restaurant will confirm availability.':isGrocery?'Product photos are illustrative; we’ll confirm exact brand, stock and price with you on WhatsApp.':partner?'Menu and prices transcribed from the supplied partner menu · availability confirmed by phone.':shop==='Half Time Cafe'?'Prices transcribed from the supplied cafe menu · availability is confirmed by phone.':'Menu sample · availability and final price will be confirmed by phone.';
    const offerNotice=shop===AYOJON_SHOP&&isAyojonAnniversaryOfferActive()?'<div class="ayojon-anniversary-notice"><strong>'+ (language()==='bn'?'আয়োজনের ৫ বছর পূর্তি':'Ayojon’s 5th Anniversary') +'</strong><span>'+ (language()==='bn'?'৩১ ডিসেম্বর ২০২৬ থেকে ৬ জানুয়ারি ২০২৭ পর্যন্ত সব পণ্যে ১০% ছাড়':'10% off all items · Dec 31, 2026 – Jan 6, 2027') +'</span>'+offerCountdownMarkup('ayojon')+'</div>':'';
    const timeStatus='';
    const partnerContact=partner?.phone?`<p class="restaurant-contact-meta">📍 ${escapeHTML(t(partner.location||''))}<br/><a href="tel:${escapeHTML(partner.phoneLink||partner.phone)}">📞 ${escapeHTML(t('Call'))}: ${escapeHTML(partner.phone)}</a></p>`:'';
    const menuContent=`${offerNotice}${sections}${!expanded&&remaining?`<button class="more-menu-button" data-shop-toggle="${escapeHTML(shop)}">${t('View')} ${remaining} ${t('more menu items')} <span>↓</span></button>`:''}`;
    return `<section class="shop-product-group restaurant-group"><div class="shop-group-heading"><div class="restaurant-heading-copy">${logo}<div><h3><button class="shop-menu-toggle" data-shop-toggle="${escapeHTML(shop)}" aria-expanded="${expanded}">${escapeHTML(t(shop))}<span aria-hidden="true">${expanded?'−':'+'}</span></button>${nameBn}</h3>${shop==='Live Pizza'?'':`<p>${escapeHTML(t(note))}</p>${partnerContact}`}</div></div><button class="partner-pill menu-toggle-button" data-shop-toggle="${escapeHTML(shop)}" aria-expanded="${expanded}">${expanded?t('Close menu'):t('View menu')}</button></div>${isRoyal?`<div class="restaurant-unavailable-notice" role="status"><strong>${escapeHTML(t('Royal Restaurant is temporarily closed'))}</strong><span>${escapeHTML(t('Orders from this restaurant are paused for now.'))}</span></div>`:''}${menuContent}</section>`;
  }).join('');
  const noResults=state.category==='medicines'?t('Enter any brand or generic medicine name above to request availability.'):t('No matching items. Try another search or category.');
  const hasRestaurants=list.some(product=>product.restaurant);$('#products').innerHTML=restaurantDirectoryActive?restaurantDirectory:(list.length?shopMenuHeader+selectedRestaurantHeader+searchSummary+groceries+menus:`<div class="no-results">${escapeHTML(noResults)}</div>`);
  requestAnimationFrame(refreshFloatingBack);
  $$('[data-restaurant-select]').forEach(button=>button.onclick=()=>{restaurantListScroll=window.scrollY;history.pushState({...history.state,amarRestaurant:true},'',location.href);state.selectedRestaurant=button.dataset.restaurantSelect;state.expandedShops.add(state.selectedRestaurant);renderProducts();requestAnimationFrame(()=>document.querySelector('#products')?.scrollIntoView({behavior:'smooth',block:'start'}))});
  $$('[data-market-home]').forEach(button=>button.onclick=goBackInMarket);
  $$('[data-restaurant-list]').forEach(button=>button.onclick=()=>returnToRestaurantList());
  $$('[data-variant-group-select]').forEach(b=>b.onclick=()=>{const id=b.dataset.variantGroupSelect;state.variantGroupSelections[id]||={};state.variantGroupSelections[id][b.dataset.group]=b.dataset.value;state.quantitySelections[id]=1;renderProducts()});
  $$('[data-size-select]').forEach(b=>b.onclick=()=>{state.variantSelections[b.dataset.sizeSelect]=b.dataset.size;state.quantitySelections[b.dataset.sizeSelect]=1;renderProducts()});
  $$('[data-amount-input]').forEach(input=>input.oninput=()=>{const amount=Number(input.value);if(Number.isFinite(amount)&&amount>0)state.quantitySelections[input.dataset.amountInput]=amount;const addButton=$(`[data-add="${input.dataset.amountInput}"]`);if(addButton)addButton.dataset.amount=input.value});
  $$('[data-amount-step]').forEach(b=>b.onclick=()=>{const p=products.find(item=>item.id===b.dataset.amountStep);const input=$(`[data-amount-input="${p.id}"]`);const current=Number(input?.value||state.quantitySelections[p.id]||1);const step=p.quantityStep||1;state.quantitySelections[p.id]=Math.max(step,current+Number(b.dataset.delta)*step);renderProducts()});
  $$('[data-add]').forEach(b=>b.onclick=()=>{const input=$(`[data-amount-input="${b.dataset.add}"]`);if(input){const amount=Number(input.value);if(!Number.isFinite(amount)||amount<Number(input.min)){input.focus();return}state.quantitySelections[b.dataset.add]=amount;addToCart(b.dataset.add,b.dataset.variantSize||'',amount);return}addToCart(b.dataset.add,b.dataset.variantSize||'',Number(b.dataset.amount)||undefined)});
  $$('[data-shop-menu-back]').forEach(b=>b.onclick=()=>returnFromShopMenu());
  $$('[data-shop-toggle]').forEach(b=>b.onclick=()=>{const shop=b.dataset.shopToggle;
    if(selectedShopMenu===shop){returnFromShopMenu();return}
    if(state.selectedRestaurant===shop){returnToRestaurantList();return}
    openShopMenu(shop);
  });
}function visibleCartAnchor(){const mobile=matchMedia('(max-width:760px)').matches;return (mobile?$('#bottomCart'):$('#cartOpen'))||$('#cartOpen')||$('#bottomCart')}
let cartFunMessageIndex=0;
function showCartFunNote(anchor,thanks=false,product=null){
  if(!anchor)return;
  const bn=language()==='bn';
  const name=product?(bn?translatedProductName(product):product.name):'';
  const tasty=!!product&&(!!product.restaurant||/bakery|cafe|sweet|mishti|hotel|restaurant/i.test(product.shop||''));
  const foodBn=[
    `এই ${name}ডা বাসায় গেলে নাস্তা জমবো—আর কী লাগবো কন!`,
    `পছন্দডা এক্কেরে জম্পেশ! ${name}ডা কার্টে, আরেকটু ঘুইরা দেইখেন!`,
    `এইবার ${name}ডা নিলে—বাসার সবাই কইবো, বাহ্!`,
    `গরম গরম খাইলে মজাডা ডাবল—${name}ডা কার্টে রইল!`,
    `মুখে পানি আইছে নি? ${name}ডা কিন্তু দারুণ পছন্দ!`,
    `চায়ের লগে ${name}ডা হলে আড্ডাডা জমে যাইবো!`,
    `আজকের খাওনটা হইবো জমকালো—${name}ডা যোগ হইছে!`,
    `এক কামড়েই মন খুশি—${name}ডা বাসায় নিয়া যান!`,
    `আপনের রুচি আছে দেখি! ${name}ডা বেশ মজার জিনিস!`,
    `খিদাডারে আর অপেক্ষা করাইয়েন না—${name}ডা কার্টে!`,
    `পরিবারের লগে ভাগ কইরা খান—${name}ডা দারুণ জমবো!`,
    `আরেকটা পছন্দের কিছু দেইখেন, ${name}ডার লগে মানাইবো!`
  ];
  const generalBn=[
    `এই ${name}ডা কাজে লাগবো—আর কী দরকার, তালিকাডা মিলাই লন!`,
    `বুদ্ধির কেনাকাটা! ${name}ডা কার্টে রইল, আরেকটু দেইখেন!`,
    `আপনের বাজারের ঝুলিতে ${name}ডা যোগ হইছে—আর কিছু লাগবো?`,
    `একটা ঠিকঠাক পছন্দ হইছে—${name}ডা নিলেন, আর কী নেবেন?`,
    `বাসার দরকারি জিনিস একে একে গুছান—${name}ডা যোগ হইছে!`,
    `এইবার বাজারে আসা সার্থক—${name}ডা কার্টে রইল!`,
    `দেইখা-শুনা পছন্দ করছেন! ${name}ডার লগে আর কী লাগবো?`,
    `তালিকাডা ছোট হইতেছে—${name}ডা কার্টে, বাকি কী আছে?`,
    `আমার বাজারে ঘুইরা আরেকটা দরকারি জিনিসও খুঁজে লন!`,
    `আপনের পছন্দ, আমাগো ডেলিভারি—${name}ডা যোগ হইছে!`,
    `বাজারের কাজ সহজ হইলো—${name}ডা কার্টে রইল!`,
    `আরেকটু ঘুইরা দেইখেন, দরকারি জিনিস বাদ পইড়া যায় নি তো?`
  ];
  const foodEn=[
    `${name} will make snack time special — what else should we add?`,
    `Lovely pick! ${name} is in your cart; have another look around.`,
    `Bring ${name} home and make everyone say “nice choice!”`,
    `Best enjoyed fresh — ${name} is ready for your cart.`,
    `That sounds tasty! What would go well with ${name}?`,
    `Tea-time plans: ${name} is a fine start.`,
    `A little treat makes the day — ${name} is added.`,
    `Share ${name} with the family and enjoy the moment.`,
    `Your taste is on point — ${name} is a tempting choice.`,
    `Hunger called; ${name} answered. Anything else?`,
    `Make your meal extra nice with ${name}.`,
    `What a pick! See if another favourite pairs with ${name}.`
  ];
  const generalEn=[
    `Useful pick! ${name} is in your cart — what else is on your list?`,
    `Smart shopping starts here. Have another look for ${name}'s perfect pair.`,
    `One more thing sorted: ${name}. Anything else for home?`,
    `Good choice — ${name} is added. Keep browsing at your own pace.`,
    `Your shopping list is coming together with ${name}.`,
    `A handy find! What else would make your day easier?`,
    `Nice one — ${name} is in. Check if you missed a daily essential.`,
    `Your picks, delivered with care. What else do you need?`,
    `Cart is looking useful! Add anything else you need.`,
    `Great choice. Take a quick look for one more household essential.`,
    `One good find after another — what should we find next?`,
    `Amar Bazar makes the market easier; keep exploring!`
  ];
  let messages;
  if(product) messages=bn?(tasty?foodBn:generalBn):(tasty?foodEn:generalEn);
  else if(bn&&thanks) messages=[
    'আমিশাপাড়া বাজার অহন ডিজিটাল—আমার বাজারের লগে! পাশে থাহনের লাই ধন্যবাদ।',
    'আমার বাজারের লগে কেনাকাটা করার লাই মন থেইকা ধন্যবাদ!',
    'আপনের বাজার, আপনের পছন্দ—আমাগো লগে থাকার লাই ধন্যবাদ!',
    'কার্ট ভরছে, বাজারও জমছে—বিশ্বাস রাখার লাই ধন্যবাদ!'
  ];
  else if(bn) messages=[
    'কার্টে জিনিস উঠছে—আর কী কী লাগবো, একবার দেইখেন!',
    'বাজারের তালিকাডা মিলাই লন, কিছু বাদ পড়ছে নি তো?',
    'আপনের পছন্দের জিনিস কার্টে রইল—আর কিছু খুঁজবো?',
    'আমিশাপাড়া বাজার অহন ডিজিটাল—আমার বাজারের লগে বাজার করেন!'
  ];
  else if(thanks) messages=[
    'Thanks for shopping with Amar Bazar!',
    'Your picks make our market smile — thank you!',
    'Amishapara Bazar is digital now, with Amar Bazar. Thanks for being here!',
    'Thanks for trusting us with your shopping!'
  ];
  else messages=[
    'Added to your cart — what else is on your list?',
    'Your picks are coming together. Keep exploring!',
    'Amar Bazar makes shopping easier — see what else you need.',
    'Cart is ready for another useful find!'
  ];
  const rect=anchor.getBoundingClientRect(),note=document.createElement('div');
  note.className='cart-fun-note';note.setAttribute('role','status');note.setAttribute('aria-live','polite');
  note.textContent=messages[cartFunMessageIndex++%messages.length];
  const left=Math.max(12,Math.min(window.innerWidth-276,rect.left+rect.width/2-132));
  note.style.left=left+'px';
  note.style.top=(matchMedia('(max-width:760px)').matches?Math.max(8,rect.top-82):Math.min(window.innerHeight-54,rect.bottom+8))+'px';
  document.body.append(note);setTimeout(()=>note.remove(),2600)
}
function flyAddedItemToCart(button){if(!button||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const badge=visibleCartAnchor();if(!badge)return;const from=button.getBoundingClientRect(),to=badge.getBoundingClientRect(),startX=from.left+from.width/2-10,startY=from.top+from.height/2-10,dx=to.left+to.width/2-startX,dy=to.top+to.height/2-startY,controlX=dx*.5+(dy<0?20:-20),controlY=dy*.5-72,token=document.createElement('span');token.className='cart-fly-token';token.setAttribute('aria-hidden','true');token.textContent='🛒';token.style.left=startX+'px';token.style.top=startY+'px';document.body.append(token);const points=[0,.22,.46,.72,1].map(t=>{const u=1-t,x=2*u*t*controlX+t*t*dx,y=2*u*t*controlY+t*t*dy;return{transform:'translate('+x+'px,'+y+'px) scale('+(t===0?.55:t===1?.3:1.08)+') rotate('+(t*24-12)+'deg)',opacity:t===0?0:t===1?.12:1,offset:t}});const animation=token.animate(points,{duration:620,easing:'cubic-bezier(.18,.72,.25,1)'});animation.onfinish=()=>token.remove();animation.oncancel=()=>token.remove()}
function addToCart(id,variantSize='',amount){const p=products.find(item=>item.id===id);if(p&&!isProductAvailableNow(p)){toast(t('This menu time has ended. Please choose from the current menu.'));renderProducts();return}const row=state.cart.find(x=>x.id===id&&(x.variantSize||'')===variantSize);const addAmount=p?.customPrice?Number(amount||state.quantitySelections[id]||1):1;row?row.qty=Number((row.qty+addAmount).toFixed(3)):state.cart.push({id,qty:addAmount,...(variantSize?{variantSize}:{})});save();renderCartBadge();const b=$(`[data-add="${id}"]`);if(b){b.animate([{transform:'scale(1)'},{transform:'scale(1.18) rotate(5deg)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'});flyAddedItemToCart(b)}showCartFunNote(visibleCartAnchor(),false,p)}
function renderCartBadge(){const n=state.cart.reduce((a,b)=>a+b.qty,0);$('#cartCount').textContent=n;$('#bottomCartCount').textContent=n;$('#cartOpen').classList.toggle('bump',n>0)}
function handleWhatsAppReturn(){
  let pending;
  try{pending=JSON.parse(sessionStorage.getItem('amarWhatsAppPendingReturn')||'null')}catch{return}
  if(!pending)return;
  if(Date.now()-Number(pending.createdAt)>30*60*1000){sessionStorage.removeItem('amarWhatsAppPendingReturn');return}
  if(JSON.stringify(state.cart)!==pending.cartFingerprint){sessionStorage.removeItem('amarWhatsAppPendingReturn');return}
  sessionStorage.removeItem('amarWhatsAppPendingReturn');
  state.cart=(pending.remainingCart||[]).map(row=>({...row}));
  save();
  renderCartBadge();
  renderCart();
  const host=$('#whatsappHandoff');
  if(host){
    host.innerHTML='<div class="confirm-card whatsapp-handoff-card"><h3>'+t('Returned from WhatsApp?')+'</h3><p>'+t('Your cart was cleared after WhatsApp opened. The order is received only if you pressed Send. If you did not send it, restore your cart.')+'</p><button class="button ghost" id="restoreWhatsAppCart" type="button">'+t('Restore cart')+'</button></div>';
    $('#restoreWhatsAppCart').onclick=()=>{state.cart=pending.cart.map(row=>({...row}));save();renderCartBadge();renderCart();host.replaceChildren();toast(t('Cart restored.'))};
  }
  toast(t('Cart cleared after WhatsApp return. The order is not confirmed until it is sent and verified.'));
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')handleWhatsAppReturn()});
window.addEventListener('pageshow',handleWhatsAppReturn);
function itemFor(row){return products.find(p=>p.id===row.id)}
const AYOJON_SHOP='Ayojon Restaurant';
function isAyojonAnniversaryOfferActive(){
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const date=Object.fromEntries(parts.map(part=>[part.type,part.value]));
  const year=Number(date.year),month=Number(date.month),day=Number(date.day);
  return (year===2026&&month===12&&day>=31)||(year===2027&&month===1&&day<=6);
}
function hasAyojonAnniversaryDiscount(product){return product?.shop===AYOJON_SHOP&&isAyojonAnniversaryOfferActive()}
function discountedAyojonPrice(product,price){const amount=Number(price||0);return hasAyojonAnniversaryDiscount(product)?Math.round(amount*0.9):amount}
function priceCompareMarkup(product,price){const amount=Number(price||0);if(!hasAyojonAnniversaryDiscount(product))return money(amount);return '<span class="promo-price-pair"><s>'+money(amount)+'</s><strong>'+money(discountedAyojonPrice(product,amount))+'</strong></span>'}
function lineOriginalPrice(row){const p=itemFor(row);return Number(p?.variants?.find(v=>v.label===row.variantSize)?.price??p?.price??0)}
function linePrice(row){const p=itemFor(row);if(p?.customPrice)return null;return discountedAyojonPrice(p,lineOriginalPrice(row))}
function lineUnit(row){const p=itemFor(row),variant=p?.variants?.find(v=>v.label===row.variantSize);if(p?.customPrice)return variant?.quantityUnit||(variant?.brand?p.unit:(row.variantSize||p.unit||''));return variant?.unit||p?.unit||''}
function subtotal(rows=orderableCartRows()){if(rows.some(row=>itemFor(row)?.customPrice))return null;return rows.reduce((sum,row)=>sum+linePrice(row)*row.qty,0)}
function areaFee(areaId,unionId){const area=deliveryAreas.find(a=>a.id===areaId||a.name===areaId);return area&&(unionId===undefined||(area.union||deliveryUnionForName(area.name))===unionId)?Number(area.fee):null}
function deliveryCartMix(rows=orderableCartRows()){const cartProducts=rows.map(itemFor).filter(Boolean),restaurantShops=[...new Set(cartProducts.filter(product=>product.restaurant).map(product=>product.shop))],sourceShops=[...new Set(cartProducts.map(product=>product.shop).filter(Boolean))],hasRestaurant=restaurantShops.length>0,hasGrocery=cartProducts.some(product=>product.shop==='Amar Bazar Grocery'),hasMedicine=cartProducts.some(product=>product.category==='medicine-request'||product.kind==='medicine'||product.shop==='Amar Bazar Medicine'),groceryKg=Number(rows.reduce((sum,row)=>{const product=itemFor(row);return product?.shop==='Amar Bazar Grocery'&&String(lineUnit(row)).toLowerCase()==='kg'?sum+Number(row.qty||0):sum},0).toFixed(2));return{cartProducts,restaurantShops,sourceShops,sourceCount:sourceShops.length,hasRestaurant,hasGrocery,hasMedicine,groceryKg}}
function deliverySurchargeEntries(rows=orderableCartRows()){const mix=deliveryCartMix(rows),entries=[];if(mix.sourceCount>1)entries.push({label:'Multiple-source delivery surcharge',amount:mix.sourceCount*10});if(mix.hasGrocery&&mix.groceryKg>2)entries.push({label:'Grocery weight surcharge (each kg above 2 kg)',amount:Number(((mix.groceryKg-2)*10).toFixed(2))});return entries}
function deliverySurchargeTotal(rows=orderableCartRows()){return Number(deliverySurchargeEntries(rows).reduce((sum,entry)=>sum+entry.amount,0).toFixed(2))}
function groceryWeightFee(rows=orderableCartRows()){const mix=deliveryCartMix(rows);return mix.hasGrocery&&mix.groceryKg>2?Number(((mix.groceryKg-2)*10).toFixed(2)):0}
function deliveryPolicyNotes(rows=orderableCartRows()){const mix=deliveryCartMix(rows),entries=deliverySurchargeEntries(rows),notes=[];if(mix.sourceCount>1)notes.push(t('Multiple order sources')+' ('+mix.sourceCount+') '+t('add')+' '+money(mix.sourceCount*10)+' '+t('in source delivery fees (৳10 per source).'));if(mix.hasGrocery&&mix.groceryKg>2)notes.push(t('Grocery orders over 2 kg: each kg above 2 kg adds')+' '+money(10)+' ('+t('current grocery weight surcharge')+': '+money(groceryWeightFee(rows))+'). '+t('This stacks with any multiple-source fee.'));else if(mix.hasGrocery)notes.push(t('Grocery orders up to 2 kg have no extra weight charge; the area delivery fee still applies.'));if(!entries.length&&(mix.sourceCount||mix.hasGrocery||mix.hasMedicine))notes.push(t('For one delivery source, only the area delivery fee applies.'));if(entries.length)notes.push(t('For a large or multi-shop order, you may discuss the delivery fee with us on WhatsApp. The final fee is confirmed before order acceptance.'));return notes}
function orderGuidance(){const cartProducts=orderableCartRows().map(itemFor).filter(Boolean),mix=deliveryCartMix(),hasGrocery=mix.hasGrocery,hasMedicine=mix.hasMedicine,hasPreorder=cartProducts.some(product=>product.category==='preorder'||product.orderType==='preorder'||product.shop==='Amar Bazar Pre-Order'),hasFood=mix.hasRestaurant;const notes=[];if(cartProducts.some(product=>hasAyojonAnniversaryDiscount(product)))notes.push(language()==='bn'?'আয়োজনের ৫ বছর পূর্তি উপলক্ষে ১০% ছাড় প্রয়োগ হয়েছে; দোকান চূড়ান্ত অর্ডার নিশ্চিত করবে।':'Ayojon’s 5th anniversary 10% discount is applied; the shop will confirm the final order.');if(hasFood&&isRestaurantPreorderWindow())notes.push(language()==='bn'?'রাতের রেস্টুরেন্ট অর্ডার আগাম অনুরোধ হিসেবে WhatsApp-এ যাবে। দোকান সময় ও প্রাপ্যতা নিশ্চিত করবে।':'Overnight restaurant items will be sent as advance requests on WhatsApp. The shop will confirm timing and availability.');if(hasFood)notes.push(t('Food orders: after your order is confirmed, allow 30 minutes for preparation before rider pickup. Travel time after pickup depends on your area distance. The restaurant confirms availability and menu price; area delivery fee applies.'));if(hasGrocery)notes.push(t('Grocery orders: choose the item and quantity or pack. The shop confirms stock and price on WhatsApp.'));if(hasMedicine)notes.push(t('Medicine orders: pharmacy confirms the exact medicine, strength, stock and price. A pharmacist reviews prescription medicines.'));if(hasPreorder)notes.push(t('Pre-orders: selected options, availability and delivery timing will be confirmed with you on WhatsApp.'));notes.push(...deliveryPolicyNotes());if(!notes.length)notes.push(t('Pre-orders: selected options, availability and delivery timing will be confirmed with you on WhatsApp.'));return notes}
function orderGuidanceMarkup(){return '<ul class="order-guidance-list">'+orderGuidance().map(note=>'<li>'+escapeHTML(note)+'</li>').join('')+'</ul>'}
function excludedCartMessage(){return state.cart.length>orderableCartRows().length?(language()==='bn'?'কার্টে থাকা অনুপলব্ধ পণ্যগুলো মোট হিসাব ও অর্ডার থেকে বাদ দেওয়া হয়েছে।':'Unavailable items in your cart are excluded from the total and order.'):''}
function updateCheckoutEstimate(){
  const rows=orderableCartRows(),sub=subtotal(rows),areaId=$('#custArea')?.value,unionId=$('#custUnion')?.value,fee=areaFee(areaId,unionId),kgFee=groceryWeightFee(rows),sourceFee=deliverySurchargeTotal(rows)-kgFee;
  if($('#checkoutItemCount'))$('#checkoutItemCount').textContent=rows.reduce((sum,row)=>sum+row.qty,0)+' '+t('items');
  if($('#checkoutSubtotal'))$('#checkoutSubtotal').textContent=sub===null?t('To be confirmed with the shop'):money(sub)+' · '+t('estimate');
  if($('#checkoutExcludedNotice'))$('#checkoutExcludedNotice').textContent=excludedCartMessage();
  if($('#deliveryFeeValue'))$('#deliveryFeeValue').textContent=!rows.length?'—':fee===null?t('Choose area'):money(fee);
  if($('#sourceDeliveryFeeValue'))$('#sourceDeliveryFeeValue').textContent=sourceFee>0?money(sourceFee):t('Not applicable');
  if($('#groceryWeightFeeValue'))$('#groceryWeightFeeValue').textContent=kgFee>0?money(kgFee):t('Not applicable');
  const deliveryTotal=fee===null?null:fee+sourceFee+kgFee;
  if($('#estimatedTotal'))$('#estimatedTotal').textContent=!rows.length?(language()==='bn'?'অর্ডারযোগ্য পণ্য নেই':'No available items'):fee===null?t('Choose area'):sub===null?t('After shop confirms product prices')+' · '+t('Delivery estimate:')+' '+money(deliveryTotal):money(sub+deliveryTotal);
  if($('#whatsappOrder'))$('#whatsappOrder').disabled=!rows.length;
  const online=$('#checkoutForm button[type="submit"]');if(online)online.disabled=!rows.length||rows.some(row=>itemFor(row)?.customPrice);
}
function populateCheckoutAreas(unionId){const select=$('#custArea');if(!select)return;const areas=unionId?deliveryAreas.filter(area=>(area.union||deliveryUnionForName(area.name))===unionId):[];select.disabled=!unionId;select.innerHTML='<option value="">'+t(unionId?'Choose your area':'Choose union first')+'</option>'+areas.map(area=>'<option value="'+escapeHTML(area.id||area.name)+'" data-fee="'+area.fee+'" data-area-id="'+escapeHTML(area.id||'')+'">'+escapeHTML(t(area.name))+' · '+money(area.fee)+'</option>').join('');updateCheckoutEstimate()}
function setQty(id,d,variantSize=''){const r=state.cart.find(x=>x.id===id&&(x.variantSize||'')===variantSize);if(r){const p=itemFor(r);if(d>0&&(!p||!isProductAvailableNow(p))){renderCart();return}const variant=p?.variants?.find(v=>v.label===variantSize),step=p?.customPrice?(variant?.quantityStep||p.quantityStep||1):1;r.qty=Number((r.qty+d*step).toFixed(3));if(r.qty<step)state.cart=state.cart.filter(x=>!(x.id===id&&(x.variantSize||'')===variantSize));save();renderCart()}}
function renderCartLegacy(){renderCartBadge();const body=$('#cartBody'),foot=$('#cartFoot');if(!state.cart.length){body.innerHTML=`<div class="empty-cart"><div class="empty-icon">${icon('cart')}</div><h3>Your cart is taking a little break.</h3><p>Browse the preview catalog and add a demo item to see how checkout works.</p><a class="button primary" href="#market" data-close>Explore market <span>↗</span></a></div>`;foot.innerHTML='';return}body.innerHTML=state.cart.map(row=>{const p=itemFor(row);return `<div class="cart-line ${p.restaurant&&!isProductAvailableNow(p)?'restaurant-item-unavailable':''}"><div class="mini-art">${icon(p.symbol)}</div><div><h4>${p.name}</h4><small>${money(p.price)} · demo listing</small><div class="line-controls"><button data-qty="${p.id}" data-delta="-1" aria-label="Remove one">−</button><span>${row.qty}</span><button data-qty="${p.id}" data-delta="1" aria-label="Add one">+</button></div></div><span class="line-price">${money(p.price*row.qty)}</span></div>`}).join('')+`<div class="checkout-notice">This is a demo catalog. Our team verifies each item and price with the shop before asking for your approval.</div>`;foot.innerHTML=`<div class="cart-total"><span>Preview subtotal</span><b>${money(subtotal())}</b></div><div class="cart-total"><span>Delivery fee</span><span>Confirmed by staff</span></div><div class="cart-total grand"><span>Total after verification</span><span>To be confirmed</span></div><button class="button primary full" id="goCheckout">Continue to delivery details <span>→</span></button>`;$$$('[data-qty]').forEach(b=>b.onclick=()=>setQty(b.dataset.qty,+b.dataset.delta));$('#goCheckout').onclick=openCheckout}
function renderCart(){
  renderCartBadge();const body=$('#cartBody'),foot=$('#cartFoot');
  if(!state.cart.length){body.innerHTML=`<div class="empty-cart"><div class="empty-icon">${icon('cart')}</div><h3>Your cart is taking a little break.</h3><p>Browse the preview catalog and add a demo item to see how checkout works.</p><a class="button primary" href="#market" data-close>Explore market <span>↗</span></a></div>`;foot.innerHTML='';return}
  body.innerHTML=state.cart.map(row=>{const p=itemFor(row);if(!p)return '';const available=isProductAvailableNow(p),price=linePrice(row),originalPrice=lineOriginalPrice(row),unit=lineUnit(row),variant=row.variantSize?` · ${escapeHTML(t(row.variantSize))}`:'';const priceDetails=hasAyojonAnniversaryDiscount(p)?`${money(originalPrice)} → ${money(price)} · ${language()==='bn'?'১০% ছাড়':'10% off'} · ${escapeHTML(t(unit))} · ${escapeHTML(t('menu estimate'))}`:`${money(price)} · ${escapeHTML(t(unit))} · ${escapeHTML(t('menu estimate'))}`;const lineTotal=hasAyojonAnniversaryDiscount(p)?`<span class="promo-price-pair"><s>${money(originalPrice*row.qty)}</s><strong>${money(price*row.qty)}</strong></span>`:money(price*row.qty);return `<div class="cart-line ${p.restaurant&&!isProductAvailableNow(p)?'restaurant-item-unavailable':''}"><div class="mini-art">${icon(p.symbol)}</div><div><h4>${escapeHTML(translatedProductName(p))}${variant}${p.restaurant&&!isProductAvailableNow(p)?` <span class="cart-item-closed">${escapeHTML(t('Closed'))} · ${escapeHTML(p.id===HALF_TIME_COMBO_ID?(language()==='bn'?'এই কম্বো অফারটি ১ জানুয়ারি থেকে ৪ জানুয়ারি ২০২৭ পর্যন্ত চালু থাকবে।':'This combo offer runs Jan 1–4, 2027.'):restaurantAvailabilityMessage(p))}</span>`:''}</h4><small>${p.customPrice?t('Price to be confirmed with shop'):priceDetails}</small><div class="line-controls"><button data-qty="${escapeHTML(p.id)}" data-variant-size="${escapeHTML(row.variantSize||'')}" data-delta="-1" aria-label="Remove one">−</button><span>${p.customPrice?`${row.qty} ${escapeHTML(t(unit))}`:row.qty}</span><button data-qty="${escapeHTML(p.id)}" data-variant-size="${escapeHTML(row.variantSize||'')}" data-delta="1" ${available?'':'disabled'} aria-label="Add one">+</button><button type="button" class="cart-remove-line" data-remove-line="${escapeHTML(p.id)}" data-variant-size="${escapeHTML(row.variantSize||'')}" aria-label="${escapeHTML(t('Remove item from cart'))}" title="${escapeHTML(t('Remove item from cart'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-.8 13H6.8L6 7m4 3v7m4-7v7"/></svg></button></div></div><span class="line-price">${!available?(language()==='bn'?'হিসাবে বাদ':'Excluded'):p.customPrice?t('Price TBD'):lineTotal}</span></div>`}).join('')+`<div class="checkout-notice">Order instructions and confirmation steps depend on the items in your cart.</div>`;
  const cartNotice=$('#cartBody .checkout-notice');if(cartNotice)cartNotice.innerHTML=(excludedCartMessage()?'<p>'+escapeHTML(excludedCartMessage())+'</p>':'')+orderGuidanceMarkup();
  const feeEntries=deliverySurchargeEntries(),feeEntryMarkup=feeEntries.length?feeEntries.map(entry=>'<div class="cart-fee-breakdown-row"><span>'+escapeHTML(t(entry.label))+'</span><strong>'+money(entry.amount)+'</strong></div>').join(''):'<div class="cart-fee-breakdown-row"><span>'+escapeHTML(t('No extra source or grocery surcharge for this cart.'))+'</span></div>';foot.innerHTML='<div class="cart-total"><span>'+t('Product subtotal')+'</span><b>'+(subtotal()===null?t('To be confirmed'):money(subtotal()))+'</b></div><div class="cart-total"><span>'+t('Area delivery charge')+'</span><span>'+t('Shown after selecting delivery area')+'</span></div><div class="cart-total"><span>'+t('Delivery add-ons for this cart')+'</span><b>'+money(deliverySurchargeTotal())+'</b></div><div class="cart-fee-breakdown">'+feeEntryMarkup+'</div><div class="cart-total grand"><span>'+t('Final total after area and shop confirmation')+'</span><span>'+t('Shown at checkout')+'</span></div><button class="button primary full" id="goCheckout">'+t('Continue to delivery details')+' <span>→</span></button>';
  $$('[data-qty]').forEach(b=>b.onclick=()=>setQty(b.dataset.qty,+b.dataset.delta,b.dataset.variantSize||''));$$('[data-remove-line]').forEach(b=>b.onclick=()=>{state.cart=state.cart.filter(row=>!(row.id===b.dataset.removeLine&&(row.variantSize||'')===(b.dataset.variantSize||'')));save();renderCart()});$('#goCheckout').disabled=!orderableCartRows().length;$('#goCheckout').onclick=openCheckout;
}let panelCloseTimer;
function openPanel(id){clearTimeout(panelCloseTimer);$('#overlay').hidden=false;requestAnimationFrame(()=>{if(document.body.classList.contains('locked'))$('#overlay').classList.add('visible')});$(`#${id}`).classList.add('open');$(`#${id}`).setAttribute('aria-hidden','false');document.body.classList.add('locked')}
function closePanels(){$$('.drawer.open,.modal.open').forEach(p=>{p.classList.remove('open');p.setAttribute('aria-hidden','true')});$('#overlay').classList.remove('visible');clearTimeout(panelCloseTimer);panelCloseTimer=setTimeout(()=>{if(!document.body.classList.contains('locked'))$('#overlay').hidden=true},220);document.body.classList.remove('locked')}
function openCart(){renderCart();openPanel('cartDrawer');showCartFunNote(visibleCartAnchor(),true)}
function openCheckout(){if(!orderableCartRows().length){showCartForUnavailableMeal();return}closePanels();setTimeout(()=>{renderCheckout();openPanel('checkoutModal')},180)}
function renderCheckout(){const eligibleRows=orderableCartRows(),c=$('#checkoutContent');c.innerHTML=`<form class="checkout-form" id="checkoutForm"><div class="confirm-card"><h3>Review your order request</h3><p>Review your cart and check the separate instructions for each order type below.</p></div><div class="form-grid"><div class="field"><label for="custName">Your name *</label><input id="custName" name="name" maxlength="100" required autocomplete="name" placeholder="Full name"/></div><div class="field"><label for="custPhone">Mobile number *</label><input id="custPhone" name="phone" maxlength="20" required inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX" pattern="(?:\\+?88)?01[3-9]\\d{8}"/></div></div><div id="otpSlot"></div><div class="form-grid"><div class="field"><label for="custArea">Choose delivery area *</label><select id="custArea" name="area" required><option value="">Choose your area</option>${deliveryAreas.map(a=>`<option value="${a.id||a.name}" data-fee="${a.fee}" data-area-id="${a.id||''}">${escapeHTML(a.name)} · ${money(a.fee)}</option>`).join("")}</select></div><div class="field"><label for="custLandmark">Landmark (optional)</label><input id="custLandmark" name="landmark" maxlength="200" placeholder="Nearby school, mosque, etc."/></div></div><div class="field"><label for="custAddress">Delivery address *</label><textarea id="custAddress" name="address" maxlength="500" required placeholder="House, road, and directions"></textarea></div><div class="location-picker"><div class="location-picker-head"><div><b>Share delivery location (optional)</b><small>Only used if you choose to share it. You can also type your address above.</small></div><button class="button ghost" type="button" id="useLocation">Use my location</button></div><div class="location-result" id="locationResult">No location shared</div></div><div class="field"><label for="custNote">Delivery instructions (optional)</label><input id="custNote" name="note" maxlength="300" placeholder="Anything our delivery team should know?"/></div><div id="formError"></div><p class="form-hint">Prices and fees shown here are estimates from the current catalog. The shop and delivery team must confirm the final order with you.</p><div class="summary-row"><span>Requested items</span><strong id="checkoutItemCount">${eligibleRows.reduce((a,b)=>a+b.qty,0)} ${t('items')}</strong></div><div class="summary-row"><span>Product subtotal</span><strong id="checkoutSubtotal">${subtotal(eligibleRows)===null?t('To be confirmed with the shop'):money(subtotal(eligibleRows))+' · '+t('estimate')}</strong></div><div class="summary-row"><span>Area delivery charge</span><strong id="deliveryFeeValue">Choose area</strong></div><div class="summary-row grand"><span>Estimated total</span><strong id="estimatedTotal">Choose area</strong></div><button class="button whatsapp-order-button full" id="whatsappOrder" type="button"><span aria-hidden="true">◉</span> Place order via WhatsApp</button>${backend.backendConfigured&&!eligibleRows.some(row=>itemFor(row)?.customPrice)?'<button class="button ghost full secondary-order-button" type="submit">Use verified online checkout</button>':''}<div id="whatsappHandoff" aria-live="polite"></div><p class="form-hint">${t('When you return here, the cart will clear to avoid repeat orders. Restore it if you did not send the WhatsApp message.')} ${t('The order is not confirmed until Amar Bazar receives and verifies it.')}</p></form>`;const confirmationText=$('#checkoutContent .confirm-card p');if(confirmationText){confirmationText.textContent=t('Review the items in your cart. Instructions for the selected order types are listed below.');confirmationText.insertAdjacentHTML('afterend','<p id="checkoutExcludedNotice">'+escapeHTML(excludedCartMessage())+'</p>'+orderGuidanceMarkup())}const deliveryRow=$('#deliveryFeeValue').closest('.summary-row'),sourceRow=document.createElement('div'),kgRow=document.createElement('div');sourceRow.className='summary-row';sourceRow.innerHTML='<span>'+t('Multiple-source delivery surcharge')+'</span><strong id="sourceDeliveryFeeValue">'+(deliverySurchargeTotal()-groceryWeightFee()>0?money(deliverySurchargeTotal()-groceryWeightFee()):t('Not applicable'))+'</strong>';kgRow.className='summary-row';kgRow.innerHTML='<span>'+t('Grocery weight surcharge (each kg above 2 kg · ৳10)')+'</span><strong id="groceryWeightFeeValue">'+(groceryWeightFee()>0?money(groceryWeightFee()):t('Not applicable'))+'</strong>';deliveryRow.after(sourceRow);sourceRow.after(kgRow);$('#checkoutForm').onsubmit=submitOrder;$('#whatsappOrder').onclick=()=>submitWhatsAppOrder();document.getElementById("custArea").addEventListener("change",updateCheckoutEstimate);const areaSelect=$('#custArea'),areaField=areaSelect.closest('.field'),unionField=document.createElement('div');unionField.className='field';unionField.innerHTML="<label for='custUnion'>"+t('Choose union *')+"</label><select id='custUnion' name='union' required><option value=''>"+t('Choose union')+"</option>"+deliveryUnions.map(union=>"<option value='"+union.id+"'>"+escapeHTML(t(union.label))+"</option>").join('')+"</select>";areaField.parentElement.insertBefore(unionField,areaField);areaSelect.disabled=true;areaSelect.innerHTML="<option value=''>"+t('Choose union first')+"</option>";$('#custUnion').addEventListener('change',event=>populateCheckoutAreas(event.target.value));$('#useLocation').onclick=()=>{const result=$('#locationResult');if(!navigator.geolocation){result.textContent='Location sharing is not available here. Please enter your address manually.';return}result.textContent='Waiting for location permission…';navigator.geolocation.getCurrentPosition(pos=>{const lat=pos.coords.latitude.toFixed(6),lng=pos.coords.longitude.toFixed(6);$('#checkoutForm').dataset.lat=lat;$('#checkoutForm').dataset.lng=lng;result.innerHTML=`Location attached: ${lat}, ${lng} · <a href="https://www.google.com/maps?q=${lat},${lng}" target="_blank" rel="noreferrer">View map ↗</a>`},()=>{result.textContent='Could not get your location. Please enter your address manually.'},{enableHighAccuracy:true,timeout:12000})}}
function messageForWhatsApp({data,area,reference,items=state.cart,productRows=products,compact=false}){
  const bn=language()==='bn';
  const night=isRestaurantPreorderWindow();
  productRows=productRows.map(row=>{
    const catalogProduct=products.find(p=>p.id===row.id);
    const adjusted=night&&catalogProduct?.restaurant?{...row,preOrderOnly:true}:{...row};
    if(!hasAyojonAnniversaryDiscount(catalogProduct))return adjusted;
    if(adjusted.price!=null)adjusted.price=discountedAyojonPrice(catalogProduct,adjusted.price);
    if(adjusted.variants)adjusted.variants=adjusted.variants.map(variant=>({...variant,price:variant.price==null?variant.price:discountedAyojonPrice(catalogProduct,variant.price)}));
    return adjusted;
  });
  const rows=bn?productRows.map(row=>({...row,name:translatedProductName(products.find(p=>p.id===row.id)||row),unitBn:t(row.unit),shopBn:t(row.shop),medicineTypeBn:t(row.medicineType),variants:row.variants?.map(v=>({...v,labelBn:t(v.label),unitBn:t(v.unit),quantityUnitBn:t(v.quantityUnit)}))})):productRows;
  const rawAreaFee=Number(area?.baseFee??area?.fee),sourceFee=deliverySurchargeTotal(items)-groceryWeightFee(items),weightFee=groceryWeightFee(items),deliveryCharge=Number.isFinite(rawAreaFee)&&rawAreaFee>=0?Number((rawAreaFee+sourceFee+weightFee).toFixed(2)):null;
  return buildWhatsAppOrderMessage({customer:{name:data.get('name'),phone:data.get('phone'),address:data.get('address'),instructions:data.get('note')},cart:items,products:rows,deliveryArea:bn?{...area,name:t(area.name),unionName:t(area.unionName||'')}:area,reference,locale:bn?'bn':'en',createdAt:new Date(),compact,deliveryCharge,areaDeliveryCharge:Number.isFinite(rawAreaFee)?rawAreaFee:null,groceryDeliveryCharge:weightFee,sourceDeliveryCharge:sourceFee});
}
function ensureWhatsAppReference(fingerprint){if(fingerprint!==whatsappDraftFingerprint){whatsappDraftFingerprint=fingerprint;whatsappDraftReference=createTemporaryOrderReference()}return whatsappDraftReference}
function ensureWhatsAppIdempotencyKey(fingerprint){if(fingerprint!==whatsappRequestFingerprint){whatsappRequestFingerprint=fingerprint;whatsappOrderIdempotencyKey=globalThis.crypto?.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)})}return whatsappOrderIdempotencyKey}
function showWhatsAppFallback(message,reason,persisted=false){const host=$('#whatsappHandoff');const supportLink=webConfig.whatsappSupportLink;host.innerHTML=`<div class="confirm-card whatsapp-handoff-card"><h3>${t('Order message ready')}</h3><p>${escapeHTML(t(reason))}. ${t('Copy this message, open the Amar Bazar WhatsApp chat, paste it and press Send.')} ${t(persisted?'The order is saved as Pending WhatsApp send; staff will verify it only after receiving your message.':'This reference is temporary and no order is saved in this preview.')}</p><textarea id="whatsappMessageCopy" readonly rows="9" aria-label="Order message to copy">${escapeHTML(message)}</textarea><div class="support-actions"><button class="button ghost" id="copyWhatsAppMessage" type="button">${t('Copy order message')}</button>${supportLink?`<a class="button whatsapp-order-button" href="${escapeHTML(supportLink)}" target="_blank" rel="noopener noreferrer">${t('Open Amar Bazar WhatsApp')}</a>`:`<a class="button ghost" href="tel:${encodeURIComponent(PHONE)}">${t('Call support')}</a>`}</div></div>`;$('#copyWhatsAppMessage').onclick=()=>copyWhatsAppMessage()}
async function copyWhatsAppMessage(){const field=$('#whatsappMessageCopy');if(!field)return;try{await navigator.clipboard.writeText(field.value);toast('Order message copied. Paste it in WhatsApp and press Send.')}catch{field.focus();field.select();toast('Select and copy the order message, then paste it in WhatsApp.')}}
async function submitWhatsAppOrder(){
  const form=$('#checkoutForm');
  if(!form.reportValidity())return;
  const data=new FormData(form),errorBox=$('#formError'),eligibleRows=orderableCartRows(),union=deliveryUnions.find(item=>item.id===data.get('union')),selectedArea=deliveryAreas.find(item=>item.id===data.get('area')||item.name===data.get('area')),area=selectedArea&&union&&(selectedArea.union||deliveryUnionForName(selectedArea.name))===union.id?selectedArea:null;
  errorBox.innerHTML='';if(!eligibleRows.length){errorBox.innerHTML='<div class="form-error">'+escapeHTML(t('There are no currently available items to send. Your cart is preserved.'))+'</div>';return}
  if(!state.cart.length){errorBox.innerHTML='<div class="form-error">Your cart is empty. Add a product before placing an order.</div>';return}
  if(!area){errorBox.innerHTML='<div class="form-error">Choose a delivery area to calculate the estimated delivery charge.</div>';return}
  let phone;
  try{phone=backend.normalizedBangladeshPhone(data.get('phone'))}catch{errorBox.innerHTML='<div class="form-error">Enter a valid Bangladesh mobile number.</div>';return}
  const fingerprint=JSON.stringify({name:data.get('name'),phone,area:area.id||area.name,union:union.id,address:data.get('address'),note:data.get('note'),items:eligibleRows});
  let reference='',message='',persisted=false,messageArgs=null;
  try{
    if(backend.backendConfigured&&!eligibleRows.some(row=>itemFor(row)?.customPrice)&&!(isRestaurantPreorderWindow()&&eligibleRows.some(row=>itemFor(row)?.restaurant))){
      if(!backendSettings?.orders_enabled)throw new Error('ORDERS_DISABLED');
      if(!backend.currentSession()?.access_token){
        if(otpRequestedFor!==phone){
          await backend.requestPhoneCode(phone);
          otpRequestedFor=phone;
          $('#otpSlot').innerHTML='<div class="field otp-field"><label for="otpCode">SMS verification code *</label><input id="otpCode" name="otpCode" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{4,8}" required placeholder="Enter the code we sent"><small>Verify your phone to save a secure draft before WhatsApp opens.</small></div>';
          toast('Verification code sent. Enter it to continue.');
          return;
        }
        await backend.verifyPhoneCode(phone,data.get('otpCode'));
      }
      const draftKey=ensureWhatsAppIdempotencyKey(fingerprint);
      const draft=await backend.createWhatsAppOrderDraft({name:data.get('name'),phone,areaId:area.id,address:data.get('address'),landmark:data.get('landmark'),note:data.get('note'),coordinates:form.dataset.lat?{lat:Number(form.dataset.lat),lng:Number(form.dataset.lng)}:null,items:eligibleRows,idempotencyKey:draftKey});
      const order=await backend.getOrder(draft.orderId);
      if(!order)throw new Error('ORDER_DRAFT_LOAD_FAILED');
      reference=order.public_code;
      const serverItems=order.items.map(item=>({id:item.product_id,qty:Number(item.quantity)}));
      const serverProducts=order.items.map(item=>{
        const catalogProduct=products.find(product=>product.id===item.product_id);
        return{id:item.product_id,name:item.requested_name,shop:catalogProduct?.shop||'Amar Bazar partner',unit:item.requested_unit_label,price:Number(item.requested_unit_price)};
      });
      messageArgs={data,area:{id:area.id,name:order.area_name_snapshot,unionName:t(union.label),fee:Number(order.estimated_delivery_fee)},reference,items:serverItems,productRows:serverProducts};
      message=messageForWhatsApp(messageArgs);
      whatsappDraftFingerprint=fingerprint;
      persisted=true;
    }else{
      reference=ensureWhatsAppReference(fingerprint);
      const groceryFee=groceryWeightFee(eligibleRows);
      const sourceFee=deliverySurchargeTotal(eligibleRows)-groceryFee;const areaForMessage={...area,baseFee:Number(area.fee),groceryFee,sourceDeliveryCharge:sourceFee,fee:Number(area.fee)+groceryFee+sourceFee,unionName:t(union.label)};
      messageArgs={data,area:areaForMessage,reference,items:eligibleRows};
      message=messageForWhatsApp(messageArgs);
    }
  }catch(error){
    const messages={ORDERS_DISABLED:'Online ordering is paused. Please contact our team.',AUTH_REQUIRED:'Phone verification is required. Request a new code and try again.',ITEM_UNAVAILABLE:'A product is no longer available. Refresh the catalog and review your basket.',STOCK_CONFLICT:'The requested quantity is not available. Refresh the catalog and review your basket.',AREA_UNAVAILABLE:'Delivery is temporarily unavailable in this area.',ORDER_DRAFT_LOAD_FAILED:'The draft was saved, but its verified details could not be loaded. Retry using the same details.'};
    errorBox.innerHTML='<div class="form-error">'+escapeHTML(messages[error.message]||'We could not prepare your order. Your cart is still saved. Check your connection and retry safely.')+'</div>';
    return;
  }
  const finalRows=(messageArgs?.items||[]).filter(row=>{const p=products.find(product=>String(product.id)===String(row.id));return p&&isProductAvailableNow(p)});if(finalRows.length!==(messageArgs?.items||[]).length){updateCheckoutEstimate();errorBox.innerHTML='<div class="form-error">'+escapeHTML(language()==='bn'?'অর্ডারের প্রাপ্যতা পরিবর্তন হয়েছে। নতুন হিসাব দেখে আবার চেষ্টা করুন।':'Item availability changed. Review the updated total and try again.')+'</div>';return}if(!finalRows.length){errorBox.innerHTML='<div class="form-error">'+escapeHTML(t('There are no currently available items to send. Your cart is preserved.'))+'</div>';return}messageArgs.items=finalRows;message=messageForWhatsApp(messageArgs);
  let url;
  try{
    url=buildWhatsAppOrderUrl(webConfig.whatsappBusinessNumber,message);
  }catch(error){
    if(error.message==='MESSAGE_TOO_LONG'&&messageArgs){
      try{
        message=messageForWhatsApp({...messageArgs,compact:true});
        url=buildWhatsAppOrderUrl(webConfig.whatsappBusinessNumber,message);
      }catch(compactError){
        if(compactError.message==='WHATSAPP_NUMBER_NOT_CONFIGURED'||compactError.message==='MESSAGE_TOO_LONG'){
          showWhatsAppFallback(message,compactError.message==='MESSAGE_TOO_LONG'?'This message is too long for a WhatsApp link':'The WhatsApp Business number is not configured',persisted);
          return;
        }
        errorBox.innerHTML='<div class="form-error">WhatsApp could not be opened. Please call support or try again.</div>';
        return;
      }
    }else if(error.message==='WHATSAPP_NUMBER_NOT_CONFIGURED'){
      showWhatsAppFallback(message,'The WhatsApp Business number is not configured',persisted);
      return;
    }else{
      errorBox.innerHTML='<div class="form-error">WhatsApp could not be opened. Please call support or try again.</div>';
      return;
    }
  }
  const cartSnapshot=state.cart.map(row=>({...row}));const remainingCart=state.cart.filter(row=>!eligibleRows.includes(row));
  try{
    sessionStorage.setItem('amarWhatsAppPendingReturn',JSON.stringify({createdAt:Date.now(),cart:cartSnapshot,remainingCart,cartFingerprint:JSON.stringify(remainingCart),reference,persisted}));
  }catch{}
  state.cart=remainingCart;save();renderCartBadge();renderCart();
  const host=$('#whatsappHandoff');
  host.innerHTML='<div class="confirm-card whatsapp-handoff-card"><h3>'+t('WhatsApp is opening')+'</h3><p>'+t('Review the message in WhatsApp and press Send.')+' '+t('When you return here, the cart will clear to avoid repeat orders. Restore it if you did not send the WhatsApp message.')+' '+t(persisted?'Your request is saved as pending, not confirmed. Amar Bazar will verify it only after receiving your message.':'This preview does not save a real order; Amar Bazar receives nothing until you press Send.')+'</p><a class="button whatsapp-order-button" href="'+escapeHTML(url)+'">'+t('Open WhatsApp again')+'</a></div>';
  window.location.assign(url);
}
async function submitOrder(e){
  if(!orderableCartRows().length&&cartHasUnavailableMeal()){e.preventDefault();showCartForUnavailableMeal();return}
  e.preventDefault();
  const form=e.currentTarget, data=new FormData(form), errorBox=$('#formError'), eligibleRows=orderableCartRows();
  errorBox.innerHTML='';
  if(!backend.backendConfigured){errorBox.innerHTML='<div class="form-error">Live ordering is not enabled yet. The catalog preview cannot submit or save a real order.</div>';return}
  if(!backendSettings?.orders_enabled){errorBox.innerHTML='<div class="form-error">Online ordering is temporarily paused. Please contact our team.</div>';return}
  let phone;
  try{phone=backend.normalizedBangladeshPhone(data.get('phone'))}catch{errorBox.innerHTML='<div class="form-error">Enter a valid Bangladesh mobile number.</div>';return}
  const area=deliveryAreas.find(item=>item.id===data.get('area')||item.name===data.get('area'));
  if(!area||!eligibleRows.length||state.cart.some(line=>!itemFor(line))){errorBox.innerHTML='<div class="form-error">Choose a delivery area and review available products in your basket.</div>';return}
  try{
    if(!backend.currentSession()?.access_token){
      if(otpRequestedFor!==phone){await backend.requestPhoneCode(phone);otpRequestedFor=phone;$('#otpSlot').innerHTML='<div class="field otp-field"><label for="otpCode">SMS verification code *</label><input id="otpCode" name="otpCode" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{4,8}" required placeholder="Enter the code we sent"><small>Verify your phone before the order request is sent.</small></div>';toast('Verification code sent. Check your phone.');return}
      await backend.verifyPhoneCode(phone,data.get('otpCode'));
    }
    if(!orderIdempotencyKey){orderIdempotencyKey=(crypto.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)}));sessionStorage.setItem('amarOrderRequestKey',orderIdempotencyKey)}
    if(!eligibleRows.every(row=>isProductAvailableNow(itemFor(row)))){errorBox.innerHTML='<div class="form-error">'+escapeHTML(t('A restaurant item has just become unavailable. Your cart is preserved.'))+'</div>';return}
    const result=await backend.createOrder({name:data.get('name'),phone,areaId:area.id,address:data.get('address'),landmark:data.get('landmark'),note:data.get('note'),coordinates:form.dataset.lat?{lat:Number(form.dataset.lat),lng:Number(form.dataset.lng)}:null,items:eligibleRows,idempotencyKey:orderIdempotencyKey});
    let order;try{order=await backend.getOrder(result.orderId)}catch{order=null}
    if(!order)order={id:result.orderId,public_code:result.publicCode,status:result.status,area_name_snapshot:area.name,recipient_name_snapshot:data.get('name'),phone_snapshot:phone,address_snapshot:data.get('address'),estimated_total:result.estimatedTotal,final_total:null,items:eligibleRows.map(line=>({requested_name:itemFor(line)?.name||'Item',quantity:line.qty,requested_unit_label:itemFor(line)?.unit||'',requested_unit_price:itemFor(line)?.price||0,fulfillment_state:'pending'})),history:[]};
    state.cart=state.cart.filter(line=>!eligibleRows.includes(line));save();renderCartBadge();renderCart();otpRequestedFor='';orderIdempotencyKey='';sessionStorage.removeItem('amarOrderRequestKey');closePanels();
    setTimeout(()=>{renderLiveOrder(order);openPanel('orderModal')},220);
  }catch(error){const msg=error?.message||'ORDER_SUBMISSION_FAILED';errorBox.innerHTML=`<div class="form-error">${escapeHTML(msg==='ITEM_UNAVAILABLE'||msg==='STOCK_CONFLICT'?'A product or quantity is no longer available. Refresh the catalog and review your basket.':msg==='AUTH_REQUIRED'?'Please verify your phone number before submitting the order.':msg==='ORDERS_DISABLED'?'Online ordering is temporarily paused. Please contact our team.':'We could not submit the order. Your basket is still saved. Check your connection and retry safely.')}</div>`}
}
const liveStatusLabels={pending_submission:'Waiting for WhatsApp send',pending_verification:'Waiting for shop verification',awaiting_customer_approval:'Your approval needed',confirmed:'Confirmed',preparing:'Being prepared',out_for_delivery:'Out for delivery',delivered:'Delivered',cancelled:'Cancelled',rejected:'Declined',expired:'Expired'};
async function renderLiveOrder(order){if(!order){$('#orderContent').innerHTML='<p class="empty-cart">We could not load this order. Open your account to refresh order history.</p>';return}const items=(order.items||[]).map(item=>`<div class="summary-row"><span>${escapeHTML(t(item.fulfilled_name||item.requested_name))} × ${item.quantity} <small>${escapeHTML(t(item.fulfillment_state))}</small></span><strong>${item.final_unit_price==null?'To be confirmed':money(Number(item.final_unit_price)*Number(item.quantity))}</strong></div>`).join('');const total=order.final_total??order.estimated_total;const history=(order.history||[]).map(event=>`<li class="done"><b>${escapeHTML(t(liveStatusLabels[event.to_status]||event.to_status))}</b><small>${new Date(event.created_at).toLocaleString('en-BD')}</small></li>`).join('');const canDecide=order.status==='awaiting_customer_approval';const intro=order.status==='pending_submission'?t('This draft is saved, but it is not yet a received order. Open WhatsApp, review the message and press Send. Staff will start checking it only after receiving your message.'):t('This request is saved to your account. Our team verifies shop stock and pricing before confirming it.');$('#orderContent').innerHTML=`<div class="modal-content"><span class="order-ref">${escapeHTML(order.public_code)}</span><div class="confirm-card"><h3>${escapeHTML(t(liveStatusLabels[order.status]||order.status))}</h3><p>${intro}</p></div>${items}<div class="summary-row"><span>${t('Delivery')} · ${escapeHTML(t(order.area_name_snapshot))}</span><strong>${order.final_delivery_fee==null?'To be confirmed':money(order.final_delivery_fee)}</strong></div><div class="summary-row grand"><span>${t(order.final_total==null?'Estimated':'Final')} ${t('total')}</span><strong>${money(total)}</strong></div>${canDecide?`<div class="confirm-card"><h3>Review the shop-checked order</h3><p>Approve to confirm and reserve the checked products. Rejecting this quote cancels the order.</p><div class="approval-actions"><button class="button primary" id="liveApprove">Approve final order</button><button class="button danger" id="liveReject">Reject and cancel</button></div></div>`:''}<h3>Order history</h3><ol class="timeline">${history||`<li class="done">${escapeHTML(t(liveStatusLabels[order.status]||order.status))}</li>`}</ol><p class="form-hint">${t('For help,')} <a href="${WA_LINK}" target="_blank" rel="noreferrer">${t('message us on WhatsApp')}</a> ${t('or')} <a href="tel:${PHONE}">${t('call support')}</a>.</p></div>`;for(const [id,decision] of [['liveApprove','approved'],['liveReject','rejected']])$('#'+id)?.addEventListener('click',async()=>{const button=$('#'+id);button.disabled=true;try{await backend.decideQuote(order.id,order.quote_version,decision);const updated=await backend.getOrder(order.id);renderLiveOrder(updated);toast(decision==='approved'?'Order confirmed':'Quote rejected and order cancelled')}catch(err){toast(err.message==='QUOTE_STALE'?'This quote changed. Refresh your order before deciding.':'We could not save your decision. Please retry.');button.disabled=false}})}
const statuses=['Order received','Checking availability and prices with the shop','Waiting for your approval','Order confirmed','Being prepared','Out for delivery','Completed'];
function renderOrder(order){if(!order)return;const checked=order.verifiedItems||order.items;const orderContactText=language()==='bn'?`দোকানগুলোর সঙ্গে পণ্যের মজুত ও দাম যাচাই করে শিগগিরই ${order.phone} নম্বরে যোগাযোগ করব। নিশ্চিতকরণ কলের জন্য ফোনটি কাছে রাখুন এবং অর্ডারের রেফারেন্স নম্বরটি সংরক্ষণ করুন।`:`We’ll contact you at ${order.phone} shortly after checking availability and prices with the shops. Please keep your phone available for our confirmation call. Keep your order reference handy.`;const total=checked.reduce((a,i)=>a+(i.available===false?0:i.price*i.qty),0)+(order.deliveryFee||0);$('#orderContent').innerHTML=`<div class="modal-content"><span class="order-ref">${order.id}</span><div class="confirm-card"><h3>${t(order.status)}</h3><p>${escapeHTML(orderContactText)}</p></div><div class="summary-row"><span>Requested items</span><strong>${order.items.reduce((a,i)=>a+i.qty,0)}</strong></div>${checked.map(i=>`<div class="summary-row"><span>${escapeHTML(t(i.name))}${i.alternative?' → '+escapeHTML(i.alternative):''} × ${i.qty}${i.available===false?' · '+t('unavailable'):''}</span><strong>${i.available===false?'—':money(i.price*i.qty)}</strong></div>`).join('')}${order.verified?`<div class="summary-row"><span>Delivery fee</span><strong>${order.deliveryFee?money(order.deliveryFee):'To be confirmed'}</strong></div><div class="summary-row"><span>Estimated delivery</span><strong>${escapeHTML(order.eta||'To be confirmed')}</strong></div><div class="summary-row grand"><span>Verified total</span><strong>${money(total)}</strong></div>`:`<div class="summary-row"><span>Estimated area delivery fee</span><strong>${money(order.deliveryFee||0)}</strong></div><div class="summary-row grand"><span>Estimated total</span><strong>${money(order.estimatedTotal||total)}</strong></div><p class="form-hint">Sample listing prices and area fee. We will call shortly to confirm availability, final prices and your order.</p>`}<ol class="timeline">${statuses.map((s,i)=>{const idx=statuses.indexOf(order.status);const current=order.status==='Waiting for your approval'&&s==='Waiting for your approval';return `<li class="${i<=idx||current?'done':''} ${current?'current':''}">${t(s)}</li>`}).join('')}</ol>${order.status==='Waiting for your approval'?`<div class="confirm-card"><h3>Review the verified order</h3><p>This is a local prototype. Review the sample verification and approve to see the next step. No real shop check or message has taken place.</p><div class="approval-actions"><button class="button primary" id="customerApprove">Approve order</button><button class="button ghost" id="customerChange">Request a change</button><button class="button danger" id="customerCancel">Cancel</button></div></div>`:''}<div class="support-actions" style="display:flex;flex-direction:row;margin-top:14px"><a class="button ghost" href="${WA_LINK}" target="_blank" rel="noreferrer">WhatsApp support ↗</a><a class="button ghost" href="tel:${PHONE}">Call support ↗</a></div></div>`;$('#customerApprove')?.addEventListener('click',()=>{order.approved=true;order.status='Order confirmed';order.log.push({status:order.status,at:new Date().toISOString(),source:'Customer preview action'});save();renderOrder(order);toast('Approval recorded in this preview')});$('#customerChange')?.addEventListener('click',()=>toast('Contact staff to request a change'));$('#customerCancel')?.addEventListener('click',()=>{order.status='Cancelled';order.log.push({status:order.status,at:new Date().toISOString()});save();renderOrder(order);toast('Order cancelled in this preview')})}
function renderAdmin(){const c=$('#adminContent');if(!state.orders.length){c.innerHTML=`<div class="staff-lock"><div class="confirm-card"><h3>Preview staff tools</h3><p>This local prototype has no connected staff accounts or live database. Add confirmed shop and product details in the production admin system before taking real orders.</p></div><div class="staff-empty">No preview orders yet.<br/>Place a demo order to see the verification queue.</div></div>`;return}c.innerHTML=`<div class="staff-list">${state.orders.map(o=>`<article class="staff-order"><div class="staff-order-top"><div><h3>${o.id} · ${escapeHTML(o.name)}</h3><small>${escapeHTML(o.area)} · ${escapeHTML(o.phone)}</small></div><span class="staff-status">${escapeHTML(o.status)}</span></div><div class="staff-items">${o.items.map(i=>`${escapeHTML(i.name)} × ${i.qty}`).join(' · ')}<br/>Address: ${escapeHTML(o.address)}${o.landmark?' · '+escapeHTML(o.landmark):''}${o.coordinates?`<br/><a target="_blank" rel="noreferrer" href="https://www.google.com/maps?q=${o.coordinates.lat},${o.coordinates.lng}">Open customer pin in Google Maps ↗</a>`:''}</div><div class="staff-tools"><a href="tel:${escapeHTML(o.phone)}">Call customer</a><a target="_blank" rel="noreferrer" href="${WA_LINK}">WhatsApp</a><button data-start="${o.id}">Start shop check</button><button data-review="${o.id}">Save verification & request approval</button><button data-prepare="${o.id}">Mark preparing</button></div><div class="verify-form"><b>Shop check (demo)</b>${o.items.map((i,n)=>`<div class="verify-row"><span>${escapeHTML(i.name)} × ${i.qty}</span><label><input type="checkbox" data-available="${o.id}" data-index="${n}" checked> Available</label><input type="number" min="0" step="1" data-price="${o.id}" data-index="${n}" value="${i.price}" aria-label="Verified unit price for ${escapeHTML(i.name)}"><input type="text" data-alternative="${o.id}" data-index="${n}" placeholder="Alternative (optional)"></div>`).join('')}<div class="form-grid"><div class="field"><label>Delivery fee (demo)</label><input type="number" min="0" data-fee="${o.id}" placeholder="Leave blank if unknown" value="${o.deliveryFee??''}"></div><div class="field"><label>Estimated delivery time</label><input type="text" data-eta="${o.id}" placeholder="e.g. 45–60 minutes" value="${escapeHTML(o.eta||'')}"></div></div><small>Only use real shop-confirmed data in production.</small></div></article>`).join('')}</div>`;$$('[data-start]').forEach(b=>b.onclick=()=>{const o=state.orders.find(x=>x.id===b.dataset.start);o.status='Checking availability and prices with the shop';o.log.push({status:o.status,at:new Date().toISOString(),source:'Local staff preview action'});save();renderAdmin();if(state.activeOrder===o.id)renderOrder(o);toast('Shop check started in preview')});$$('[data-review]').forEach(b=>b.onclick=()=>{const o=state.orders.find(x=>x.id===b.dataset.review);const verified=[];for(let i=0;i<o.items.length;i++){const available=$(`[data-available="${o.id}"][data-index="${i}"]`).checked;const raw=$(`[data-price="${o.id}"][data-index="${i}"]`).value;const price=Number(raw);if(available&&(!raw||!Number.isFinite(price)||price<0)){toast('Enter a valid verified price for every available item');return}verified.push({...o.items[i],available,price,alternative:$(`[data-alternative="${o.id}"][data-index="${i}"]`).value.trim()})}o.verifiedItems=verified;o.deliveryFee=Number($(`[data-fee="${o.id}"]`).value)||0;o.eta=$(`[data-eta="${o.id}"]`).value.trim();o.verified=true;o.status='Waiting for your approval';o.log.push({status:o.status,at:new Date().toISOString(),source:'Local staff preview action'});save();renderAdmin();if(state.activeOrder===o.id)renderOrder(o);toast('Final summary is ready for customer approval')});$$('[data-prepare]').forEach(b=>b.onclick=()=>{const o=state.orders.find(x=>x.id===b.dataset.prepare);if(!o.approved){toast('Customer approval is required before preparation');return}o.status='Being prepared';o.log.push({status:o.status,at:new Date().toISOString(),source:'Local staff preview action'});save();renderAdmin();if(state.activeOrder===o.id)renderOrder(o)})}
function escapeHTML(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
let toastTimer;function toast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400)}
$('#searchInput').addEventListener('input',e=>{state.search=e.target.value;if(state.category==='restaurants')state.selectedRestaurant=null;if(state.category==='medicines'&&$('#medicineName'))$('#medicineName').value=state.search;renderProducts()});$('#cartOpen').addEventListener('click',openCart);$('#adminOpen').addEventListener('click',()=>{renderAdmin();openPanel('adminModal')});$('#overlay').addEventListener('click',closePanels);$$('[data-close]').forEach(b=>b.addEventListener('click',e=>{if(e.target.closest('a'))closePanels();else closePanels()}));document.addEventListener('keydown',e=>{if(e.key==='Escape')closePanels()});$('#cartOpen').addEventListener('animationend',()=>$('#cartOpen').classList.remove('bump'));
$('#medicineName')?.addEventListener('input',event=>renderMedicineSuggestions(event.target.value));
$('#medicineName')?.addEventListener('focus',event=>renderMedicineSuggestions(event.target.value));
document.addEventListener('amar-language-change',()=>renderMedicineSuggestions($('#medicineName')?.value||''));
document.addEventListener('click',event=>{if(!event.target.closest('.medicine-name-search')){const suggestions=$('#medicineSuggestions');if(suggestions){suggestions.hidden=true;suggestions.innerHTML=''}}});
$('#medicineUnit')?.addEventListener('change',event=>{$('#medicineQuantityUnit').textContent=event.target.value?t(event.target.value):(language()==='bn'?'পরিমাণ/প্যাক পরে নিশ্চিত হবে':'Quantity / pack to confirm')});
$$('[data-medicine-quantity]').forEach(button=>button.addEventListener('click',()=>{const input=$('#medicineQuantity');const next=Number(input.value||1)+Number(button.dataset.medicineQuantity);input.value=String(Math.max(1,next));input.dispatchEvent(new Event('input',{bubbles:true}))}));
$('#medicineRequestForm')?.addEventListener('submit',event=>{event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;const data=new FormData(form),name=String(data.get('medicineName')||'').trim(),strength=String(data.get('medicineStrength')||'').trim(),selectedUnit=String(data.get('medicineUnit')||'').trim(),quantityText=String(data.get('medicineQuantity')||'').trim(),quantity=quantityText?Number(quantityText):1,requestType=String(data.get('medicineType')||'').trim(),extra=String(data.get('medicineRequestNote')||'').trim();if(!name||(quantityText&&(!Number.isInteger(quantity)||quantity<1))){$('#medicineRequestStatus').textContent=t('Enter a medicine name and a whole-number quantity.');return}const bn=language()==='bn',unit=quantityText?(selectedUnit||(bn?'পরিমাণের ধরন নিশ্চিত হবে':'unit to be confirmed')):(bn?'ওষুধের অনুরোধ':'medicine request'),noteParts=[];if(requestType)noteParts.push((bn?'অনুরোধের ধরন: ':'Request type: ')+t(requestType));if(!quantityText)noteParts.push(selectedUnit?(bn?'প্যাক নির্বাচন করা হয়েছে; পরিমাণ ফার্মাসিস্ট নিশ্চিত করবেন।':'Pack selected; pharmacist to confirm quantity.'):(bn?'পরিমাণ ও প্যাক ফার্মাসিস্ট নিশ্চিত করবেন।':'Quantity and pack to be confirmed with the pharmacist.'));if(extra)noteParts.push(extra);const product={id:'medicine-request-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name:strength?name+' ('+strength+')':name,shop:'Amar Bazar Medicine',category:'medicine-request',catalogListing:false,customPrice:true,price:0,unit,quantityStep:1,kind:'daily',symbol:'medicine',medicineType:requestType,customerNote:noteParts.join(' · ')};products.push(product);const saved=readJSON('amarMedicineRequests',[]);saved.push(product);localStorage.setItem('amarMedicineRequests',JSON.stringify(saved));addToCart(product.id,'',quantity);$('#medicineRequestStatus').textContent=t('Medicine request added to your cart. Add more or continue to WhatsApp checkout.');form.reset();$('#medicineQuantityUnit').textContent=language()==='bn'?'পরিমাণ/প্যাক পরে নিশ্চিত হবে':'Quantity / pack to confirm';$('#searchInput').value='';state.search='';renderProducts()});
const medicineUpload = initMedicineUpload({t,language,buildUrl:buildWhatsAppOrderUrl,businessNumber:webConfig.whatsappBusinessNumber});
function refreshMedicineTranslations(){medicineUpload.refresh();$$('[data-medicine-option]').forEach(option=>option.textContent=t(option.dataset.medicineOption));if($('#medicineQuantityUnit'))$('#medicineQuantityUnit').textContent=$('#medicineUnit')?.value?t($('#medicineUnit').value):(language()==='bn'?'পরিমাণ/প্যাক পরে নিশ্চিত হবে':'Quantity / pack to confirm')}
const headerSearchSlot=$('#headerSearchSlot'),marketSearch=$('.section-heading .search-box');if(headerSearchSlot&&marketSearch)headerSearchSlot.append(marketSearch);
const mobileSearchButton=$('#mobileSearchOpen');
function closeMobileSearch(){document.body.classList.remove('mobile-search-open');mobileSearchButton?.setAttribute('aria-expanded','false')}
mobileSearchButton?.addEventListener('click',()=>{
  const open=!document.body.classList.contains('mobile-search-open');
  document.body.classList.toggle('mobile-search-open',open);mobileSearchButton.setAttribute('aria-expanded',String(open));
  if(open)requestAnimationFrame(()=>$('#searchInput')?.focus());
});
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMobileSearch()});
matchMedia('(min-width: 701px)').addEventListener('change',event=>{if(event.matches)closeMobileSearch()});
setLanguage(language());refreshMedicineTranslations();refreshPreorderTeaser();$$('[data-language]').forEach(button=>button.addEventListener('click',()=>{setLanguage(button.dataset.language);refreshMedicineTranslations();refreshPreorderTeaser();renderCategories();renderProducts();window.dispatchEvent(new CustomEvent('amar-language-change'))}));
renderCategories();renderProducts();renderCartBadge();refreshPreorderTeaser();
document.addEventListener('click',event=>{if(event.target.closest('#whatsappOrder')&&!orderableCartRows().length&&cartHasUnavailableMeal()){event.preventDefault();event.stopImmediatePropagation();showCartForUnavailableMeal()}},true);

initPreorder();
$$('[data-market-category]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();selectedShopMenu=null;shopMenuReturn=null;state.category=link.dataset.marketCategory;state.selectedRestaurant=null;state.search='';$('#searchInput').value='';marketCarouselOverride='';if(state.category==='medicines'&&$('#medicineName'))$('#medicineName').value='';renderCategories();renderProducts();closeMobileSearch();requestAnimationFrame(()=>{if(state.category==='medicines')$('#medicineTools')?.scrollIntoView({behavior:'smooth',block:'start'});else scrollToMarketStart()})}));
$$('.brand-wordmark').forEach(link=>link.addEventListener('click',event=>{
  if(!link.matches('.site-header .brand-wordmark, .footer-brand'))return;
  event.preventDefault();selectedShopMenu=null;shopMenuReturn=null;state.category='all';state.selectedRestaurant=null;state.search='';$('#searchInput').value='';marketCarouselOverride='';renderCategories();renderProducts();
  if(location.hash!=='#market')history.pushState(null,'','#market');else history.replaceState(null,'','#market');
  requestAnimationFrame(()=>$('#market')?.scrollIntoView({behavior:'smooth',block:'start'}));
}));
$('#menuOpen')?.addEventListener('click',openCategoryMenu);$('#menuClose')?.addEventListener('click',closeCategoryMenu);$('#menuBackdrop')?.addEventListener('click',closeCategoryMenu);document.addEventListener('keydown',event=>{if(event.key==='Escape')closeCategoryMenu()});

function statusLabel(status){return liveStatusLabels[status]||status}
async function renderAccount(){const root=$('#accountContent');if(!backend.backendConfigured){root.innerHTML='<div class="modal-content"><div class="confirm-card"><h3>Customer account is not connected</h3><p>The current catalog is a preview. Connect a local or staging Supabase project to enable secure sign-in, saved addresses and real order history.</p></div></div>';return}const session=backend.currentSession();if(!session?.access_token){root.innerHTML=`<form class="modal-content checkout-form" id="accountLogin"><div class="confirm-card"><h3>Sign in with your phone</h3><p>We will send a one-time code. Your order history and saved addresses are private to your account.</p></div><div class="field"><label for="accountPhone">Bangladesh mobile number</label><input id="accountPhone" name="phone" required inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX" /></div><div id="accountOtp"></div><div id="accountError"></div><button class="button primary full" type="submit" id="accountContinue">Send verification code</button></form>`;$('#accountLogin').onsubmit=async(e)=>{e.preventDefault();const phone=$('#accountPhone').value;const error=$('#accountError');try{if(!$('#accountOtp input')){await backend.requestPhoneCode(phone);$('#accountOtp').innerHTML='<div class="field"><label for="accountCode">Verification code</label><input id="accountCode" name="code" required inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{4,8}" /></div>';$('#accountContinue').textContent='Verify and sign in';toast('Verification code sent. Check your phone.');return}await backend.verifyPhoneCode(phone,$('#accountCode').value);await renderAccount()}catch(err){error.innerHTML='<div class="form-error">We could not verify that phone number. Check the number/code and try again.</div>'}};return}
  root.innerHTML='<div class="modal-content"><div class="loading-inline">Loading your private account…</div></div>';try{const [profile,addresses]=await Promise.all([backend.getMyProfile(),backend.listMyAddresses()]);root.innerHTML=`<div class="modal-content"><div class="confirm-card"><h3>Signed in</h3><p>${escapeHTML(profile.phone_e164||'Your verified phone')}</p></div><form class="checkout-form" id="profileForm"><div class="field"><label for="profileName">Your name</label><input id="profileName" maxlength="100" required value="${escapeHTML(profile.display_name||'')}" /></div><button class="button ghost" type="submit">Save profile</button></form><div class="panel-heading"><div><h3>Saved delivery addresses</h3></div><button class="button ghost" id="historyOpen">Order history</button></div><div class="address-list">${addresses.length?addresses.map(a=>`<div class="summary-row"><span><b>${escapeHTML(a.label)}</b> · ${escapeHTML(a.recipient_name)}<small>${escapeHTML(a.address_line)} · ${escapeHTML(a.phone_e164)}</small></span><button class="button ghost" data-delete-address="${a.id}">Remove</button></div>`).join(''):'<p class="form-hint">No saved addresses yet.</p>'}</div><form class="checkout-form" id="addressForm"><h3>Add a delivery address</h3><div class="form-grid"><div class="field"><label>Label</label><input name="label" value="Home" maxlength="60" required /></div><div class="field"><label>Recipient name</label><input name="name" maxlength="100" required value="${escapeHTML(profile.display_name||'')}" /></div></div><div class="form-grid"><div class="field"><label>Phone</label><input name="phone" value="${escapeHTML(profile.phone_e164||'')}" required /></div><div class="field"><label>Delivery area</label><select name="areaId" required>${deliveryAreas.map(a=>`<option value="${a.id}">${escapeHTML(a.name)}</option>`).join('')}</select></div></div><div class="field"><label>House, road and address</label><textarea name="line" maxlength="500" required></textarea></div><div class="field"><label>Landmark (optional)</label><input name="landmark" maxlength="200" /></div><button class="button primary" type="submit" ${deliveryAreas.some(a=>a.id)?'':'disabled'}>Save address</button></form><button class="button ghost" id="signOut">Sign out</button></div>`;$('#profileForm').onsubmit=async e=>{e.preventDefault();try{await backend.updateMyProfile($('#profileName').value);toast('Profile saved')}catch{toast('Could not save profile')}};$('#addressForm').onsubmit=async e=>{e.preventDefault();const form=new FormData(e.currentTarget);try{await backend.saveMyAddress({label:form.get('label'),name:form.get('name'),phone:form.get('phone'),areaId:form.get('areaId'),line:form.get('line'),landmark:form.get('landmark')});toast('Address saved securely');await renderAccount()}catch{toast('Could not save address. Check the phone and area.')}};$$('[data-delete-address]').forEach(button=>button.onclick=async()=>{if(!confirm('Remove this saved address?'))return;try{await backend.deleteMyAddress(button.dataset.deleteAddress);await renderAccount()}catch{toast('Could not remove address')}});$('#historyOpen').onclick=()=>{closePanels();setTimeout(()=>{openPanel('historyModal');void renderHistory()},180)};$('#signOut').onclick=()=>{backend.signOut();renderAccount()}}catch{root.innerHTML='<div class="modal-content"><div class="form-error">We could not load your account data. Please retry when your connection is available.</div><button class="button ghost" id="accountRetry">Retry</button></div>';$('#accountRetry').onclick=()=>void renderAccount()}}
async function renderHistory(){const root=$('#historyContent');if(!backend.currentSession()?.access_token){root.innerHTML='<p class="form-hint">Sign in to view private order history.</p>';return}root.innerHTML='<div class="modal-content"><div class="loading-inline">Loading your orders…</div></div>';try{const orders=await backend.listMyOrders();root.innerHTML=`<div class="modal-content">${orders.length?orders.map(order=>`<button class="history-order" data-order-id="${order.id}"><span><b>${escapeHTML(order.public_code)}</b><small>${escapeHTML(order.area_name_snapshot)} · ${new Date(order.created_at).toLocaleString('en-BD')}</small></span><span><b>${statusLabel(order.status)}</b><small>${money(order.final_total??order.estimated_total)}</small></span></button>`).join(''):'<div class="empty-cart"><h3>No orders yet</h3><p>Real order requests will appear here.</p></div>'}</div>`;$$('[data-order-id]').forEach(button=>button.onclick=async()=>{try{const order=await backend.getOrder(button.dataset.orderId);closePanels();setTimeout(()=>{renderLiveOrder(order);openPanel('orderModal')},180)}catch{toast('Could not load this order')}})}catch{root.innerHTML='<div class="modal-content"><div class="form-error">Order history could not be loaded. Please retry.</div><button class="button ghost" id="historyRetry">Retry</button></div>';$('#historyRetry').onclick=()=>void renderHistory()}}
async function initializeLiveCatalog(){
  if(!backend.backendConfigured){
    const note=$('.catalog-note');
    if(note)note.innerHTML=`<span class="note-dot"></span><span><b>${escapeHTML(t('Preview catalog'))}</b> — ${escapeHTML(t('sample listings are shown. Real checkout is disabled until a Supabase environment is connected.'))}</span>`;
    return;
  }
  const note=$('.catalog-note');
  if(note)note.innerHTML=`<span class="note-dot"></span><span><b>${escapeHTML(t('Loading live catalog'))}</b> — ${escapeHTML(t('product prices, availability and delivery areas come from the shared database.'))}</span>`;
  try{
    const data=await backend.loadCatalog();
    products=[...data.products.map(p=>({...p,restaurant:/restaurant|cafe|food|meal/.test(`${p.category} ${p.shop.toLowerCase()}`),featured:false,kind:'food',symbol:'meal',priceNote:'Shop listing · final price is verified before confirmation'})),...halfTimeMenu,...restaurantProducts,...ayojonMenuProducts,...foodsHubMenu,...foodiGoodiMenu,...amarBazarGroceryMenu,...liveBakeryMenu,...readJSON('amarMedicineRequests',[])];
    categories=[{id:'all',name:'Everything',icon:'✳'},{id:'restaurants',name:'Restaurants',icon:'🍽'},{id:'groceries',name:'Groceries',icon:'▤'},{id:'medicines',name:'Medicine',icon:'＋'},{id:'preorder',name:'Pre-Order',icon:'✦'},{id:'food',name:'Food',icon:'◒'},{id:'snacks',name:'Snacks',icon:'◉'},...data.categories.filter(c=>!['all','restaurants','groceries','medicines','preorder','food','snacks'].includes(c.id))];
    deliveryAreas=data.deliveryAreas.map(area=>({...area,union:area.union||deliveryUnionForName(area.name)}));backendSettings=data.settings;catalogReady=true;
    const availableIds=new Set(products.map(p=>p.id));
    if(state.cart.some(line=>!availableIds.has(line.id))){state.cart=state.cart.filter(line=>availableIds.has(line.id));save()}
    renderCategories();renderProducts();renderCartBadge();
    const settings=data.settings||{};
    if(note)note.innerHTML=`<span class="note-dot"></span><span><b>${escapeHTML(t(settings.orders_enabled?'Live catalog':'Catalog preview · ordering paused'))}</b> — ${escapeHTML(t("current listings come from Amar Bazar's shared catalog. Shops confirm availability and final order totals."))}</span>`;
    document.title=language()==='bn'?`${settings.display_name||'আমার বাজার'} — আপনার এলাকার বাজার`:`${settings.display_name||'Amar Bazar'} — Local market, delivered`;
  }catch(error){
    catalogError=error.message||'CATALOG_UNAVAILABLE';products=[...products.filter(product=>product.category!=='medicine-request'),...readJSON('amarMedicineRequests',[])];catalogReady=false;renderCategories();renderProducts();
    const failedNote=$('.catalog-note');
    if(failedNote)failedNote.innerHTML=`<span class="note-dot"></span><span><b>${escapeHTML(t('Catalog temporarily unavailable'))}</b> — ${escapeHTML(t('retry when the connection is restored. Sample prices are hidden while live mode is configured.'))}</span>`;
    toast(t('Could not load live product data'));
  }
}
const renderLiveOrderBase=renderLiveOrder;
renderLiveOrder=async function(order){await renderLiveOrderBase(order);const content=$('#orderContent .modal-content');if(!content)return;const refresh=document.createElement('button');refresh.className='button ghost';refresh.textContent='Refresh order status';refresh.onclick=async()=>{try{renderLiveOrder(await backend.getOrder(order.id))}catch{toast('Could not refresh this order')}};content.append(refresh);if(['pending_submission','pending_verification','awaiting_customer_approval'].includes(order.status)){const cancel=document.createElement('button');cancel.className='button ghost';cancel.textContent='Cancel request';cancel.onclick=async()=>{if(!confirm('Cancel this order request?'))return;cancel.disabled=true;try{await backend.cancelOrder(order.id);renderLiveOrder(await backend.getOrder(order.id));toast('Order request cancelled')}catch(error){toast(error.message==='INVALID_TRANSITION'?'This order can no longer be cancelled here. Contact support.':'Could not cancel this request. Please retry.');cancel.disabled=false}};content.append(cancel)}};
$('#accountOpen').addEventListener('click',()=>{void renderAccount();openPanel('accountModal')});
$('#products').addEventListener('click',event=>{const button=event.target.closest('[data-product-details]');if(!button)return;const product=products.find(item=>item.id===button.dataset.productDetails);if(!product)return;const description=language()==='bn'?(product.descriptionBn||t('Availability and current price will be verified with the shop.')):(product.descriptionEn||product.description||'Availability and current price will be verified with the shop.');$('#productContent').innerHTML=`<div class="modal-content">${product.image?productPhotoMarkup(product,`${translatedProductName(product)} ${t('photo')}`,true):''}<span class="section-kicker">${escapeHTML(t(product.shop))}</span><h3>${escapeHTML(translatedProductName(product))}</h3><p>${escapeHTML(description)}</p><div class="summary-row"><span>Current listing</span><strong>${priceCompareMarkup(product,product.price)} / ${escapeHTML(t(product.unit))}</strong></div><p class="form-hint">The server checks live price, availability and stock again when an authenticated order is submitted.</p><button class="button primary" id="detailAdd" ${catalogReady?'':'disabled'}>${t('Add to basket')}</button></div>`;$('#detailAdd').onclick=()=>{addToCart(product.id);closePanels();openCart()};openPanel('productModal')});window.addEventListener('amar-auth-change',()=>{if($('#accountModal').classList.contains('open'))void renderAccount()});
initializeLiveCatalog();
let deliveryInfoView='area';function renderDeliveryInfoPanel(view='area'){
  deliveryInfoView=view;
  const host=$('#deliveryInfoContent'),title=$('#deliveryInfoTitle');
  if(!host)return;
  if(title)title.textContent=t(view==='rules'?'Delivery rules':'Choose delivery location');
  host.innerHTML=view==='area'? `
    <section class="delivery-area-check is-active">
      <div class="delivery-meme"><span aria-hidden="true">🛵</span><div><strong>${t('Your area, your delivery fee')}</strong><p>${t('Pick your union and area to see the listed base charge. No guessing game!')}</p></div></div>
      <div class="field"><label for="deliveryInfoUnion">${t('Choose union')}</label><select id="deliveryInfoUnion"><option value="">${t('Choose union')}</option>${deliveryUnions.map(u=>`<option value="${escapeHTML(u.id)}">${escapeHTML(t(u.label))}</option>`).join('')}</select></div>
      <div class="field"><label for="deliveryInfoArea">${t('Choose your area')}</label><select id="deliveryInfoArea" disabled><option value="">${t('Choose union first')}</option></select></div>
      <div id="deliveryInfoFee" class="delivery-fee-result" aria-live="polite">${t('Select your area to reveal its delivery charge.')}</div>
      <div class="delivery-fee-note"><p>${t('After the area delivery fee, extra charges may apply depending on the items and shops in your cart. The final amount is confirmed before accepting the order. See Delivery Rules to learn how charges are calculated.')}</p><button type="button" class="button ghost" id="deliveryFeeRulesLink">${t('View delivery rules')} <span>→</span></button></div>
    </section>` : `
    <section class="delivery-rules-list is-active">
      <div class="delivery-meme delivery-meme-rules"><span aria-hidden="true">📦</span><div><strong>${t('Clear rules, smoother delivery')}</strong><p>${t('A little planning keeps the rider smiling and your order on track.')}</p></div></div>
      <article><b>${t('Area charge')}</b><p>${t('Choose your union and area in the Delivery Location panel to see the listed base fee. The area fee applies to every order.')}</p></article>
      <article><b>${t('Multiple shops')}</b><p>${t('One shop has no multiple-shop surcharge. When an order includes 2 or more shops, add ৳10 per shop: 2 shops = ৳20, 3 = ৳30, 5 = ৳50.')}</p></article>
      <article><b>${t('Grocery weight')}</b><p>${t('Grocery orders up to 2 kg have no extra weight charge. Above 2 kg, each additional kg adds ৳10: 3 kg = ৳10, 4 kg = ৳20, 5 kg = ৳30. This is added alongside the multiple-shop fee, including when grocery is paired with restaurant food.')}</p></article>
      <article><b>${t('Final confirmation')}</b><p>${t('We confirm availability, final delivery fee and order total with you on WhatsApp before accepting the order.')}</p></article>
      <div class="delivery-meme delivery-meme-footer"><span aria-hidden="true">💬</span><p>${t('Big order or long ride? Tell us on WhatsApp—delivery-fee discussion is welcome before confirmation.')}</p></div>
    </section>`;
  const union=$('#deliveryInfoUnion'),area=$('#deliveryInfoArea'),fee=$('#deliveryInfoFee');
  union?.addEventListener('change',()=>{const list=deliveryAreas.filter(item=>(item.union||deliveryUnionForName(item.name))===union.value);area.disabled=!union.value;area.innerHTML='<option value="">'+t(union.value?'Choose your area':'Choose union first')+'</option>'+list.map(item=>'<option value="'+escapeHTML(item.id||item.name)+'">'+escapeHTML(t(item.name))+'</option>').join('');fee.textContent=t('Select your area to reveal its delivery charge.')});
  area?.addEventListener('change',()=>{const amount=areaFee(area.value,union.value);fee.innerHTML=amount===null?escapeHTML(t('Select your area to reveal its delivery charge.')):'<strong>'+escapeHTML(t('Listed base delivery charge'))+'</strong><span>'+money(amount)+'</span><small>'+escapeHTML(t('Any cart-specific extra charge will be shown separately at checkout.'))+'</small>'});
  $('#deliveryFeeRulesLink')?.addEventListener('click',()=>renderDeliveryInfoPanel('rules'));
}function openDeliveryInfo(view='area'){renderDeliveryInfoPanel(view);openPanel('deliveryInfoModal')}$('#bottomCart')?.addEventListener('click',()=>openCart());$('#bottomLocation')?.addEventListener('click',()=>openDeliveryInfo('area'));$('#bottomAvailability')?.addEventListener('click',()=>openDeliveryInfo('rules'));window.addEventListener('amar-language-change',()=>{if($('#deliveryInfoModal')?.classList.contains('open'))renderDeliveryInfoPanel(deliveryInfoView)});
configureContactLinks();



