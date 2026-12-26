// Live Bakery menu transcribed from the owner-provided list.
const shop = 'Live Bakery';
const bakeryPhoto = file => file.startsWith('sprite:') ? file : `assets/products/photos/${file}`;
const bakeryItem = (name, price, menuCategory, unit, image, featuredRank = 0) => ({
  id: `live-bakery-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
  name, price, shop, category: 'food', menuCategory, unit, image: bakeryPhoto(image),
  kind: 'food', symbol: 'snack', restaurant: true,
  featured: featuredRank > 0, featuredRank,
  priceNote: 'Price from the supplied Live Bakery menu · confirm availability by phone'
});

export const liveBakeryPartner = {
  [shop]: { nameBn: 'লাইভ বেকারি', logo: bakeryPhoto('live-bakery/logo.svg') }
};

export const liveBakeryMenu = [
  bakeryItem('Pauruti (Large)', 110, 'Bread & Buns', 'each', 'live-bakery/large-bread.png', 1),
  bakeryItem('Pauruti (Small)', 60, 'Bread & Buns', 'each', 'live-bakery/large-bread.png'),
  bakeryItem('Plain Cake (Large)', 210, 'Cakes & Pastries', 'each', 'live-bakery/plain-cake-bakery-v3.jpg'),
  bakeryItem('Plain Cake (Small)', 110, 'Cakes & Pastries', 'each', 'live-bakery/plain-cake-bakery-v3.jpg'),
  bakeryItem('Fruit Cake (Large)', 240, 'Cakes & Pastries', 'each', 'live-bakery/fruit-cake.png', 2),
  bakeryItem('Fruit Cake (Small)', 120, 'Cakes & Pastries', 'each', 'live-bakery/fruit-cake.png'),
  bakeryItem('Top Cake', 20, 'Cakes & Pastries', 'each', 'live-bakery/top-cake-v2.jpg'),
  bakeryItem('Chicken Papatta', 70, 'Savory Bakery', 'each', 'live-bakery/chicken-papatta-v2.jpg'),
  bakeryItem('Irani Roll', 70, 'Savory Bakery', 'each', 'live-bakery/irani-roll-v2.jpg'),
  bakeryItem('Mini Pizza', 70, 'Pizza & Burgers', 'each', 'foodi-pizza.jpg'),
  bakeryItem('Big Pizza', 250, 'Pizza & Burgers', 'each', 'foodi-pizza.jpg'),
  bakeryItem('Meat Loaf', 60, 'Savory Bakery', 'each', 'live-bakery/meat-loaf-v2.jpg'),
  bakeryItem('Shawarma Roll', 100, 'Savory Bakery', 'each', 'live-bakery/shawarma-roll-v2.jpg'),
  bakeryItem('Chicken Patties', 30, 'Savory Bakery', 'each', 'live-bakery/chicken-patties-v2.jpg', 3),
  bakeryItem('Chicken Roll', 40, 'Savory Bakery', 'each', 'live-bakery/chicken-roll-v2.jpg'),
  bakeryItem('Chicken', 80, 'Chicken Items', 'each', 'restaurants/dhan-chicken-grill-quarter-v1.jpg'),
  bakeryItem('Chicken Paratha', 70, 'Savory Bakery', 'each', 'live-bakery/chicken-paratha-v2.jpg'),
  bakeryItem('Butter Bun', 20, 'Bread & Buns', 'each', 'live-bakery/butter-bun-v2.jpg'),
  bakeryItem('Shapla Bun', 20, 'Bread & Buns', 'each', 'live-bakery/shapla-bun-v2.jpg'),
  bakeryItem('Sweet Bun Packet', 70, 'Bread & Buns', 'per packet', 'live-bakery/sweet-bun-packet-v2.jpg'),
  bakeryItem('7-Bun Packet', 70, 'Bread & Buns', 'per packet', 'live-bakery/seven-bun-packet-v2.jpg'),
  bakeryItem('Bun', 10, 'Bread & Buns', 'each', 'live-bakery/plain-bun-v2.jpg'),
  bakeryItem('Big Burger', 120, 'Pizza & Burgers', 'each', 'live-bakery/big-burger-v2.jpg'),
  bakeryItem('Small Burger', 50, 'Pizza & Burgers', 'each', 'live-bakery/small-burger-v2.jpg'),
  bakeryItem('Danish', 30, 'Cakes & Pastries', 'each', 'live-bakery/danish-v2.jpg'),
  bakeryItem('Bakarkhani', 20, 'Bread & Buns', 'each', 'live-bakery/bakarkhani-dhaka-flat-v3.jpg'),
  bakeryItem('Hotdog', 80, 'Pizza & Burgers', 'each', 'sprite:pizza-burger-sprite:13'),
  bakeryItem('Tikka Burger', 80, 'Pizza & Burgers', 'each', 'live-bakery/tikka-burger-v2.jpg'),
  bakeryItem('Slice Burger', 100, 'Pizza & Burgers', 'each', 'live-bakery/slice-burger-v2.jpg'),
  bakeryItem('Cake Bread (Large)', 150, 'Cakes & Pastries', 'each', 'live-bakery/cake-bread-v2.jpg'),
  bakeryItem('Cake Bread (Small)', 80, 'Cakes & Pastries', 'each', 'live-bakery/cake-bread-v2.jpg'),
  bakeryItem('Pastry Cake', 50, 'Cakes & Pastries', 'each', 'live-bakery/pastry-cake-v2.jpg'),
  bakeryItem('Dry Cake', 420, 'Cakes & Pastries', 'per kg', 'live-bakery/dry-cake-v2.jpg'),
  bakeryItem('Almond Biscuits', 400, 'Biscuits & Toast', 'per kg', 'live-bakery/almond-biscuits-v2.jpg'),
  bakeryItem('Sweet Toast', 300, 'Biscuits & Toast', 'per kg', 'live-bakery/sweet-toast-v2.jpg'),
  bakeryItem('Sweet Finger', 300, 'Biscuits & Toast', 'per kg', 'live-bakery/sweet-finger-v2.jpg'),
  bakeryItem('Toast', 260, 'Biscuits & Toast', 'per kg', 'live-bakery/plain-toast-v2.jpg'),
  bakeryItem('Cherry Fruit Biscuits', 400, 'Biscuits & Toast', 'per kg', 'live-bakery/cherry-biscuits-v2.jpg'),
  bakeryItem('Coconut Biscuits', 400, 'Biscuits & Toast', 'per kg', 'live-bakery/coconut-biscuits-v2.jpg')
];
