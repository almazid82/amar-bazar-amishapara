// Updated Half Time Cafe partner menu, transcribed from the owner's latest posters.
// Prices are menu estimates and require shop confirmation before accepting an order.
const shop = 'Half Time Cafe';
const photo = name => name.startsWith('sprite:')||name.startsWith('assets/')?name:`assets/products/photos/${name}.jpg`;
const row = (name, price, category, unit, image, featuredRank = 0) => ({
  name, price, menuCategory: category, unit, image: photo(image), featuredRank, featured: featuredRank > 0
});

const menu = [
  row('New Year Combo Offer', 490, 'New Year Combo Offer', 'combo', 'assets/market/half-time-new-year-combo-2027-v2.jpg', 100),
  row('Potato Wedges', 60, 'Appetizer', 'per serving', 'assets/products/photos/halftime-potato-wedges-v2.jpg'),
  row('Chicken Strips (4 pcs)', 99, 'Appetizer', 'per serving', 'assets/products/photos/halftime-chicken-strips-v2.jpg'),
  row('Fried Chicken', 70, 'Appetizer', 'per piece', 'assets/products/photos/halftime-fried-chicken-v3.jpg', 1),
  row('Spicy Chicken', 70, 'Appetizer', 'per piece', 'sprite:ayojon-menu-sprite:4'),
  row('Regular Nachos', 159, 'Appetizer', 'per serving', 'sprite:ayojon-food-sprite:8'),
  row('Special Nachos', 199, 'Appetizer', 'per serving', 'sprite:ayojon-food-sprite:8'),

  row('Chicken Chow Mein', 99, 'Chow Mein & Pasta', 'per serving', 'halftime-noodle-chicken'),
  row('Naga Chow Mein', 129, 'Chow Mein & Pasta', 'per serving', 'halftime-noodle-naga'),
  row('Chicken Special Chow Mein (1/2)', 199, 'Chow Mein & Pasta', 'per serving', 'halftime-noodle-special'),
  row('Chicken Pasta', 110, 'Chow Mein & Pasta', 'per serving', 'halftime-pasta-chicken'),
  row('Cheese Pasta', 199, 'Chow Mein & Pasta', 'per serving', 'halftime-pasta-cheese'),
  row('Naga Pasta', 140, 'Chow Mein & Pasta', 'per serving', 'halftime-pasta-naga'),

  row('Classic Meat Box', 149, 'Meat Box', 'per box', 'sprite:halftime-meatbox-sprite:0'),
  row('Naga Meat Box', 159, 'Meat Box', 'per box', 'sprite:halftime-meatbox-sprite:1'),
  row('BBQ Meat Box', 169, 'Meat Box', 'per box', 'sprite:halftime-meatbox-sprite:2'),
  row('Big Size Meat Box', 220, 'Meat Box', 'per box', 'sprite:halftime-meatbox-sprite:3'),
  row('Motka Meat Box', 199, 'Meat Box', 'per box', 'sprite:halftime-meatbox-sprite:4'),
  row('Family Motka Meat Box', 499, 'Meat Box', 'per box', 'sprite:halftime-meatbox-sprite:5'),

  row('Naga Wings (6 pcs)', 120, 'Wings', '6 pieces', 'sprite:halftime-specific-menu-sprite:6'),
  row('BBQ Wings (6 pcs)', 130, 'Wings', '6 pieces', 'sprite:halftime-specific-menu-sprite:7'),
  row('Crispy Wings (6 pcs)', 120, 'Wings', '6 pieces', 'sprite:halftime-specific-menu-sprite:8'),
  row('Buffalo Wings (6 pcs)', 150, 'Wings', '6 pieces', 'sprite:halftime-specific-menu-sprite:9'),

  row('Lemon Mint', 49, 'Fresh Juice', 'per glass', 'halftime-juice-lemon-mint'),
  row('Virgin Mojito', 79, 'Fresh Juice', 'per glass', 'halftime-juice-mojito'),
  row('Papaya Juice', 69, 'Fresh Juice', 'per glass', 'halftime-juice-papaya'),
  row('Orange Juice', 99, 'Fresh Juice', 'per glass', 'halftime-juice-orange'),
  row('Mango Juice', 99, 'Fresh Juice', 'per glass', 'halftime-juice-mango'),

  row('Cold Coffee', 99, 'Shake', 'per glass', 'halftime-shake-cold-coffee'),
  row('Vanilla Milkshake', 119, 'Shake', 'per glass', 'halftime-shake-vanilla'),
  row('Strawberry Milkshake', 119, 'Shake', 'per glass', 'halftime-shake-strawberry'),
  row('Chocolate Milkshake', 119, 'Shake', 'per glass', 'halftime-shake-chocolate'),
  row('KitKat Milkshake (4 fingers)', 179, 'Shake', 'per glass', 'halftime-shake-kitkat'),
  row('Mango Milkshake', 119, 'Shake', 'per glass', 'halftime-shake-mango'),

  row('Regular Lassi', 80, 'Lassi', 'per glass', 'halftime-lassi-regular'),
  row('Chocolate Lassi', 100, 'Lassi', 'per glass', 'halftime-lassi-chocolate'),
  row('Strawberry Lassi', 100, 'Lassi', 'per glass', 'halftime-lassi-strawberry'),
  row('Arabian Lassi', 180, 'Lassi', 'per glass', 'halftime-lassi-arabian'),
  row('Mango Lassi', 100, 'Lassi', 'per glass', 'halftime-lassi-mango'),

  row('Steam Momos (6 pcs)', 110, 'Momos', '6 pieces', 'sprite:halftime-specific-menu-sprite:13', 3),
  row('Fried Momos (6 pcs)', 120, 'Momos', '6 pieces', 'sprite:halftime-specific-menu-sprite:14'),
  row('Naga Momos (6 pcs)', 140, 'Momos', '6 pieces', 'sprite:halftime-specific-menu-sprite:15'),
  row('BBQ Momos (6 pcs)', 150, 'Momos', '6 pieces', 'halftime-bbq-momos'),

  row('Mini Burger', 70, 'Burger', 'each', 'sprite:pizza-burger-sprite:9', 2),
  row('Regular Burger', 99, 'Burger', 'each', 'sprite:pizza-burger-sprite:9'),
  row('Regular Burger (With Cheese)', 140, 'Burger', 'each', 'sprite:pizza-burger-sprite:11'),
  row('Crispy Burger', 120, 'Burger', 'each', 'sprite:pizza-burger-sprite:9'),
  row('Crispy Burger (With Cheese)', 150, 'Burger', 'each', 'sprite:pizza-burger-sprite:12'),
  row('Naga Burger', 120, 'Burger', 'each', 'sprite:pizza-burger-sprite:8'),
  row('Naga Burger (With Cheese)', 159, 'Burger', 'each', 'sprite:pizza-burger-sprite:8'),
  row('BBQ Burger', 140, 'Burger', 'each', 'sprite:pizza-burger-sprite:14'),
  row('BBQ Burger (With Cheese)', 180, 'Burger', 'each', 'sprite:pizza-burger-sprite:14'),
  row('American Spicy Burger', 195, 'Burger', 'each', 'sprite:pizza-burger-sprite:14'),
  row('Jumbo Burger', 199, 'Burger', 'each', 'sprite:pizza-burger-sprite:15'),

  row('Regular Chicken Shawarma', 99, 'Shawarma', 'each', 'sprite:halftime-specific-menu-sprite:10'),
  row('Chicken Cheese Shawarma', 149, 'Shawarma', 'each', 'sprite:halftime-specific-menu-sprite:11'),
  row('Sub Sandwich', 130, 'Shawarma', 'each', 'sprite:halftime-specific-menu-sprite:12')
].map((product, index) => ({
  id: `halftime-updated-${product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  shop,
  category: 'food',
  kind: ['Fresh Juice', 'Shake', 'Lassi'].includes(product.menuCategory) ? 'drink' : 'food',
  symbol: 'meal',
  restaurant: true,
  priceNote: 'Updated Half Time Cafe menu · confirm availability',
  ...product,
  ...(product.name==='New Year Combo Offer'?{nameBn:'নববর্ষ কম্বো অফার',priceNote:'New Year combo offer · valid Jan 1–3, 2027'}:{})
}));

export const halfTimeMenu = menu;
export const halfTimePartner = {
  [shop]: { nameBn: 'হাফ টাইম ক্যাফে', logo: 'assets/products/photos/restaurants/halftime-logo.jpg' }
};
