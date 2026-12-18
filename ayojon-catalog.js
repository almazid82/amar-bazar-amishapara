// Ayojon Restaurant pilot menu, transcribed from the four owner-supplied posters.
// Size/portion choices are kept on one card so customers can compare prices easily.
const restaurant = 'Ayojon Restaurant';
const image = file => file.startsWith('sprite:')?file:file.startsWith('restaurant:')
  ? `assets/products/photos/restaurants/${file.slice('restaurant:'.length)}`
  : `assets/products/photos/${file}`;
const item = (name, menuCategory, price, unit, photo, options = {}) => ({
  name, menuCategory, price, unit, image: image(photo), ...options
});
const sizes = (pairs, unitLabel = 'portion') => pairs.map(([label, price]) => ({ label, price, unit: [label, unitLabel].filter(Boolean).join(' ') }));

const sections = [
  { category: 'Khichuri', items: [
    item('Chicken Khichuri', 'Khichuri', 220, 'per plate', 'restaurant:ayojon-chicken-khichuri.jpg'),
    item('Beef Khichuri', 'Khichuri', 280, 'per plate', 'sprite:ayojon-food-sprite:1'),
    item('Khichuri with Masala', 'Khichuri', 240, 'per plate', 'sprite:ayojon-food-sprite:2')
  ]},
  { category: 'Sandwich & Shawarma', items: [
    item('Sub Sandwich', 'Sandwich & Shawarma', 170, 'each', 'sprite:ayojon-food-sprite:4'),
    item('Chicken Sandwich', 'Sandwich & Shawarma', 100, 'each', 'sprite:ayojon-food-sprite:4'),
    item('Club Sandwich', 'Sandwich & Shawarma', 140, 'each', 'sprite:ayojon-food-sprite:3'),
    item('Grilled Chicken Shawarma', 'Sandwich & Shawarma', 150, 'each', 'halftime-shawarma.jpg')
  ]},
  { category: 'Sizzling', items: [
    item('Chicken Sizzling', 'Sizzling', 350, 'per serving', 'sprite:ayojon-food-sprite:5'),
    item('Beef Sizzling', 'Sizzling', 400, 'per serving', 'sprite:ayojon-food-sprite:6')
  ]},
  { category: 'Meat Box', items: [
    item('Ayojon Special Meat Box', 'Meat Box', 280, 'per box', 'sprite:ayojon-meatbox-sprite:0', { featured: true, featuredRank: 3 }),
    item('Crispy Meat Box', 'Meat Box', 190, 'per box', 'sprite:ayojon-meatbox-sprite:1'),
    item('Ayojon Nachos', 'Meat Box', 260, 'per serving', 'sprite:ayojon-food-sprite:8'),
    item('Naga Meat Box', 'Meat Box', 250, 'per box', 'sprite:ayojon-meatbox-sprite:2')
  ]},
  { category: 'Set Menu', items: [
    item('Platter 1 · Fried Rice, Chicken Fry, Salad & Coke', 'Set Menu', 250, 'per platter', 'sprite:ayojon-food-sprite:9'),
    item('Platter 2 · Fried Rice, Chicken Fry, Chinese Vegetables, Salad & Coke', 'Set Menu', 270, 'per platter', 'sprite:ayojon-food-sprite:10'),
    item('Platter 3 · Fried Rice, BBQ Chicken, Chinese Vegetables, Salad & Coke', 'Set Menu', 350, 'per platter', 'sprite:ayojon-food-sprite:11'),
    item('Platter 4 · Fried Rice, Chicken Masala, Vegetables, Salad & Coke', 'Set Menu', 360, 'per platter', 'sprite:ayojon-food-sprite:12')
  ]},
  { category: 'Salad', items: [
    item('Cashew Nut Salad', 'Salad', 280, 'per portion', 'sprite:ayojon-food-sprite:13', { variants: sizes([['1:2', 280], ['1:3', 490]]) }),
    item('Grilled Chicken Salad', 'Salad', 260, 'per portion', 'sprite:ayojon-food-sprite:14', { variants: sizes([['1:2', 260], ['1:3', 400]]) }),
    item('Green Salad', 'Salad', 199, 'per portion', 'sprite:ayojon-food-sprite:15', { variants: sizes([['1:2', 199], ['1:3', 299]]) })
  ]},
  { category: 'Indian Platter', items: [
    item('Chicken Tandoori with 2 Luchi & Salad', 'Indian Platter', 220, 'per platter', 'sprite:ayojon-menu-sprite:0'),
    item('Chicken Chaap with 2 Luchi & Salad', 'Indian Platter', 200, 'per platter', 'sprite:ayojon-menu-sprite:1'),
    item('Masala Chicken with 2 Luchi & Salad', 'Indian Platter', 210, 'per platter', 'sprite:ayojon-menu-sprite:2')
  ]},
  { category: 'Appetizer', items: [
    item('Crispy Fried Chicken (1 pc)', 'Appetizer', 140, 'per piece', 'sprite:ayojon-menu-sprite:3'),
    item('Thai Chicken Fried (1 pc)', 'Appetizer', 130, 'per piece', 'sprite:ayojon-menu-sprite:4'),
    item('Naga Drum (2 pcs)', 'Appetizer', 300, 'per serving', 'sprite:ayojon-menu-sprite:5'),
    item('French Fry', 'Appetizer', 150, 'per serving', 'sprite:ayojon-menu-sprite:6'),
    item('Chicken Ball (6 pcs)', 'Appetizer', 240, 'per serving', 'sprite:ayojon-menu-sprite:7'),
    item('Nachos', 'Appetizer', 260, 'per serving', 'sprite:ayojon-food-sprite:8'),
    item('Chicken Pakora', 'Appetizer', 280, 'per serving', 'sprite:ayojon-menu-sprite:8'),
    item('Sola Bhatora', 'Appetizer', 250, 'per serving', 'sprite:ayojon-menu-sprite:9')
  ]},
  { category: 'Soup', items: [
    item('Thai Thick Soup', 'Soup', 300, 'per portion', 'sprite:ayojon-menu-sprite:10', { variants: sizes([['1:2', 300], ['1:4', 550]]) }),
    item('Corn Soup', 'Soup', 220, 'per portion', 'sprite:ayojon-menu-sprite:12', { variants: sizes([['1:2', 220], ['1:4', 450]]) }),
    item('Clear Soup', 'Soup', 200, 'per portion', 'sprite:ayojon-menu-sprite:11', { variants: sizes([['1:2', 200], ['1:4', 380]]) })
  ]},
  { category: 'Noodles', items: [
    item('Ayojon Special Noodles', 'Noodles', 290, 'per portion', 'sprite:ayojon-menu-sprite:13', { variants: sizes([['1:2', 290], ['1:4', 490]]) }),
    item('Chicken Thai Noodles', 'Noodles', 220, 'per portion', 'halftime-noodle-chicken.jpg', { variants: sizes([['1:2', 220], ['1:4', 480]]) }),
    item('Chicken Chowmein', 'Noodles', 260, 'per portion', 'sprite:partner-food-sprite:9', { variants: sizes([['1:2', 260], ['1:4', 450]]) })
  ]},
  { category: 'Pasta', items: [
    item('Ayojon Special Pasta', 'Pasta', 250, 'per serving', 'sprite:ayojon-menu-sprite:14'),
    item('Oven Cheese Pasta', 'Pasta', 220, 'per serving', 'halftime-pasta-cheese.jpg'),
    item('Chicken Pasta', 'Pasta', 220, 'per serving', 'halftime-pasta-chicken.jpg'),
    item('White Sauce Pasta', 'Pasta', 230, 'per serving', 'halftime-pasta-naga.jpg')
  ]},
  { category: 'Wings', items: [
    item('Crispy Wings (6 pcs)', 'Wings', 270, 'per serving', 'ayojon-wings-crispy-v2.jpg'),
    item('B.B.Q. Wings (6 pcs)', 'Wings', 290, 'per serving', 'ayojon-wings-bbq-v2.jpg'),
    item('Hot/Naga Wings (6 pcs)', 'Wings', 280, 'per serving', 'ayojon-wings-naga-v2.jpg'),
    item('Buffalo Wings (6 pcs)', 'Wings', 300, 'per serving', 'ayojon-wings-buffalo-v2.jpg')
  ]},
  { category: 'Burger', items: [
    item('Ayojon Special Burger', 'Burger', 270, 'each', 'sprite:pizza-burger-sprite:15', { featured: true, featuredRank: 2 }),
    item('B.B.Q. Burger', 'Burger', 240, 'each', 'sprite:pizza-burger-sprite:11'),
    item('Chicken Juicy Burger', 'Burger', 170, 'each', 'sprite:pizza-burger-sprite:9'),
    item('Sub Burger', 'Burger', 150, 'each', 'sprite:ayojon-food-sprite:4'),
    item('Peri Peri Burger', 'Burger', 200, 'each', 'sprite:pizza-burger-sprite:14'),
    item('Meat Lover Burger', 'Burger', 280, 'each', 'sprite:pizza-burger-sprite:15')
  ]},
  { category: 'Pizza', items: [
    item('Ayojon Special Pizza', 'Pizza', 550, '8″', 'restaurant:ayojon-pizza.jpg', { featured: true, featuredRank: 1, variants: sizes([['8″', 550], ['10″', 650], ['12″', 850]], '') }),
    item('Americano Pizza', 'Pizza', 550, '8″', 'foodi-pizza.jpg', { variants: sizes([['8″', 550], ['10″', 650], ['12″', 800]], '') }),
    item('Naga Pizza', 'Pizza', 500, '8″', 'restaurant:ayojon-pizza.jpg', { variants: sizes([['8″', 500], ['10″', 580], ['12″', 700]], '') }),
    item('Mexican Hot Pizza', 'Pizza', 500, '8″', 'foodi-pizza.jpg', { variants: sizes([['8″', 500], ['10″', 600], ['12″', 720]], '') }),
    item('Italian Margarita Pizza', 'Pizza', 500, '8″', 'restaurant:ayojon-pizza.jpg', { variants: sizes([['8″', 500], ['10″', 600], ['12″', 700]], '') })
  ]},
  { category: 'Lassi', items: [
    item('Regular Lassi', 'Lassi', 130, 'per glass', 'sprite:dessert-drink-sprite:2'),
    item('Chocolate Lassi', 'Lassi', 160, 'per glass', 'halftime-lassi-chocolate.jpg')
  ]},
  { category: 'Milkshake', items: [
    item('Vanilla Milkshake', 'Milkshake', 170, 'per glass', 'halftime-shake-vanilla.jpg'),
    item('Chocolate Milkshake', 'Milkshake', 180, 'per glass', 'halftime-shake-chocolate.jpg'),
    item('Strawberry Milkshake', 'Milkshake', 200, 'per glass', 'halftime-shake-strawberry.jpg'),
    item('KitKat Milkshake', 'Milkshake', 220, 'per glass', 'halftime-shake-kitkat.jpg')
  ]},
  { category: 'Coffee', items: [
    item('Regular Coffee', 'Coffee', 120, 'per cup', 'sprite:dessert-drink-sprite:3'),
    item('Black Coffee', 'Coffee', 90, 'per cup', 'sprite:dessert-drink-sprite:4'),
    item('Chocolate Cold Coffee', 'Coffee', 170, 'per glass', 'sprite:dessert-drink-sprite:11'),
    item('Cold Coffee', 'Coffee', 150, 'per glass', 'sprite:dessert-drink-sprite:8')
  ]},
  { category: 'Others', items: [
    item('Doi Chira', 'Others', 150, 'per serving', 'sprite:dessert-drink-sprite:1'),
    item('Mint Lemonade', 'Others', 100, 'per glass', 'sprite:dessert-drink-sprite:7'),
    item('Faluda', 'Others', 250, 'per glass', 'sprite:dessert-drink-sprite:0')
  ]}
];

export const ayojonMenuProducts = sections.flatMap(section => section.items.map((product, index) => ({
  id: `ayojon-${sections.slice(0, sections.indexOf(section)).reduce((sum, current) => sum + current.items.length, 0) + index + 1}`,
  shop: restaurant,
  category: 'food',
  kind: ['Lassi', 'Milkshake', 'Coffee', 'Others'].includes(section.category) ? 'drink' : 'food',
  symbol: 'meal',
  restaurant: true,
  featured: Boolean(product.featured),
  priceNote: 'Ayojon menu price · availability and final total confirmed by the shop',
  ...product
})));

export const ayojonPartner = {
  'Ayojon Restaurant': { nameBn: 'আয়োজন রেস্টুরেন্ট', logo: image('restaurant:ayojon-logo.jpg') }
};
