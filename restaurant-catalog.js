// Pilot restaurant menus transcribed from the menu posters supplied by the owner.
// Prices are displayed as listed; shops must confirm availability and totals before an order is accepted.
const photo = file => file.startsWith('sprite:') || file.startsWith('assets/') ? file : `assets/products/photos/restaurants/${file}`;

export const restaurantPartners = {
  'Dhaka Kacchi Bhai': {
    nameBn: 'ঢাকা কাচ্চি ভাই',
    logo: photo('dhaka-logo.jpg')
  },
  'Kacchi Ghor': {
    nameBn: 'কাচ্চি ঘর',
    logo: photo('kacchighor-logo.jpg')
  },
  'Haji Biryani': {
    nameBn: 'হাজী বিরিয়ানি',
    logo: photo('haji-logo.jpg')
  },
  'Tripti Fuchka, Chotpoti House & Jhalmuri': {
    nameBn: 'ফারুক মামার তৃপ্তি ফুচকা, চটপটি হাউস অ্যান্ড ঝালমুড়ি',
    logo: photo('tripti-fuchka-logo.svg')
  },
  'Dhanshiri Hotel & Restaurant': {
    nameBn: 'ধানসিঁড়ি হোটেল অ্যান্ড রেস্টুরেন্ট',
    logo: photo('dhanshiri-logo.svg')
  },
  'Royal Restaurant & Kebab Ghor': {
    nameBn: 'রয়েল রেস্টুরেন্ট ও কাবাব ঘর'
  },
  'Live Pizza': {
    nameBn: 'লাইভ পিজ্জা',
    logo: photo('live-pizza-logo.svg'),
    phone: '01805054665',
    phoneLink: '+8801805054665',
    location: 'Amishapara, Sonaimuri, Noakhali'
  },
  'Mayer Doya Chotpoti & Fuchka House': { nameBn: 'মায়ের দোয়া চটপটি এন্ড ফুসকা হাউজ', logo: photo('mayer-doya-logo.svg') },
  'Ayojon Sweets': { nameBn: 'আয়োজন সুইটস', logo: photo('ayojon-sweets-logo.svg') },
  'Bornali Mishti Bipani': { nameBn: 'বনালী মিষ্টি বিপণি', logo: photo('bornali-mishti-logo.svg') },
  'Bhai Bondhu Dewti Mishtanna Bhandar & Confectionery': { nameBn: 'ভাই বন্ধু দেওটি মিষ্টান্ন ভান্ডার এন্ড কনফেকশনারি', logo: photo('bhai-bondhu-logo.svg') }
};

const menus = [
  {
    shop: 'Mayer Doya Chotpoti & Fuchka House',
    items: [
      ['Doi Fuchka', 120, 'Street Snacks', 'per plate', 'assets/products/photos/restaurants/mayer-doya-doi-fuchka-v2.png', true],
      ['Fuchka (Full Plate)', 60, 'Street Snacks', 'per full plate', 'assets/products/photos/restaurants/tripti-fuchka-plate-v1.jpg', true],
      ['Chotpoti (Full Plate)', 50, 'Street Snacks', 'per full plate', 'assets/products/photos/restaurants/tripti-chotpoti-plate-v1.jpg', true],
      ['Bhelpuri (Full Plate)', 50, 'Street Snacks', 'per full plate', 'assets/products/photos/restaurants/tripti-bhelpuri-dhaka-v2.jpg', false],
      ['Halim (Full Bowl)', 60, 'Street Snacks', 'per bowl', 'assets/products/photos/restaurants/mayer-doya-halim-bowl-v2.png', false],
      ['Chola Muri (Plate)', 50, 'Street Snacks', 'per plate', 'assets/products/photos/restaurants/mayer-doya-chola-muri-v2.png', false],
      ['Egg Muri (Plate)', 50, 'Street Snacks', 'per plate', 'assets/products/photos/restaurants/mayer-doya-egg-muri-v2.png', false],
      ['Normal Muri (Plate)', 30, 'Street Snacks', 'per plate', 'assets/products/photos/restaurants/mayer-doya-normal-muri-v2.png', false],
      ['Halim (Big Box)', 250, 'Takeaway Boxes', 'per big box', 'assets/products/photos/restaurants/mayer-doya-halim-big-v2.png', false],
      ['Halim (Small Box)', 120, 'Takeaway Boxes', 'per small box', 'assets/products/photos/restaurants/mayer-doya-halim-small-v2.png', false],
      ['Chotpoti (Big Box)', 150, 'Takeaway Boxes', 'per big box', 'assets/products/photos/restaurants/mayer-doya-chotpoti-big-v2.png', false],
      ['Chotpoti (Small Box)', 80, 'Takeaway Boxes', 'per small box', 'assets/products/photos/restaurants/mayer-doya-chotpoti-small-v2.png', false]
    ]
  },
  {
    shop: 'Dhaka Kacchi Bhai',
    items: [
      ['Basmati Kacchi (Full Plate)', 250, 'Kacchi & Biryani', 'per full plate', 'assets/products/photos/restaurants/dhaka-kacchi-bhai-kacchi-v1.jpg', true],
      ['Shahi Morog Polao with Egg', 170, 'Pulao', 'per plate', 'dhaka-shahi-morog-polao-white-v2.jpg', true],
      ['Beef Tehari (Full Plate)', 230, 'Tehari', 'per full plate', 'dhaka-beef-tehari-fluffy-v2.jpg', true],
      ['Beef Tehari (Half Plate)', 120, 'Tehari', 'per half plate', 'dhaka-beef-tehari-fluffy-v2.jpg'],
      ['Regular Morog Polao (Full Plate)', 140, 'Pulao', 'per full plate', 'dhaka-regular-morog-polao-white-v2.jpg'],
      ['Beef Kacchi (Full Plate)', 170, 'Kacchi & Biryani', 'per full plate', 'sprite:dhaka-kacchi-bhai-menu-sprite:5'],
      ['Morog Tehari (Full Plate)', 180, 'Tehari', 'per full plate', 'dhaka-morog-tehari-fluffy-v2.jpg'],
      ['Morog Tehari (Half Plate)', 90, 'Tehari', 'per half plate', 'dhaka-morog-tehari-fluffy-v2.jpg'],
      ['Borhani (1 Litre)', 200, 'Drinks', 'per litre', 'sprite:dhaka-kacchi-bhai-menu-sprite:8'],
      ['Borhani (Half Litre)', 100, 'Drinks', 'per half litre', 'sprite:dhaka-kacchi-bhai-menu-sprite:9'],
      ['Borhani (Glass)', 50, 'Drinks', 'per glass', 'sprite:dhaka-kacchi-bhai-menu-sprite:10']
    ]
  },
  {
    shop: 'Kacchi Ghor',
    items: [
      ['Kacchi', 250, 'Kacchi & Biryani', 'per plate', 'assets/products/photos/restaurants/kacchi-ghor-kacchi-v1.jpg', true],
      ['Regular Morog Polao', 140, 'Pulao', 'per plate', 'kacchighor-regular-morog-polao-white-v2.jpg', true],
      ['Beef Tehari (Full Plate)', 220, 'Tehari', 'per full plate', 'kacchighor-beef-tehari-fluffy-v2.jpg', true],
      ['Tehari (Half Plate)', 110, 'Tehari', 'per half plate', 'kacchighor-beef-tehari-fluffy-v2.jpg'],
      ['Sonali Morog Polao', 170, 'Pulao', 'per plate', 'kacchighor-sonali-morog-polao-white-v2.jpg'],
      ['Egg Polao', 70, 'Pulao', 'per plate', 'kacchighor-egg-polao-white-v2.jpg']
    ]
  },
  {
    shop: 'Haji Biryani',
    items: [
      ['Basmati Kacchi with Egg (Full Plate)', 250, 'Kacchi & Biryani', 'per full plate', 'assets/products/photos/restaurants/haji-biryani-kacchi-egg-v1.jpg', true],
      ['Shahi Morog Polao with Egg (Full Plate)', 180, 'Pulao', 'per full plate', 'haji-shahi-morog-polao-white-v2.jpg', true],
      ['Beef Tehari (Full Plate)', 240, 'Tehari', 'per full plate', 'haji-beef-tehari-fluffy-v2.jpg', true],
      ['Regular Morog Polao with Egg (Full Plate)', 150, 'Pulao', 'per full plate', 'haji-regular-morog-polao-white-v2.jpg'],
      ['Beef Tehari (Half Plate)', 120, 'Tehari', 'per half plate', 'haji-beef-tehari-fluffy-v2.jpg'],
      ['Egg Polao (Full Plate)', 80, 'Pulao', 'per full plate', 'haji-egg-polao-white-v2.jpg']
    ]
  },
  {
    shop: 'Tripti Fuchka, Chotpoti House & Jhalmuri',
    items: [
      ['Fuchka (1 Plate)', 50, 'Fuchka & Chotpoti', 'per plate', 'tripti-fuchka-plate-v1.jpg'],
      ['Chotpoti (1 Plate)', 40, 'Fuchka & Chotpoti', 'per plate', 'tripti-chotpoti-plate-v1.jpg'],
      ['Bhelpuri (1 Plate)', 40, 'Fuchka & Chotpoti', 'per plate', 'tripti-bhelpuri-dhaka-v2.jpg'],
      ['Jhalmuri (1 Plate)', 30, 'Street Snacks', 'per plate', 'tripti-jhalmuri-plate-v1.jpg'],
      ['Chotpoti Big Box Parcel', 150, 'Takeaway Boxes', 'per box', 'tripti-chotpoti-big-box-v1.jpg'],
      ['Chotpoti Small Box Parcel', 80, 'Takeaway Boxes', 'per box', 'tripti-chotpoti-small-box-v1.jpg'],
      ['Fuchka Parcel (1 Plate)', 50, 'Takeaway Boxes', 'per plate', 'tripti-fuchka-parcel-v1.jpg']
    ]
  },
  {
    shop: 'Royal Restaurant & Kebab Ghor',
    items: [
      ['Singara', 10, 'Breakfast', 'per piece', 'assets/products/photos/restaurants/dhan-singara-v1.jpg', true, 'morning'],
      ['Samosa', 10, 'Breakfast', 'per piece', 'assets/products/photos/restaurants/dhan-samosa-v1.jpg', false, 'morning'],
      ['Chicken Grill', 130, 'Evening Menu', 'per serving', 'assets/products/photos/restaurants/dhan-chicken-grill-quarter-v1.jpg', true, 'evening'],
      ['Chicken Chap', 130, 'Evening Menu', 'per serving', 'assets/products/photos/restaurants/dhan-chicken-chap-quarter-v2.jpg', false, 'evening'],
      ['Paratha', 10, 'Evening Menu', 'per piece', 'assets/products/photos/restaurants/dhan-paratha-afternoon-v1.jpg', false, 'evening'],
      ['Roti', 15, 'Evening Menu', 'per piece', 'assets/products/photos/restaurants/dhan-naan-roti-afternoon-v1.jpg', false, 'evening'],
      ['Naan', 30, 'Evening Menu', 'per piece', 'assets/products/photos/restaurants/dhan-special-naan-roti-v1.jpg', false, 'evening'],
      ['Butter Naan', 40, 'Evening Menu', 'per piece', 'assets/products/photos/restaurants/dhan-naan-roti-afternoon-v1.jpg', false, 'evening']
    ]
  },
  {
    shop: 'Live Pizza',
    items: [
      ['B.B.Q Pizza', 240, 'Pizza', 'per pizza', 'assets/products/photos/restaurants/live-pizza-bbq-v1.jpg', true, null, [{label:'8″',price:240},{label:'10″',price:320},{label:'12″',price:400}], 'Ingredients: olive, oregano and cheese.'],
      ['Margarita Pizza', 230, 'Pizza', 'per pizza', 'assets/products/photos/restaurants/live-pizza-margarita-v1.jpg', false, null, [{label:'8″',price:230},{label:'10″',price:370},{label:'12″',price:450}], 'Ingredients: cheese, chicken, black olive and oregano.'],
      ['Sausage Paradise Pizza', 250, 'Pizza', 'per pizza', 'assets/products/photos/restaurants/live-pizza-sausage-paradise-v1.jpg', false, null, [{label:'8″',price:250},{label:'10″',price:380},{label:'12″',price:470}], 'Ingredients: cheese, chicken, capsicum and oregano.'],
      ['Naga Pizza', 250, 'Pizza', 'per pizza', 'assets/products/photos/restaurants/live-pizza-naga-v1.jpg', false, null, [{label:'8″',price:250},{label:'10″',price:320},{label:'12″',price:420}], 'Ingredients: cheese, chicken, mushroom and capsicum.'],
      ['Mushroom Pizza', 270, 'Pizza', 'per pizza', 'assets/products/photos/restaurants/live-pizza-mushroom-v1.jpg', false, null, [{label:'8″',price:270},{label:'10″',price:350},{label:'12″',price:450}], 'Ingredients: cheese, chicken, capsicum and sauces.'],
      ['Cheese Pizza', 240, 'Pizza', 'per pizza', 'assets/products/photos/restaurants/live-pizza-cheese-v1.jpg', false, null, [{label:'8″',price:240},{label:'10″',price:370},{label:'12″',price:450}], 'Ingredients: cheese, chicken, capsicum, tomato and oregano.'],
      ['Shawarma', 100, 'Wraps & Burgers', 'per piece', 'assets/products/photos/live-bakery/shawarma-roll-v2.jpg', false],
      ['Burger', 60, 'Wraps & Burgers', 'per piece', 'assets/products/photos/live-bakery/small-burger-v2.jpg', false]
    ]
  },
  {
    shop: 'Dhanshiri Hotel & Restaurant',
    items: [
      ['Singara', 10, 'Breakfast', 'per piece', 'dhan-singara-v1.jpg', false, 'morning'],
      ['Samosa', 10, 'Breakfast', 'per piece', 'dhan-samosa-v1.jpg', false, 'morning'],
      ['Paratha (Breakfast)', 10, 'Breakfast', 'per piece', 'dhan-paratha-breakfast-v1.jpg', false, 'morning'],
      ['Roti (Breakfast)', 10, 'Breakfast', 'per piece', 'dhan-naan-roti-breakfast-v1.jpg', false, 'morning'],
      ['Tea', 15, 'Breakfast', 'per cup', 'dhan-tea-v1.jpg', false, 'morning'],
      ['Bhaji', 15, 'Breakfast', 'per serving', 'dhan-bhaji-v1.jpg', false, 'morning'],
      ['Egg', 25, 'Breakfast', 'per piece', 'dhan-egg-v1.jpg', false, 'morning'],
      ['Chicken Gizzard & Liver', 80, 'Breakfast', 'per serving', 'dhan-chicken-gizzard-liver-v1.jpg', false, 'morning'],
      ['Chicken Chap (Breakfast)', 80, 'Breakfast', 'per serving', 'dhan-chicken-chap-breakfast-v2.jpg', false, 'morning'],
      ['Chicken Grill (Quarter)', 100, 'Afternoon Snacks', 'per quarter chicken', 'dhan-chicken-grill-quarter-v1.jpg', false, 'afternoon'],
      ['Chicken Grill (Full)', 400, 'Afternoon Snacks', 'per full chicken', 'dhan-chicken-grill-full-v1.jpg', false, 'afternoon'],
      ['Chicken Chap (Quarter)', 120, 'Afternoon Snacks', 'per quarter chicken', 'dhan-chicken-chap-quarter-v2.jpg', false, 'afternoon'],
      ['Chicken Chap (Full)', 480, 'Afternoon Snacks', 'per full chicken', 'dhan-chicken-chap-full-v2.jpg', false, 'afternoon'],
      ['Chicken Halim (Half Kg)', 160, 'Afternoon Snacks', 'per half kg', 'dhan-chicken-halim-half-v1.jpg', false, 'afternoon'],
      ['Chicken Halim (1 Kg)', 300, 'Afternoon Snacks', 'per kg', 'dhan-chicken-halim-full-v1.jpg', false, 'afternoon'],
      ['Beef Halim (Half Kg)', 180, 'Afternoon Snacks', 'per half kg', 'dhan-beef-halim-half-v1.jpg', false, 'afternoon'],
      ['Beef Halim (1 Kg)', 360, 'Afternoon Snacks', 'per kg', 'dhan-beef-halim-full-v1.jpg', false, 'afternoon'],
      ['Special Roti', 40, 'Afternoon Snacks', 'per piece', 'dhan-special-naan-roti-v1.jpg', false, 'afternoon'],
      ['Roti (Afternoon)', 10, 'Afternoon Snacks', 'per piece', 'dhan-naan-roti-afternoon-v1.jpg', false, 'afternoon'],
      ['Paratha (Afternoon)', 10, 'Afternoon Snacks', 'per piece', 'dhan-paratha-afternoon-v1.jpg', false, 'afternoon']
    ]
  },
  {
    shop: 'Ayojon Sweets',
    items: [
      ['Normal Mishti (White / Black)', 350, 'Selected Sweets', 'per kg', 'assets/products/photos/restaurants/ayojon-normal-mishti-v1.jpg', true, null, null, 'Pre-order sweets · price per listed quantity; availability confirmed by the shop.', true],
      ['Ayojon Chomchom', 550, 'Selected Sweets', 'per kg', 'assets/products/photos/restaurants/ayojon-chomchom-v1.jpg', false, null, null, 'Pre-order sweets · price per listed quantity; availability confirmed by the shop.', true],
      ['Mochak', 550, 'Selected Sweets', 'per kg', 'assets/products/photos/restaurants/ayojon-mochak-v1.jpg', false, null, null, 'Pre-order sweets · price per listed quantity; availability confirmed by the shop.', true],
      ['Badami Bhog', 500, 'Selected Sweets', 'per kg', 'assets/products/photos/restaurants/ayojon-badami-bhog-v1.jpg', false, null, null, 'Pre-order sweets · price per listed quantity; availability confirmed by the shop.', true],
      ['Khir Langcha', 550, 'Selected Sweets', 'per kg', 'assets/products/photos/restaurants/ayojon-khir-langcha-v1.jpg', false, null, null, 'Pre-order sweets · price per listed quantity; availability confirmed by the shop.', true],
      ['Chhanar Toast', 550, 'Selected Sweets', 'per kg', 'assets/products/photos/restaurants/ayojon-chanar-toast-v1.jpg', false, null, null, 'Pre-order sweets · price per listed quantity; availability confirmed by the shop.', true],
      ['Tok Doi Bowl', 250, 'Selected Sweets', 'per bowl', 'assets/products/photos/restaurants/ayojon-tok-doi-v1.jpg', false, null, null, 'Pre-order sweets · price per listed quantity; availability confirmed by the shop.', true],
      ['Rasmalai', 500, 'Selected Sweets', 'per kg', 'assets/products/photos/restaurants/ayojon-rasmalai-v1.jpg', false, null, null, 'Pre-order sweets · price per listed quantity; availability confirmed by the shop.', true],
      ['Khir Mohan (18 Pieces)', 650, 'Selected Sweets', 'per 18 pieces', 'assets/products/photos/restaurants/ayojon-khir-mohan-v1.jpg', false, null, null, 'Pre-order sweets · price per listed quantity; availability confirmed by the shop.', true],
      ['Chhanar Sandesh', 750, 'Selected Sweets', 'per kg', 'assets/products/photos/restaurants/ayojon-chanar-sandesh-v1.jpg', false, null, null, 'Pre-order sweets · price per listed quantity; availability confirmed by the shop.', true]
    ]
  },
  {
    shop: 'Bornali Mishti Bipani',
    items: [
      ['Bornali Doi', 200, 'Selected Sweets', 'kg', 'assets/products/photos/restaurants/bornali-doi-v1.jpg', true, null, null, 'Pre-order · listed price; availability confirmed by the shop.', true],
      ['Rasmalai', 280, 'Selected Sweets', 'kg', 'assets/products/photos/restaurants/bornali-rasmalai-v1.jpg', false, null, null, 'Pre-order · listed price; availability confirmed by the shop.', true],
      ['White Mishti', 250, 'Selected Sweets', 'kg', 'assets/products/photos/restaurants/bornali-white-mishti-v1.jpg', false, null, null, 'Pre-order · listed price; availability confirmed by the shop.', true],
      ['Tok Doi', 160, 'Selected Sweets', 'kg', 'assets/products/photos/restaurants/bornali-doi-v1.jpg', false, null, null, 'Pre-order · listed price; availability confirmed by the shop.', true],
      ['Tok Doi (Half kg)', 80, 'Selected Sweets', 'per half kg', 'assets/products/photos/restaurants/bornali-doi-v1.jpg', false, null, null, 'Pre-order · listed price; availability confirmed by the shop.', true]
    ]
  },
  {
    shop: 'Bhai Bondhu Dewti Mishtanna Bhandar & Confectionery',
    items: [
      ['Mishti (with syrup)', 240, 'Selected Sweets', 'kg', 'assets/products/photos/restaurants/bhaibondhu-white-mishti-v1.jpg', true, null, null, 'Pre-order · listed price; availability confirmed by the shop.', true],
      ['Mishti (without syrup)', 450, 'Selected Sweets', 'kg', 'assets/products/photos/restaurants/bhaibondhu-white-mishti-v1.jpg', false, null, null, 'Pre-order · listed price; availability confirmed by the shop.', true],
      ['White Doi', 180, 'Selected Sweets', 'kg', 'assets/products/photos/restaurants/bhaibondhu-doi-v1.jpg', false, null, null, 'Pre-order · listed price; availability confirmed by the shop.', true],
      ['Mini Doi', 25, 'Selected Sweets', 'per piece', 'assets/products/photos/restaurants/bhaibondhu-doi-v1.jpg', false, null, null, 'Pre-order · listed price; availability confirmed by the shop.', true],
      ['Rasmalai', 280, 'Selected Sweets', 'kg', 'assets/products/photos/restaurants/bhaibondhu-rasmalai-v1.jpg', false, null, null, 'Pre-order · listed price; availability confirmed by the shop.', true]
    ]
  },
];

const sweetNameBn = {
  'Doi Fuchka': 'দই ফুসকা',
  'Fuchka (Full Plate)': 'ফুসকা ফুল প্লেট',
  'Chotpoti (Full Plate)': 'চটপটি ফুল প্লেট',
  'Bhelpuri (Full Plate)': 'বেলপুরি ফুল প্লেট',
  'Halim (Full Bowl)': 'হালিম ফুল বাটি',
  'Chola Muri (Plate)': 'ছোলা মুড়ি প্লেট',
  'Egg Muri (Plate)': 'ডিম মুড়ি প্লেট',
  'Normal Muri (Plate)': 'নরমাল মুড়ি প্লেট',
  'Halim (Big Box)': 'হালিম বড় বক্স',
  'Halim (Small Box)': 'হালিম ছোট বক্স',
  'Chotpoti (Big Box)': 'চটপটি বড় বক্স',
  'Chotpoti (Small Box)': 'চটপটি ছোট বক্স',
  'Normal Mishti (White / Black)': 'নরমাল মিষ্টি (সাদা/কালো)',
  'Ayojon Chomchom': 'আয়োজন চমচম',
  'Mochak': 'মোচাক',
  'Badami Bhog': 'বাদামী ভোগ',
  'Khir Langcha': 'ক্ষীর ল্যাংচা',
  'Chhanar Toast': 'ছানার টোস্ট',
  'Tok Doi Bowl': 'টক দই বাটি',
  'Rasmalai': 'রস মালাই',
  'Khir Mohan (18 Pieces)': 'ক্ষীর মোহন (১৮ পিস)',
  'Chhanar Sandesh': 'ছানার সন্দেশ',
  'Bornali Doi': 'বনালী দই',
  'Tok Doi': 'টক দই',
  'Tok Doi (Half kg)': 'টক দই আধা কেজি',
  'Mishti (with syrup)': 'মিষ্টি (রসসহ)',
  'Mishti (without syrup)': 'মিষ্টি (রস ছাড়া)',
  'Mini Doi': 'মিনি দই',
  'White Mishti': 'মিষ্টি',
  'White Doi': 'সাদা দই',
  'Small White Mishti': 'ছোট সাদা মিষ্টি'
};
const sweetShopNameBn = {
  'Mayer Doya Chotpoti & Fuchka House': 'মায়ের দোয়া চটপটি এন্ড ফুসকা হাউজ',
  'Ayojon Sweets': 'আয়োজন সুইটস',
  'Bornali Mishti Bipani': 'বনালী মিষ্টি বিপণি',
  'Bhai Bondhu Dewti Mishtanna Bhandar & Confectionery': 'ভাই বন্ধু দেওটি মিষ্টান্ন ভান্ডার এন্ড কনফেকশনারি'
};
const sweetUnitBn = { 'per kg': 'প্রতি কেজি', 'kg': 'কেজি', 'per bowl': 'প্রতি বাটি', 'per 18 pieces': 'প্রতি ১৮ পিস', 'per half kg': 'প্রতি আধা কেজি', 'per cup': 'প্রতি কাপ', 'per piece': 'প্রতি পিস', 'per full plate': 'প্রতি ফুল প্লেট', 'per plate': 'প্রতি প্লেট', 'per big box': 'প্রতি বড় বক্স', 'per small box': 'প্রতি ছোট বক্স' };

export const restaurantProducts = menus.flatMap(({ shop, items }) => items.map(([name, price, menuCategory, unit, image, featured, serviceWindow, variants, customPriceNote, preOrderOnly, customPrice], index) => ({
  id: `${shop.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${shop === 'Bornali Mishti Bipani' ? ([2,3,1,4,5][index] || index + 1) : shop === 'Bhai Bondhu Dewti Mishtanna Bhandar & Confectionery' ? ([1,4,2,5,3][index] || index + 1) : index + 1}`,
  name,
  shop,
  ...(sweetShopNameBn[shop] ? { shopBn: sweetShopNameBn[shop] } : {}),
  ...(sweetNameBn[name] ? { nameBn: sweetNameBn[name] } : {}),
  ...(sweetUnitBn[unit] ? { unitBn: sweetUnitBn[unit] } : {}),
  category: 'food',
  menuCategory,
  price,
  unit,
  kind: menuCategory === 'Drinks' ? 'drink' : 'food',
  symbol: 'meal',
  image: photo(image),
  restaurant: true,
  featured: Boolean(featured),
  serviceWindow: serviceWindow || null,
  ...(variants?.length ? { variants } : {}),
  ...(preOrderOnly ? { preOrderOnly: true } : {}),
  ...(customPrice ? { customPrice: true } : {}),
  priceNote: customPriceNote || 'Partner menu price · stock and final total confirmed by the shop'
})));