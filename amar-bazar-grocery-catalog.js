// Grocery request list for a typical neighborhood shop in Bangladesh.
// Prices are confirmed by the shop on WhatsApp; grocery quantities stay open-ended.
const shop = 'Amar Bazar Grocery';
const photo = name => name.startsWith('sprite:') ? name : `assets/products/photos/${/\.(?:png|jpe?g|webp)$/i.test(name) ? name : `${name}.jpg`}`;
const option = (label, quantityUnit = 'pack') => ({ label, quantityUnit, brand: true });
const loose = unit => option(`Loose · by ${unit}`, unit);
const packaged = (brand, size, quantityUnit = 'pack') => option(`${brand} · ${size}`, quantityUnit);
const weightAndCompany = (companies, buyingMethods = [
  { value: 'kg', label: 'Loose · by kg', quantityUnit: 'kg' },
  { value: 'sack', label: 'Full sack', quantityUnit: 'sack' }
]) => {
  const companyChoices = companies.map(value => ({ value, label: value }));
  return {
    groups: [
      { id: 'buyAs', label: 'Buying method', options: buyingMethods.map(({ value, label }) => ({ value, label })) },
      { id: 'company', label: 'Company', optionsBySelection: { buyAs: Object.fromEntries(buyingMethods.map(({ value }) => [value, companyChoices])) } }
    ],
    variants: buyingMethods.flatMap(method => companies.map(company => ({
      label: `${method.label} · ${company}`,
      quantityUnit: method.quantityUnit,
      brand: true,
      buyAs: method.value,
      company
    })))
  };
};
const weightSelection = (buyingMethods = [
  { value: 'kg', label: 'Loose · by kg', quantityUnit: 'kg' },
  { value: 'sack', label: 'Full sack', quantityUnit: 'sack' }
]) => ({
  groups: [{ id: 'buyAs', label: 'Buying method', options: buyingMethods.map(({ value, label }) => ({ value, label })) }],
  variants: buyingMethods.map(method => ({ label: method.label, quantityUnit: method.quantityUnit, buyAs: method.value }))
});
const seasonalVegetableOptions = [
  ['eggplant', 'Eggplant (Brinjal)'], ['cauliflower', 'Cauliflower'], ['cabbage', 'Cabbage'],
  ['bottle-gourd', 'Bottle Gourd (Lau)'], ['pumpkin', 'Pumpkin (Misti Kumra)'], ['spinach', 'Spinach'],
  ['okra', 'Okra (Dherosh)'], ['green-beans', 'Green Beans (Sheem)'], ['radish', 'Radish (Mula)'],
  ['pointed-gourd', 'Pointed Gourd (Potol)']
];
const seasonalVegetablePicker = {
  groups: [{ id: 'vegetable', label: 'Choose a vegetable', options: seasonalVegetableOptions.map(([value, label]) => ({ value, label })) }],
  variants: seasonalVegetableOptions.map(([value, label]) => ({ label: `${label} · kg`, vegetable: value, quantityUnit: 'kg', unit: 'kg' }))
};
const brandNotes = {
  'Bathing Soap': 'Brand preference: Lifebuoy, Lux or Keya · stock confirmed on WhatsApp',
  'Laundry Detergent': 'Brand preference: Wheel, Rin or Surf Excel · stock confirmed on WhatsApp',
  'Dishwashing Powder': 'Brand preference: Vim · stock confirmed on WhatsApp',
  'Dishwashing Bar': 'Brand preference: Vim or Bashundhara LIT · stock confirmed on WhatsApp',
  'Toothpaste': 'Brand preference: Colgate, Pepsodent, Closeup or Confident · stock confirmed on WhatsApp',
  'Tissue': 'Brand preference: Bashundhara, Fresh or Petal · stock confirmed on WhatsApp',
  'LPG Gas Cylinder': 'Cylinder exchange details will be confirmed by Amar Bazar on WhatsApp',
  'Seasonal Vegetables': 'Choose one seasonal vegetable and enter the quantity in kg · stock and price confirmed on WhatsApp'
};
const grocery = (name, menuCategory, unit, image, featuredRank = 0, variantConfig = null) => {
  const variants = Array.isArray(variantConfig) ? variantConfig : variantConfig?.variants || null;
  const variantGroups = Array.isArray(variantConfig) ? null : variantConfig?.groups || null;
  const symbol = menuCategory === 'Rice & Grains' ? 'rice'
    : menuCategory === 'Pulses & Beans' || menuCategory === 'Flour & Baking' ? 'lentil'
    : menuCategory === 'Oil, Salt & Sugar' ? 'oil'
    : menuCategory === 'Fresh Produce' ? 'veg'
    : menuCategory === 'Spices' ? 'spice'
    : menuCategory === 'Tea, Drinks & Snacks' || menuCategory === 'Bakery & Breakfast' ? 'snack'
    : menuCategory === 'Drinks & Beverages' ? 'tea' : 'meal';
  return {
    id: `amar-bazar-grocery-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
    name, shop, category: 'groceries', menuCategory, unit,
    image: photo(image), symbol,
    kind: ['Rice & Grains', 'Pulses & Beans', 'Flour & Baking'].includes(menuCategory) ? 'grain' : 'food',
    restaurant: false, customPrice: true, quantityStep: 1,
    featured: featuredRank > 0, featuredRank,
    ...(variants ? { variants } : {}),
    ...(variantGroups ? { variantGroups } : {}),
    priceNote: brandNotes[name] || (variantGroups ? 'Choose buying method and company · stock and price confirmed on WhatsApp' : variants ? 'Select a preferred brand or pack · stock and price confirmed on WhatsApp' : 'Choose any quantity · price and availability confirmed on WhatsApp')
  };
};

export const amarBazarGroceryMenu = [
  // Distinct local rice and pantry staples
  grocery('LPG Gas Cylinder', 'Gas & Cooking', 'cylinder', 'amar-bazar-gas-cylinder-v1.png', 2),
  grocery('Miniket Rice', 'Rice & Grains', 'kg', 'amar-bazar-rice-miniket-sack-v2.png', 1, weightAndCompany(['Fresh', 'ACI Pure', 'Teer', 'PRAN', 'Akij Essential', 'Erfan', 'Rupchanda'])),
  grocery('Najirshail Rice', 'Rice & Grains', 'kg', 'amar-bazar-rice-najirshail-sack-v2.png', 0, weightAndCompany(['ACI Pure', 'Fresh', 'Teer', 'PRAN'])),
  grocery('Chinigura Aromatic Rice', 'Rice & Grains', 'kg', 'amar-bazar-rice-chinigura-sack-v2.png', 0, weightAndCompany(['PRAN', 'Fresh', 'ACI Aroma', 'Teer', 'Chashi'])),
  grocery('Coarse Rice', 'Rice & Grains', 'kg', 'amar-bazar-rice-coarse-sack-v2.png', 0, weightSelection()),
  grocery('Atta', 'Flour & Baking', 'kg', 'sprite:amar-bazar-grocery-sprite-1:4', 0, weightAndCompany(['Fresh', 'ACI Pure', 'Pusti'])),
  grocery('Maida', 'Flour & Baking', 'kg', 'sprite:amar-bazar-grocery-sprite-1:5', 0, weightAndCompany(['Pusti', 'Fresh'])),
  grocery('Suji', 'Flour & Baking', 'kg', 'sprite:amar-bazar-grocery-sprite-1:6', 0, weightAndCompany(['Fresh', 'PRAN', 'ACI Pure'], [{ value: 'kg', label: 'Loose · by kg', quantityUnit: 'kg' }])),
  grocery('Besan', 'Flour & Baking', 'kg', 'sprite:amar-bazar-grocery-sprite-1:7', 0, weightAndCompany(['PRAN', 'Fresh'], [{ value: 'kg', label: 'Loose · by kg', quantityUnit: 'kg' }])),
  grocery('Masoor Dal', 'Pulses & Beans', 'kg', 'sprite:amar-bazar-grocery-sprite-1:8', 0, weightAndCompany(['Fresh', 'PRAN', 'ACI Pure'])),
  grocery('Mung Dal', 'Pulses & Beans', 'kg', 'sprite:amar-bazar-grocery-sprite-1:9', 0, weightAndCompany(['Fresh', 'PRAN'])),
  grocery('Chola / Chickpeas', 'Pulses & Beans', 'kg', 'sprite:amar-bazar-grocery-sprite-1:10', 0, weightAndCompany(['PRAN', 'Fresh'])),
  grocery('Boot Dal', 'Pulses & Beans', 'kg', 'sprite:amar-bazar-grocery-sprite-1:11', 0, weightAndCompany(['Fresh', 'PRAN'])),
  grocery('Soybean Oil', 'Oil, Salt & Sugar', 'litre', 'sprite:amar-bazar-grocery-sprite-1:12', 0, [
    option('Rupchanda', 'litre'), option('Fresh', 'litre'), option('Pusti', 'litre'), option('Teer', 'litre'), option('Bashundhara', 'litre'), option('Star Ship', 'litre')
  ]),
  grocery('Mustard Oil', 'Oil, Salt & Sugar', 'litre', 'sprite:amar-bazar-grocery-sprite-1:13', 0, [
    loose('litre'), packaged('Radhuni', '250 ml bottle', 'bottle'), packaged('Teer', '500 ml bottle', 'bottle'), packaged('Fresh', '500 ml bottle', 'bottle')
  ]),
  grocery('Sugar', 'Oil, Salt & Sugar', 'kg', 'sprite:amar-bazar-grocery-sprite-1:14', 0, weightAndCompany(['Fresh', 'ACI Pure'])),
  grocery('Salt', 'Oil, Salt & Sugar', 'kg', 'sprite:amar-bazar-grocery-sprite-1:15', 0, weightAndCompany(['ACI Pure', 'Fresh', 'Bashundhara'])),

  // Fresh dairy, meat and fish; chicken is sold whole only
  grocery('Eggs', 'Eggs & Dairy', 'piece', 'sprite:amar-bazar-grocery-sprite-2:0', 0, [option('Farm egg · single piece', 'piece'), option('Farm egg · 12-piece tray', 'tray'), option('Deshi egg · single piece', 'piece')]),
  grocery('Fresh Milk', 'Eggs & Dairy', 'litre', 'sprite:amar-bazar-grocery-sprite-2:1', 0, [packaged('Milk Vita', '1 litre pouch', 'pouch'), packaged('Aarong Dairy', '1 litre pack', 'pack'), packaged('Farm Fresh', '1 litre pack', 'pack')]),
  grocery('Butter', 'Eggs & Dairy', 'pack', 'sprite:amar-bazar-grocery-sprite-2:2', 0, [packaged('Aarong Dairy', '200 g pack'), packaged('Milk Vita', '200 g pack'), packaged('Amul', '100 g pack')]),
  grocery('Yogurt / Mishti Doi', 'Eggs & Dairy', 'pack', 'sprite:amar-bazar-grocery-sprite-2:3', 0, [option('Local mishti doi · bowl', 'bowl'), packaged('Aarong Dairy', '500 g tub', 'tub'), packaged('Milk Vita', '500 g tub', 'tub')]),
  grocery('Chicken (Whole)', 'Meat & Poultry', 'kg', 'amar-bazar-chicken-whole-v4.jpg', 3),
  grocery('Beef (Curry Cut)', 'Meat & Poultry', 'kg', 'sprite:amar-bazar-grocery-sprite-2:5'),
  grocery('Mutton / Khasi Meat', 'Meat & Poultry', 'kg', 'sprite:amar-bazar-grocery-sprite-2:6'),
  grocery('Rui Fish', 'Fish', 'kg', 'amar-bazar-rui-fish-v3.jpg', 4),
  grocery('Katla Fish', 'Fish', 'kg', 'sprite:amar-bazar-grocery-sprite-2:8'),
  grocery('Tilapia Fish', 'Fish', 'kg', 'sprite:amar-bazar-grocery-sprite-2:9'),
  grocery('Pangasius Fish', 'Fish', 'kg', 'sprite:amar-bazar-grocery-sprite-2:10'),
  grocery('Prawns / Chingri', 'Fish', 'kg', 'sprite:amar-bazar-grocery-sprite-2:11'),

  // Separate fresh produce and spice packets
  grocery('Potato', 'Fresh Produce', 'kg', 'sprite:amar-bazar-grocery-sprite-2:12'),
  grocery('Onion', 'Fresh Produce', 'kg', 'sprite:amar-bazar-grocery-sprite-2:13'),
  grocery('Garlic', 'Fresh Produce', 'kg', 'sprite:amar-bazar-grocery-sprite-2:14'),
  grocery('Ginger', 'Fresh Produce', 'kg', 'sprite:amar-bazar-grocery-sprite-2:15'),
  grocery('Green Chili', 'Fresh Produce', 'kg', 'sprite:amar-bazar-grocery-sprite-3:0'),
  grocery('Tomato', 'Fresh Produce', 'kg', 'sprite:amar-bazar-grocery-sprite-3:1'),
  grocery('Lemon', 'Fresh Produce', 'piece', 'sprite:amar-bazar-grocery-sprite-3:2'),
  grocery('Seasonal Vegetables', 'Fresh Produce', 'kg', 'amar-bazar-seasonal-vegetables-v2.png', 5, seasonalVegetablePicker),
  grocery('Turmeric Powder', 'Spices', 'pack', 'sprite:amar-bazar-grocery-sprite-3:4', 0, [packaged('Radhuni', '50 g pack'), packaged('PRAN', '50 g pack'), packaged('Fresh', '50 g pack')]),
  grocery('Chili Powder', 'Spices', 'pack', 'sprite:amar-bazar-grocery-sprite-3:5', 0, [packaged('Radhuni', '50 g pack'), packaged('PRAN', '50 g pack'), packaged('Fresh', '50 g pack')]),
  grocery('Coriander Powder', 'Spices', 'pack', 'sprite:amar-bazar-grocery-sprite-3:6', 0, [packaged('Radhuni', '50 g pack'), packaged('PRAN', '50 g pack'), packaged('Fresh', '50 g pack')]),
  grocery('Cumin', 'Spices', 'pack', 'sprite:amar-bazar-grocery-sprite-3:7', 0, [packaged('Radhuni', '50 g pack'), packaged('PRAN', '50 g pack'), packaged('Fresh', '50 g pack')]),
  grocery('Garam Masala', 'Spices', 'pack', 'sprite:amar-bazar-grocery-sprite-3:8', 0, [packaged('Radhuni', '50 g pack'), packaged('PRAN', '50 g pack'), packaged('Fresh', '50 g pack')]),

  // Everyday pantry and home-care goods
  grocery('Tea Leaves', 'Tea, Drinks & Snacks', 'pack', 'sprite:amar-bazar-grocery-sprite-3:9', 0, [packaged('Ispahani', '400 g pack'), packaged('Finlay', '400 g pack'), packaged('Tetley', '200 g pack')]),
  grocery('Bottled Water', 'Tea, Drinks & Snacks', 'bottle', 'amar-bazar-bottled-water-v2.png', 0, [packaged('Aquafina', '500 ml bottle', 'bottle'), packaged('JIBON', '500 ml bottle', 'bottle'), packaged('Fresh', '1.5 litre bottle', 'bottle'), packaged('Kinley', '1.5 litre bottle', 'bottle')]),
  grocery('Biscuits', 'Tea, Drinks & Snacks', 'pack', 'sprite:amar-bazar-grocery-sprite-3:11', 0, [packaged('Olympic', '150 g pack'), packaged('Haque', '150 g pack'), packaged('PRAN', '150 g pack')]),
  grocery('Bread', 'Bakery & Breakfast', 'loaf', 'sprite:amar-bazar-grocery-sprite-3:12', 0, [option('White bread · loaf', 'loaf'), option('Brown bread · loaf', 'loaf')]),
  grocery('Puffed Rice / Muri', 'Bakery & Breakfast', 'pack', 'sprite:amar-bazar-grocery-sprite-3:13'),
  grocery('Bathing Soap', 'Home & Personal Care', 'piece', 'sprite:amar-bazar-grocery-sprite-3:14', 0, [
    { label: 'Lifebuoy', unit: 'piece', brand: true }, { label: 'Lux', unit: 'piece', brand: true }, { label: 'Keya', unit: 'piece', brand: true }
  ]),
  grocery('Laundry Detergent', 'Home & Personal Care', 'pack', 'amar-bazar-laundry-detergent-v2.png', 0, [
    packaged('Wheel', '500 g pack'), packaged('Rin', '500 g pack'), packaged('Surf Excel', '500 g pack'), packaged('Wheel', '1 kg pack'), packaged('Rin', '1 kg pack')
  ]),
  grocery('Dishwashing Powder', 'Home & Personal Care', 'pack', 'amar-bazar-dishwashing-powder-v1', 0, [packaged('Vim', '500 g pack'), packaged('Vim', '1 kg pack')]),
  grocery('Dishwashing Bar', 'Home & Personal Care', 'piece', 'sprite:amar-bazar-grocery-sprite-4:0', 0, [
    { label: 'Vim', unit: 'piece', brand: true }, { label: 'Bashundhara LIT', unit: 'piece', brand: true }
  ]),
  grocery('Toothpaste', 'Home & Personal Care', 'tube', 'sprite:amar-bazar-grocery-sprite-4:1', 0, [
    { label: 'Colgate', unit: 'tube', brand: true }, { label: 'Pepsodent', unit: 'tube', brand: true }, { label: 'Closeup', unit: 'tube', brand: true }, { label: 'Confident', unit: 'tube', brand: true }
  ]),
  grocery('Tissue', 'Home & Personal Care', 'pack', 'sprite:amar-bazar-grocery-sprite-4:2', 0, [
    { label: 'Bashundhara', unit: 'pack', brand: true }, { label: 'Fresh', unit: 'pack', brand: true }, { label: 'Petal', unit: 'pack', brand: true }
  ]),

  // Local soft-drink choices; each bottle size and quantity is selectable
  grocery('Coca-Cola', 'Drinks & Beverages', 'bottle', 'amar-bazar-coca-cola-v2.png', 6, [
    option('250 ml bottle', 'bottle'), option('500 ml bottle', 'bottle'), option('1 litre bottle', 'bottle'), option('2 litre bottle', 'bottle')
  ]),
  grocery('Pepsi', 'Drinks & Beverages', 'bottle', 'amar-bazar-pepsi-v2.png', 0, [
    option('250 ml bottle', 'bottle'), option('500 ml bottle', 'bottle'), option('1 litre bottle', 'bottle'), option('2 litre bottle', 'bottle')
  ]),
  grocery('Mojo', 'Drinks & Beverages', 'bottle', 'amar-bazar-mojo-v2.png', 0, [
    option('250 ml bottle', 'bottle'), option('500 ml bottle', 'bottle'), option('1 litre bottle', 'bottle'), option('2 litre bottle', 'bottle')
  ]),
  grocery('Sprite', 'Drinks & Beverages', 'bottle', 'amar-bazar-sprite-v1.jpg', 0, [
    option('250 ml bottle', 'bottle'), option('500 ml bottle', 'bottle'), option('1 litre bottle', 'bottle'), option('2 litre bottle', 'bottle')
  ]),
  grocery('Mountain Dew', 'Drinks & Beverages', 'bottle', 'amar-bazar-mountain-dew-v1.jpg', 0, [
    option('250 ml bottle', 'bottle'), option('500 ml bottle', 'bottle'), option('1 litre bottle', 'bottle'), option('2 litre bottle', 'bottle')
  ])
];
