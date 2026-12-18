import { initPreorder } from './preorder.js?v=food-images-20261218-v13';
import { language, setLanguage, t } from './localization.js?v=market-slider-20261218-v5';

const storySlides = [
  {
    image: 'assets/market/preorder-family-gift-green.png', category: 'custom',
    titleBn: 'দূরদেশ থেকে অর্ডার, গ্রামে প্রিয়জনের জন্য উপহার', titleEn: 'Order from abroad and send a gift home',
    descriptionBn: 'আপনি দূর থেকে অনুরোধ দিন—আমাদের সবুজ পোশাকের রাইডার আপনার পরিবারের হাতে উপহার পৌঁছে দেবে।',
    descriptionEn: 'Place a request from far away; our green-uniform rider brings your gift to your family at home.',
    captionBn: 'প্রিয়জনের জন্য আগাম উপহার', captionEn: 'A pre-order for someone you love'
  },
  {
    image: 'assets/products/photos/preorder-mother-gift-v1.jpg', category: 'gifts',
    titleBn: 'মায়ের জন্য ভালোবাসার উপহার', titleEn: 'A thoughtful gift for your mother',
    descriptionBn: 'উপহারের ধরন, বাজেট ও বার্তা লিখুন—আমরা কাছের দোকান থেকে খোঁজ নিয়ে নিশ্চিত করব।',
    descriptionEn: 'Tell us the gift, budget and message; we will check what local shops can arrange.',
    captionBn: 'উপহার হ্যাম্পার', captionEn: 'Personal gift hamper'
  },
  {
    image: 'assets/products/photos/preorder-bangladeshi-feast-v1.jpg', category: 'food',
    titleBn: 'অনুষ্ঠানের খাবার আগে থেকেই গুছিয়ে নিন', titleEn: 'Plan special food for your gathering',
    descriptionBn: 'অতিথি, খাবার আর পৌঁছানোর সময় জানিয়ে দিন—আমরা স্থানীয়ভাবে ব্যবস্থা যাচাই করব।',
    descriptionEn: 'Share the guest count, dishes and delivery time; we will check local arrangements.',
    captionBn: 'বিশেষ খাবারের আগাম অর্ডার', captionEn: 'Special food, arranged ahead'
  }
];

let slideIndex = 0;
let slideTimer = null;

const pageCopy = {
  market: ['Amar Bazar for Amishapara Bazar', 'আমিশাপাড়া বাজারের আমার বাজার'],
  confirmation: ['Your team will confirm availability and the final price', 'দোকানের সঙ্গে পণ্য ও দাম নিশ্চিত করা হবে'],
  restaurants: ['Restaurants', 'রেস্টুরেন্ট'],
  groceries: ['Groceries', 'মুদি'],
  medicine: ['Medicine', 'ওষুধ'],
  preorder: ['Pre-Order', 'আগাম অর্ডার'],
  backMarket: ['Back to market', 'বাজারে ফিরুন'],
  backHome: ['Back to Amar Bazar', 'আমার বাজারে ফিরুন'],
  serviceArea: ['Serving Amishapara Bazar and nearby villages', 'আমিশাপাড়া বাজার ও আশপাশের গ্রামে সেবা']
};

function renderPageChrome() {
  const bn = language() === 'bn';
  document.querySelectorAll('[data-page-copy]').forEach(element => {
    const pair = pageCopy[element.dataset.pageCopy];
    if (pair) element.textContent = pair[bn ? 1 : 0];
  });
  document.title = bn ? 'আগাম অর্ডার ও বিশেষ অনুরোধ — আমার বাজার' : 'Pre-Order & Custom Requests — Amar Bazar';
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = bn
    ? 'আমার বাজারের মাধ্যমে কেক, ফুল, বিশেষ খাবার ও উপহারের আগাম অর্ডার দিন।'
    : 'Request cakes, flowers, special food and gifts ahead of time through Amar Bazar.';
}

function renderStorySlider() {
  const host = document.querySelector('#preorderStorySlider');
  if (!host) return;
  const slide = storySlides[slideIndex % storySlides.length];
  const bn = language() === 'bn';
  const title = bn ? slide.titleBn : slide.titleEn;
  const description = bn ? slide.descriptionBn : slide.descriptionEn;
  const caption = bn ? slide.captionBn : slide.captionEn;
  const dots = storySlides.map((_, index) => `<button type="button" class="market-carousel-dot${index === slideIndex ? ' active' : ''}" data-story-dot="${index}" aria-label="${t('Show featured image')} ${index + 1}" aria-current="${index === slideIndex ? 'true' : 'false'}"></button>`).join('');
  host.innerHTML = `<div class="market-carousel-shell"><div class="market-carousel-copy"><span class="market-carousel-kicker">${t('GIFT & PRE-ORDER')}</span><h3>${title}</h3><p>${description}</p><div class="market-carousel-controls"><button type="button" class="market-carousel-arrow" data-story-prev aria-label="${bn ? 'আগের ছবি' : 'Previous image'}">‹</button><div class="market-carousel-dots">${dots}</div><button type="button" class="market-carousel-arrow" data-story-next aria-label="${bn ? 'পরের ছবি' : 'Next image'}">›</button></div></div><button type="button" class="market-carousel-media" aria-label="${caption}"><img src="${slide.image}" alt="${caption}" loading="eager"/><span class="market-carousel-caption">${caption} <span aria-hidden="true">↗</span></span></button></div>`;
  const move = delta => { slideIndex = (slideIndex + delta + storySlides.length) % storySlides.length; renderStorySlider(); };
  host.querySelector('[data-story-prev]').onclick = () => move(-1);
  host.querySelector('[data-story-next]').onclick = () => move(1);
  host.querySelectorAll('[data-story-dot]').forEach(dot => dot.onclick = () => { slideIndex = Number(dot.dataset.storyDot); renderStorySlider(); });
  host.querySelector('.market-carousel-media').onclick = () => {
    const category = document.querySelector(`[data-preorder-kind="${slide.category}"]`);
    category?.click();
    document.querySelector('#preorderFormHost')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
}

setLanguage(language());
renderPageChrome();
document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click', () => {
  setLanguage(button.dataset.language);
  renderPageChrome();
  renderStorySlider();
  window.dispatchEvent(new CustomEvent('amar-language-change'));
}));
window.addEventListener('amar-language-change', renderStorySlider);
renderStorySlider();
initPreorder();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) slideTimer = setInterval(() => { slideIndex = (slideIndex + 1) % storySlides.length; renderStorySlider(); }, 6500);
