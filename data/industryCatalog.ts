import type { PackagingProduct } from './categories';

export interface IndustryCategoryInfo {
  id: string;
  label: string;
  count: number;
}

export interface IndustryStyleItem {
  id: string;
  name: string;
  industry: string;
  industryLabel: string;
  image: string;
}

export const INDUSTRY_CATEGORIES_LIST: IndustryCategoryInfo[] = [
  {
    "id": "apparel",
    "label": "Apparel",
    "count": 12
  },
  {
    "id": "bakery-cake",
    "label": "Bakery & Cake",
    "count": 12
  },
  {
    "id": "beverage",
    "label": "Beverage",
    "count": 4
  },
  {
    "id": "candle",
    "label": "Candle",
    "count": 12
  },
  {
    "id": "candy-sweets",
    "label": "Candy & Sweets",
    "count": 12
  },
  {
    "id": "cannabis",
    "label": "Cannabis",
    "count": 12
  },
  {
    "id": "chocolate",
    "label": "Chocolate",
    "count": 12
  },
  {
    "id": "coffee",
    "label": "Coffee",
    "count": 12
  },
  {
    "id": "cosmetics",
    "label": "Cosmetics",
    "count": 12
  },
  {
    "id": "ecommerce",
    "label": "E-Commerce",
    "count": 12
  },
  {
    "id": "electronics",
    "label": "Electronics",
    "count": 12
  },
  {
    "id": "food",
    "label": "Food",
    "count": 12
  },
  {
    "id": "gift",
    "label": "Gift",
    "count": 12
  },
  {
    "id": "jewelry",
    "label": "Jewelry",
    "count": 12
  },
  {
    "id": "pets",
    "label": "Pets",
    "count": 10
  },
  {
    "id": "pharmaceutical",
    "label": "Pharmaceutical",
    "count": 12
  },
  {
    "id": "presentation",
    "label": "Presentation",
    "count": 9
  },
  {
    "id": "restaurant",
    "label": "Restaurant",
    "count": 12
  },
  {
    "id": "retail",
    "label": "Retail",
    "count": 12
  },
  {
    "id": "soap",
    "label": "Soap",
    "count": 12
  },
  {
    "id": "toy",
    "label": "Toy",
    "count": 12
  },
  {
    "id": "tea",
    "label": "Tea",
    "count": 9
  },
  {
    "id": "window",
    "label": "Window",
    "count": 11
  }
];

export const INDUSTRY_STYLE_ITEMS: IndustryStyleItem[] = [
  {
    "id": "ind-apparel-1",
    "name": "Collapsible Blue Sunglasses Box",
    "industry": "apparel",
    "industryLabel": "Apparel",
    "image": "/products/industries/apparel-1.jpg"
  },
  {
    "id": "ind-bakery-cake-1",
    "name": "Bakery Boxes with Window",
    "industry": "bakery-cake",
    "industryLabel": "Bakery & Cake",
    "image": "/products/industries/bakery-cake-1.jpg"
  },
  {
    "id": "ind-beverage-1",
    "name": "Round Shaped Tea Box with Handle",
    "industry": "beverage",
    "industryLabel": "Beverage",
    "image": "/products/industries/beverage-1.jpg"
  },
  {
    "id": "ind-candle-1",
    "name": "Essential Oil Box Packaging",
    "industry": "candle",
    "industryLabel": "Candle",
    "image": "/products/industries/candle-1.jpg"
  },
  {
    "id": "ind-candy-sweets-1",
    "name": "Custom Candy Bar Packaging Hanger Boxes",
    "industry": "candy-sweets",
    "industryLabel": "Candy & Sweets",
    "image": "/products/industries/candy-sweets-1.jpg"
  },
  {
    "id": "ind-cannabis-1",
    "name": "Custom Smell Proof Weed Bags",
    "industry": "cannabis",
    "industryLabel": "Cannabis",
    "image": "/products/industries/cannabis-1.jpg"
  },
  {
    "id": "ind-chocolate-1",
    "name": "Printed Stand Up Pouches",
    "industry": "chocolate",
    "industryLabel": "Chocolate",
    "image": "/products/industries/chocolate-1.jpg"
  },
  {
    "id": "ind-coffee-1",
    "name": "Coffee Bean Pouches",
    "industry": "coffee",
    "industryLabel": "Coffee",
    "image": "/products/industries/coffee-1.jpg"
  },
  {
    "id": "ind-cosmetics-1",
    "name": "Black Cosmetic Skincare Box",
    "industry": "cosmetics",
    "industryLabel": "Cosmetics",
    "image": "/products/industries/cosmetics-1.jpg"
  },
  {
    "id": "ind-ecommerce-1",
    "name": "Ignition Leads Set Packaging Boxes",
    "industry": "ecommerce",
    "industryLabel": "E-Commerce",
    "image": "/products/industries/ecommerce-1.jpg"
  },
  {
    "id": "ind-electronics-1",
    "name": "Electronic Hinged Gift Box",
    "industry": "electronics",
    "industryLabel": "Electronics",
    "image": "/products/industries/electronics-1.jpg"
  },
  {
    "id": "ind-food-1",
    "name": "Custom Printed Paper Food Buckets",
    "industry": "food",
    "industryLabel": "Food",
    "image": "/products/industries/food-1.jpg"
  },
  {
    "id": "ind-gift-1",
    "name": "Foil Paper Boxes with Protective Insert",
    "industry": "gift",
    "industryLabel": "Gift",
    "image": "/products/industries/gift-1.jpg"
  },
  {
    "id": "ind-jewelry-1",
    "name": "Custom Jewelry Boxes",
    "industry": "jewelry",
    "industryLabel": "Jewelry",
    "image": "/products/industries/jewelry-1.jpg"
  },
  {
    "id": "ind-pets-1",
    "name": "Die Cut Pet Food Box",
    "industry": "pets",
    "industryLabel": "Pets",
    "image": "/products/industries/pets-1.jpg"
  },
  {
    "id": "ind-pharmaceutical-1",
    "name": "Custom Nutrition Packaging Boxes",
    "industry": "pharmaceutical",
    "industryLabel": "Pharmaceutical",
    "image": "/products/industries/pharmaceutical-1.jpg"
  },
  {
    "id": "ind-presentation-1",
    "name": "Financial Kit Box",
    "industry": "presentation",
    "industryLabel": "Presentation",
    "image": "/products/industries/presentation-1.jpg"
  },
  {
    "id": "ind-restaurant-1",
    "name": "Custom Printed Pizza Box",
    "industry": "restaurant",
    "industryLabel": "Restaurant",
    "image": "/products/industries/restaurant-1.jpg"
  },
  {
    "id": "ind-retail-1",
    "name": "Luxury Gold Chocolate Lid-Off Box with Ribbon",
    "industry": "retail",
    "industryLabel": "Retail",
    "image": "/products/industries/chocolate-4.jpg"
  },
  {
    "id": "ind-soap-1",
    "name": "Custom Soap Box",
    "industry": "soap",
    "industryLabel": "Soap",
    "image": "/products/industries/soap-1.jpg"
  },
  {
    "id": "ind-toy-1",
    "name": "Drawer Paper Boxes",
    "industry": "toy",
    "industryLabel": "Toy",
    "image": "/products/industries/toy-1.jpg"
  },
  {
    "id": "ind-tea-1",
    "name": "Personalized Tea Boxes",
    "industry": "tea",
    "industryLabel": "Tea",
    "image": "/products/industries/tea-1.jpg"
  },
  {
    "id": "ind-window-1",
    "name": "Candy Pillow Box",
    "industry": "window",
    "industryLabel": "Window",
    "image": "/products/industries/apparel-9.jpg"
  },
  {
    "id": "ind-apparel-2",
    "name": "T-shirt Packaging",
    "industry": "apparel",
    "industryLabel": "Apparel",
    "image": "/products/industries/apparel-2.jpg"
  },
  {
    "id": "ind-bakery-cake-2",
    "name": "Bakery Pouch",
    "industry": "bakery-cake",
    "industryLabel": "Bakery & Cake",
    "image": "/products/industries/bakery-cake-2.jpg"
  },
  {
    "id": "ind-beverage-2",
    "name": "Double Tea Box with Magnetic Closure",
    "industry": "beverage",
    "industryLabel": "Beverage",
    "image": "/products/industries/beverage-2.jpg"
  },
  {
    "id": "ind-candle-2",
    "name": "Custom Luxury Candle Boxes",
    "industry": "candle",
    "industryLabel": "Candle",
    "image": "/products/industries/candle-2.jpg"
  },
  {
    "id": "ind-candy-sweets-2",
    "name": "Custom Candy Gift Box",
    "industry": "candy-sweets",
    "industryLabel": "Candy & Sweets",
    "image": "/products/industries/candy-sweets-2.jpg"
  },
  {
    "id": "ind-cannabis-2",
    "name": "Vapes Product Hanger Boxes",
    "industry": "cannabis",
    "industryLabel": "Cannabis",
    "image": "/products/industries/cannabis-2.jpg"
  },
  {
    "id": "ind-chocolate-2",
    "name": "Custom Candy Gift Box",
    "industry": "chocolate",
    "industryLabel": "Chocolate",
    "image": "/products/industries/candy-sweets-2.jpg"
  },
  {
    "id": "ind-coffee-2",
    "name": "Coffee gusset bags with Valve",
    "industry": "coffee",
    "industryLabel": "Coffee",
    "image": "/products/industries/coffee-2.jpg"
  },
  {
    "id": "ind-cosmetics-2",
    "name": "Vitamin Program Packaging Box",
    "industry": "cosmetics",
    "industryLabel": "Cosmetics",
    "image": "/products/industries/cosmetics-2.jpg"
  },
  {
    "id": "ind-ecommerce-2",
    "name": "Printed Mailer",
    "industry": "ecommerce",
    "industryLabel": "E-Commerce",
    "image": "/products/industries/ecommerce-2.jpg"
  },
  {
    "id": "ind-electronics-2",
    "name": "Drawer Style Box with Insert",
    "industry": "electronics",
    "industryLabel": "Electronics",
    "image": "/products/industries/electronics-2.jpg"
  },
  {
    "id": "ind-food-2",
    "name": "Custom Pastry Boxes",
    "industry": "food",
    "industryLabel": "Food",
    "image": "/products/industries/food-2.jpg"
  },
  {
    "id": "ind-gift-2",
    "name": "Watch Box with Double Magnetic Closure",
    "industry": "gift",
    "industryLabel": "Gift",
    "image": "/products/industries/gift-2.jpg"
  },
  {
    "id": "ind-jewelry-2",
    "name": "custom luxury jewelry gift box",
    "industry": "jewelry",
    "industryLabel": "Jewelry",
    "image": "/products/industries/jewelry-2.jpg"
  },
  {
    "id": "ind-pets-2",
    "name": "Cat Treats Pouch",
    "industry": "pets",
    "industryLabel": "Pets",
    "image": "/products/industries/pets-2.jpg"
  },
  {
    "id": "ind-pharmaceutical-2",
    "name": "Food Supplement Packaging Boxes",
    "industry": "pharmaceutical",
    "industryLabel": "Pharmaceutical",
    "image": "/products/industries/pharmaceutical-2.jpg"
  },
  {
    "id": "ind-presentation-2",
    "name": "Black Presentation Box with Foam Insert",
    "industry": "presentation",
    "industryLabel": "Presentation",
    "image": "/products/industries/presentation-2.jpg"
  },
  {
    "id": "ind-restaurant-2",
    "name": "Kraft Salad Bowl & Sandwich Box",
    "industry": "restaurant",
    "industryLabel": "Restaurant",
    "image": "/products/industries/restaurant-2.jpg"
  },
  {
    "id": "ind-retail-2",
    "name": "Drawer Style Watch Box with Insert",
    "industry": "retail",
    "industryLabel": "Retail",
    "image": "/products/industries/apparel-5.jpg"
  },
  {
    "id": "ind-soap-2",
    "name": "Handmade Bar Box with Diecut",
    "industry": "soap",
    "industryLabel": "Soap",
    "image": "/products/industries/soap-2.jpg"
  },
  {
    "id": "ind-toy-2",
    "name": "Multicolored Toy Display",
    "industry": "toy",
    "industryLabel": "Toy",
    "image": "/products/industries/toy-2.jpg"
  },
  {
    "id": "ind-tea-2",
    "name": "Round Shaped Tea Box with Handle",
    "industry": "tea",
    "industryLabel": "Tea",
    "image": "/products/industries/beverage-1.jpg"
  },
  {
    "id": "ind-window-2",
    "name": "Sock Packaging Box",
    "industry": "window",
    "industryLabel": "Window",
    "image": "/products/industries/apparel-12.jpg"
  },
  {
    "id": "ind-apparel-3",
    "name": "Luxury Watch Gift Box",
    "industry": "apparel",
    "industryLabel": "Apparel",
    "image": "/products/industries/apparel-3.jpg"
  },
  {
    "id": "ind-bakery-cake-3",
    "name": "Cake Box with Handle",
    "industry": "bakery-cake",
    "industryLabel": "Bakery & Cake",
    "image": "/products/industries/bakery-cake-3.jpg"
  },
  {
    "id": "ind-beverage-3",
    "name": "Printed Coffee Packaging Box",
    "industry": "beverage",
    "industryLabel": "Beverage",
    "image": "/products/industries/beverage-3.jpg"
  },
  {
    "id": "ind-candle-3",
    "name": "Candle Box with Insert",
    "industry": "candle",
    "industryLabel": "Candle",
    "image": "/products/industries/candle-3.jpg"
  },
  {
    "id": "ind-candy-sweets-3",
    "name": "Chocolate Subscription Packaging Box",
    "industry": "candy-sweets",
    "industryLabel": "Candy & Sweets",
    "image": "/products/industries/candy-sweets-3.jpg"
  },
  {
    "id": "ind-cannabis-3",
    "name": "Custom Printed Product Display Boxes",
    "industry": "cannabis",
    "industryLabel": "Cannabis",
    "image": "/products/industries/cannabis-3.jpg"
  },
  {
    "id": "ind-chocolate-3",
    "name": "Chocolate Boxes with Blister Tray",
    "industry": "chocolate",
    "industryLabel": "Chocolate",
    "image": "/products/industries/chocolate-3.jpg"
  },
  {
    "id": "ind-coffee-3",
    "name": "Coffee Tin Boxes",
    "industry": "coffee",
    "industryLabel": "Coffee",
    "image": "/products/industries/coffee-3.jpg"
  },
  {
    "id": "ind-cosmetics-3",
    "name": "Luxury Lotion Rigid Box",
    "industry": "cosmetics",
    "industryLabel": "Cosmetics",
    "image": "/products/industries/cosmetics-3.jpg"
  },
  {
    "id": "ind-ecommerce-3",
    "name": "Corrugated Kraft Product Sample Box",
    "industry": "ecommerce",
    "industryLabel": "E-Commerce",
    "image": "/products/industries/cannabis-12.jpg"
  },
  {
    "id": "ind-electronics-3",
    "name": "Tablet Box with Insert",
    "industry": "electronics",
    "industryLabel": "Electronics",
    "image": "/products/industries/electronics-3.jpg"
  },
  {
    "id": "ind-food-3",
    "name": "Custom Overlap Lock Carrier Take Out Boxes",
    "industry": "food",
    "industryLabel": "Food",
    "image": "/products/industries/food-3.jpg"
  },
  {
    "id": "ind-gift-3",
    "name": "Long Telescopic Flower Box",
    "industry": "gift",
    "industryLabel": "Gift",
    "image": "/products/industries/gift-3.jpg"
  },
  {
    "id": "ind-jewelry-3",
    "name": "Custom Earring Boxes",
    "industry": "jewelry",
    "industryLabel": "Jewelry",
    "image": "/products/industries/jewelry-3.jpg"
  },
  {
    "id": "ind-pets-3",
    "name": "Cat Toy Hanger",
    "industry": "pets",
    "industryLabel": "Pets",
    "image": "/products/industries/pets-3.jpg"
  },
  {
    "id": "ind-pharmaceutical-3",
    "name": "Multi-colored Dental Box",
    "industry": "pharmaceutical",
    "industryLabel": "Pharmaceutical",
    "image": "/products/industries/pharmaceutical-3.jpg"
  },
  {
    "id": "ind-presentation-3",
    "name": "Book Style Box with Gold Logo",
    "industry": "presentation",
    "industryLabel": "Presentation",
    "image": "/products/industries/presentation-3.jpg"
  },
  {
    "id": "ind-restaurant-3",
    "name": "Fast Food Fries Scoop & Burger Box",
    "industry": "restaurant",
    "industryLabel": "Restaurant",
    "image": "/products/industries/restaurant-3.jpg"
  },
  {
    "id": "ind-retail-3",
    "name": "Drawer Style Perfume Box with Handle and Insert",
    "industry": "retail",
    "industryLabel": "Retail",
    "image": "/products/industries/retail-3.jpg"
  },
  {
    "id": "ind-soap-3",
    "name": "Bath Bomb Box",
    "industry": "soap",
    "industryLabel": "Soap",
    "image": "/products/industries/soap-3.jpg"
  },
  {
    "id": "ind-toy-3",
    "name": "Teal Sewing Kit Sleeve",
    "industry": "toy",
    "industryLabel": "Toy",
    "image": "/products/industries/toy-3.jpg"
  },
  {
    "id": "ind-tea-3",
    "name": "Kraft Tea Boxes with Petal Top",
    "industry": "tea",
    "industryLabel": "Tea",
    "image": "/products/industries/tea-3.jpg"
  },
  {
    "id": "ind-window-3",
    "name": "Window Box with Magnetic Closure",
    "industry": "window",
    "industryLabel": "Window",
    "image": "/products/industries/window-3.jpg"
  },
  {
    "id": "ind-apparel-4",
    "name": "Custom Luxury Sock Boxes",
    "industry": "apparel",
    "industryLabel": "Apparel",
    "image": "/products/industries/apparel-4.jpg"
  },
  {
    "id": "ind-bakery-cake-4",
    "name": "Cookie Packaging Boxes",
    "industry": "bakery-cake",
    "industryLabel": "Bakery & Cake",
    "image": "/products/industries/bakery-cake-4.jpg"
  },
  {
    "id": "ind-candle-4",
    "name": "Tea Light Candle Packaging Boxes",
    "industry": "candle",
    "industryLabel": "Candle",
    "image": "/products/industries/candle-4.jpg"
  },
  {
    "id": "ind-candy-sweets-4",
    "name": "Gummy Candy Packaging Zipper Pouch",
    "industry": "candy-sweets",
    "industryLabel": "Candy & Sweets",
    "image": "/products/industries/candy-sweets-4.jpg"
  },
  {
    "id": "ind-cannabis-4",
    "name": "Vape Liquid Packaging Box",
    "industry": "cannabis",
    "industryLabel": "Cannabis",
    "image": "/products/industries/cannabis-4.jpg"
  },
  {
    "id": "ind-chocolate-4",
    "name": "Luxury Gold Chocolate Lid-Off Box with Ribbon",
    "industry": "chocolate",
    "industryLabel": "Chocolate",
    "image": "/products/industries/chocolate-4.jpg"
  },
  {
    "id": "ind-coffee-4",
    "name": "Side Gusseted Coffee Bag with Valve",
    "industry": "coffee",
    "industryLabel": "Coffee",
    "image": "/products/industries/coffee-4.jpg"
  },
  {
    "id": "ind-cosmetics-4",
    "name": "Lipstick Packaging Boxes",
    "industry": "cosmetics",
    "industryLabel": "Cosmetics",
    "image": "/products/industries/cosmetics-4.jpg"
  },
  {
    "id": "ind-ecommerce-4",
    "name": "Custom Printed Kraft Tape",
    "industry": "ecommerce",
    "industryLabel": "E-Commerce",
    "image": "/products/industries/ecommerce-4.jpg"
  },
  {
    "id": "ind-electronics-4",
    "name": "Electronics Product Box",
    "industry": "electronics",
    "industryLabel": "Electronics",
    "image": "/products/industries/electronics-4.jpg"
  },
  {
    "id": "ind-food-4",
    "name": "Frozen Food Pouch",
    "industry": "food",
    "industryLabel": "Food",
    "image": "/products/industries/food-4.jpg"
  },
  {
    "id": "ind-gift-4",
    "name": "Custom Jewelry Packaging Boxes",
    "industry": "gift",
    "industryLabel": "Gift",
    "image": "/products/industries/gift-4.jpg"
  },
  {
    "id": "ind-jewelry-4",
    "name": "Sleek White Box with Black Logo",
    "industry": "jewelry",
    "industryLabel": "Jewelry",
    "image": "/products/industries/jewelry-4.jpg"
  },
  {
    "id": "ind-pets-4",
    "name": "Canned Cat Food Packaging",
    "industry": "pets",
    "industryLabel": "Pets",
    "image": "/products/industries/pets-4.jpg"
  },
  {
    "id": "ind-pharmaceutical-4",
    "name": "Multi-Patterned Lab Box",
    "industry": "pharmaceutical",
    "industryLabel": "Pharmaceutical",
    "image": "/products/industries/pharmaceutical-4.jpg"
  },
  {
    "id": "ind-presentation-4",
    "name": "Corporate Box with Sleeve",
    "industry": "presentation",
    "industryLabel": "Presentation",
    "image": "/products/industries/presentation-4.jpg"
  },
  {
    "id": "ind-restaurant-4",
    "name": "Corrugated Food Delivery Carry Tray",
    "industry": "restaurant",
    "industryLabel": "Restaurant",
    "image": "/products/industries/restaurant-4.webp"
  },
  {
    "id": "ind-retail-4",
    "name": "Custom Printed Display Box for Retail",
    "industry": "retail",
    "industryLabel": "Retail",
    "image": "/products/industries/retail-4.jpg"
  },
  {
    "id": "ind-soap-4",
    "name": "Tuck End Soap Box",
    "industry": "soap",
    "industryLabel": "Soap",
    "image": "/products/industries/soap-4.jpg"
  },
  {
    "id": "ind-toy-4",
    "name": "Tuck End Blue Card Box",
    "industry": "toy",
    "industryLabel": "Toy",
    "image": "/products/industries/toy-4.jpg"
  },
  {
    "id": "ind-tea-4",
    "name": "Tea Tray and Lid Gift Box",
    "industry": "tea",
    "industryLabel": "Tea",
    "image": "/products/industries/tea-4.jpg"
  },
  {
    "id": "ind-window-4",
    "name": "Corrugated Burger Boxes with Window",
    "industry": "window",
    "industryLabel": "Window",
    "image": "/products/industries/window-4.jpg"
  },
  {
    "id": "ind-apparel-5",
    "name": "Drawer Style Watch Box with Insert",
    "industry": "apparel",
    "industryLabel": "Apparel",
    "image": "/products/industries/apparel-5.jpg"
  },
  {
    "id": "ind-bakery-cake-5",
    "name": "Bakery Boxes",
    "industry": "bakery-cake",
    "industryLabel": "Bakery & Cake",
    "image": "/products/industries/bakery-cake-5.jpg"
  },
  {
    "id": "ind-candle-5",
    "name": "Custom Printed Candle Boxes",
    "industry": "candle",
    "industryLabel": "Candle",
    "image": "/products/industries/candle-5.jpg"
  },
  {
    "id": "ind-candy-sweets-5",
    "name": "Candy Pillow Box",
    "industry": "candy-sweets",
    "industryLabel": "Candy & Sweets",
    "image": "/products/industries/apparel-9.jpg"
  },
  {
    "id": "ind-cannabis-5",
    "name": "Display Box with Logo",
    "industry": "cannabis",
    "industryLabel": "Cannabis",
    "image": "/products/industries/cannabis-5.jpg"
  },
  {
    "id": "ind-chocolate-5",
    "name": "Custom Treat Boxes",
    "industry": "chocolate",
    "industryLabel": "Chocolate",
    "image": "/products/industries/chocolate-5.jpg"
  },
  {
    "id": "ind-coffee-5",
    "name": "Custom Coffee Bag Labels",
    "industry": "coffee",
    "industryLabel": "Coffee",
    "image": "/products/industries/coffee-5.jpg"
  },
  {
    "id": "ind-cosmetics-5",
    "name": "Metallic Foil Boxes",
    "industry": "cosmetics",
    "industryLabel": "Cosmetics",
    "image": "/products/industries/cosmetics-5.jpg"
  },
  {
    "id": "ind-ecommerce-5",
    "name": "Tuck End Hospitality Box",
    "industry": "ecommerce",
    "industryLabel": "E-Commerce",
    "image": "/products/industries/ecommerce-5.jpg"
  },
  {
    "id": "ind-electronics-5",
    "name": "TV Box Packaging Boxes",
    "industry": "electronics",
    "industryLabel": "Electronics",
    "image": "/products/industries/electronics-5.jpg"
  },
  {
    "id": "ind-food-5",
    "name": "Custom Sleeve with Gold Foil Logo",
    "industry": "food",
    "industryLabel": "Food",
    "image": "/products/industries/food-5.jpg"
  },
  {
    "id": "ind-gift-5",
    "name": "Custom Cardboard Box Packaging Sleeves",
    "industry": "gift",
    "industryLabel": "Gift",
    "image": "/products/industries/gift-5.jpg"
  },
  {
    "id": "ind-jewelry-5",
    "name": "Customized Jewelry Packaging",
    "industry": "jewelry",
    "industryLabel": "Jewelry",
    "image": "/products/industries/jewelry-5.jpg"
  },
  {
    "id": "ind-pets-5",
    "name": "Luxury Pet Subscription Box",
    "industry": "pets",
    "industryLabel": "Pets",
    "image": "/products/industries/pets-5.jpg"
  },
  {
    "id": "ind-pharmaceutical-5",
    "name": "Custom Medical Box with Insert",
    "industry": "pharmaceutical",
    "industryLabel": "Pharmaceutical",
    "image": "/products/industries/pharmaceutical-5.jpg"
  },
  {
    "id": "ind-restaurant-5",
    "name": "Branded Cupcake & Muffin Box",
    "industry": "restaurant",
    "industryLabel": "Restaurant",
    "image": "/products/industries/restaurant-5.jpg"
  },
  {
    "id": "ind-retail-5",
    "name": "Luxury Box with Ribbon",
    "industry": "retail",
    "industryLabel": "Retail",
    "image": "/products/industries/retail-5.jpg"
  },
  {
    "id": "ind-soap-5",
    "name": "Luxury Soap Packaging Boxes",
    "industry": "soap",
    "industryLabel": "Soap",
    "image": "/products/industries/soap-5.jpg"
  },
  {
    "id": "ind-toy-5",
    "name": "Fantasy Clamshell Puzzle Box with Two Sided Print",
    "industry": "toy",
    "industryLabel": "Toy",
    "image": "/products/industries/retail-10.jpg"
  },
  {
    "id": "ind-tea-5",
    "name": "Standard Green Tea Box",
    "industry": "tea",
    "industryLabel": "Tea",
    "image": "/products/industries/tea-5.jpg"
  },
  {
    "id": "ind-window-5",
    "name": "Corrugated Boxes with Plastic Handle",
    "industry": "window",
    "industryLabel": "Window",
    "image": "/products/industries/window-5.jpg"
  },
  {
    "id": "ind-apparel-6",
    "name": "Custom Shirt Boxes",
    "industry": "apparel",
    "industryLabel": "Apparel",
    "image": "/products/industries/apparel-6.jpg"
  },
  {
    "id": "ind-bakery-cake-6",
    "name": "Pie Packaging Box",
    "industry": "bakery-cake",
    "industryLabel": "Bakery & Cake",
    "image": "/products/industries/bakery-cake-6.jpg"
  },
  {
    "id": "ind-candle-6",
    "name": "Aroma Box",
    "industry": "candle",
    "industryLabel": "Candle",
    "image": "/products/industries/candle-6.jpg"
  },
  {
    "id": "ind-candy-sweets-6",
    "name": "Chocolate Slab Packaging Box",
    "industry": "candy-sweets",
    "industryLabel": "Candy & Sweets",
    "image": "/products/industries/candy-sweets-6.jpg"
  },
  {
    "id": "ind-cannabis-6",
    "name": "Liquid Vape Pen Packaging Box",
    "industry": "cannabis",
    "industryLabel": "Cannabis",
    "image": "/products/industries/cannabis-6.jpg"
  },
  {
    "id": "ind-chocolate-6",
    "name": "Chocolate Tray and Lid Gift Box",
    "industry": "chocolate",
    "industryLabel": "Chocolate",
    "image": "/products/industries/chocolate-6.jpg"
  },
  {
    "id": "ind-coffee-6",
    "name": "Coffee Subscription Packaging Box",
    "industry": "coffee",
    "industryLabel": "Coffee",
    "image": "/products/industries/coffee-6.jpg"
  },
  {
    "id": "ind-cosmetics-6",
    "name": "Sun Protection Cream Packaging Boxes",
    "industry": "cosmetics",
    "industryLabel": "Cosmetics",
    "image": "/products/industries/cosmetics-6.jpg"
  },
  {
    "id": "ind-ecommerce-6",
    "name": "Custom Paperboard Envelopes",
    "industry": "ecommerce",
    "industryLabel": "E-Commerce",
    "image": "/products/industries/ecommerce-6.jpg"
  },
  {
    "id": "ind-electronics-6",
    "name": "Hair Straightening Perm Packaging Boxes",
    "industry": "electronics",
    "industryLabel": "Electronics",
    "image": "/products/industries/electronics-6.jpg"
  },
  {
    "id": "ind-food-6",
    "name": "Custom Bread Bag with Window",
    "industry": "food",
    "industryLabel": "Food",
    "image": "/products/industries/bakery-cake-8.jpg"
  },
  {
    "id": "ind-gift-6",
    "name": "Luxury Tie Gift Box",
    "industry": "gift",
    "industryLabel": "Gift",
    "image": "/products/industries/gift-6.jpg"
  },
  {
    "id": "ind-jewelry-6",
    "name": "Incense Tray and Lid Gift Box",
    "industry": "jewelry",
    "industryLabel": "Jewelry",
    "image": "/products/industries/jewelry-6.jpg"
  },
  {
    "id": "ind-pets-6",
    "name": "Pet Probiotic Packaging Box",
    "industry": "pets",
    "industryLabel": "Pets",
    "image": "/products/industries/pets-6.jpg"
  },
  {
    "id": "ind-pharmaceutical-6",
    "name": "Pharmaceutical Weight Management Box",
    "industry": "pharmaceutical",
    "industryLabel": "Pharmaceutical",
    "image": "/products/industries/pharmaceutical-6.jpg"
  },
  {
    "id": "ind-presentation-6",
    "name": "Cuboid Presentation Box",
    "industry": "presentation",
    "industryLabel": "Presentation",
    "image": "/products/industries/presentation-6.jpg"
  },
  {
    "id": "ind-restaurant-6",
    "name": "Custom Paper Cold Beverage Cups",
    "industry": "restaurant",
    "industryLabel": "Restaurant",
    "image": "/products/industries/restaurant-6.jpg"
  },
  {
    "id": "ind-retail-6",
    "name": "Skincare Magnetic Closure with Blister Insert",
    "industry": "retail",
    "industryLabel": "Retail",
    "image": "/products/industries/retail-6.jpg"
  },
  {
    "id": "ind-soap-6",
    "name": "Soap Bar Packaging",
    "industry": "soap",
    "industryLabel": "Soap",
    "image": "/products/industries/soap-6.jpg"
  },
  {
    "id": "ind-toy-6",
    "name": "Baby Game Box with Multiple Rigid Blocks",
    "industry": "toy",
    "industryLabel": "Toy",
    "image": "/products/industries/toy-6.jpg"
  },
  {
    "id": "ind-tea-6",
    "name": "Tea Bag Dispenser",
    "industry": "tea",
    "industryLabel": "Tea",
    "image": "/products/industries/tea-6.jpg"
  },
  {
    "id": "ind-window-6",
    "name": "Yellow Candle Carrier with Window",
    "industry": "window",
    "industryLabel": "Window",
    "image": "/products/industries/window-6.jpg"
  },
  {
    "id": "ind-apparel-7",
    "name": "Custom Merch Boxes",
    "industry": "apparel",
    "industryLabel": "Apparel",
    "image": "/products/industries/apparel-7.jpg"
  },
  {
    "id": "ind-bakery-cake-7",
    "name": "Custom Donut Boxes",
    "industry": "bakery-cake",
    "industryLabel": "Bakery & Cake",
    "image": "/products/industries/bakery-cake-7.jpg"
  },
  {
    "id": "ind-beverage-7",
    "name": "Kraft Coffee Packaging",
    "industry": "beverage",
    "industryLabel": "Beverage",
    "image": "/products/industries/beverage-7.jpg"
  },
  {
    "id": "ind-candle-7",
    "name": "Creative Candle Packaging",
    "industry": "candle",
    "industryLabel": "Candle",
    "image": "/products/industries/candle-7.jpg"
  },
  {
    "id": "ind-candy-sweets-7",
    "name": "Sweets Holiday Box",
    "industry": "candy-sweets",
    "industryLabel": "Candy & Sweets",
    "image": "/products/industries/candy-sweets-7.jpg"
  },
  {
    "id": "ind-cannabis-7",
    "name": "Cannabis Tin Containers",
    "industry": "cannabis",
    "industryLabel": "Cannabis",
    "image": "/products/industries/cannabis-7.jpg"
  },
  {
    "id": "ind-chocolate-7",
    "name": "Chocolate Telescopic Box",
    "industry": "chocolate",
    "industryLabel": "Chocolate",
    "image": "/products/industries/candy-sweets-9.jpg"
  },
  {
    "id": "ind-coffee-7",
    "name": "Coffee Packaging Box",
    "industry": "coffee",
    "industryLabel": "Coffee",
    "image": "/products/industries/coffee-7.jpg"
  },
  {
    "id": "ind-cosmetics-7",
    "name": "Matchbox Skincare Packaging Box",
    "industry": "cosmetics",
    "industryLabel": "Cosmetics",
    "image": "/products/industries/cosmetics-7.jpg"
  },
  {
    "id": "ind-ecommerce-7",
    "name": "Custom Business Card Boxes",
    "industry": "ecommerce",
    "industryLabel": "E-Commerce",
    "image": "/products/industries/ecommerce-7.jpg"
  },
  {
    "id": "ind-electronics-7",
    "name": "Ear Bud Packaging Box",
    "industry": "electronics",
    "industryLabel": "Electronics",
    "image": "/products/industries/electronics-7.jpg"
  },
  {
    "id": "ind-food-7",
    "name": "Custom Printed Single Wall Coffee Cups",
    "industry": "food",
    "industryLabel": "Food",
    "image": "/products/industries/food-7.jpg"
  },
  {
    "id": "ind-gift-7",
    "name": "Gold Foil Tray and Lid Gift Box",
    "industry": "gift",
    "industryLabel": "Gift",
    "image": "/products/industries/gift-7.jpg"
  },
  {
    "id": "ind-jewelry-7",
    "name": "Custom Luxury Gift Boxes",
    "industry": "jewelry",
    "industryLabel": "Jewelry",
    "image": "/products/industries/jewelry-7.jpg"
  },
  {
    "id": "ind-pets-7",
    "name": "Dog Toy Hanger",
    "industry": "pets",
    "industryLabel": "Pets",
    "image": "/products/industries/pets-7.jpg"
  },
  {
    "id": "ind-pharmaceutical-7",
    "name": "Blister Packaging Boxes",
    "industry": "pharmaceutical",
    "industryLabel": "Pharmaceutical",
    "image": "/products/industries/pharmaceutical-7.jpg"
  },
  {
    "id": "ind-presentation-7",
    "name": "Collapsible luxury Craft Gift Boxes",
    "industry": "presentation",
    "industryLabel": "Presentation",
    "image": "/products/industries/presentation-7.jpg"
  },
  {
    "id": "ind-restaurant-7",
    "name": "Insulated Hot Coffee Cup & Sleeve",
    "industry": "restaurant",
    "industryLabel": "Restaurant",
    "image": "/products/industries/restaurant-7.jpg"
  },
  {
    "id": "ind-retail-7",
    "name": "Window Retail Box",
    "industry": "retail",
    "industryLabel": "Retail",
    "image": "/products/industries/electronics-9.jpg"
  },
  {
    "id": "ind-soap-7",
    "name": "Soap Sleeve Packaging",
    "industry": "soap",
    "industryLabel": "Soap",
    "image": "/products/industries/soap-7.jpg"
  },
  {
    "id": "ind-toy-7",
    "name": "Kids Product Packaging Boxes",
    "industry": "toy",
    "industryLabel": "Toy",
    "image": "/products/industries/toy-7.jpg"
  },
  {
    "id": "ind-tea-7",
    "name": "Tea Leaves Packaging Box",
    "industry": "tea",
    "industryLabel": "Tea",
    "image": "/products/industries/tea-7.jpg"
  },
  {
    "id": "ind-window-7",
    "name": "Cyan Remedy Box with Partial Lid and Window",
    "industry": "window",
    "industryLabel": "Window",
    "image": "/products/industries/gift-10.jpg"
  },
  {
    "id": "ind-apparel-8",
    "name": "Apparel Tray with Sleeve",
    "industry": "apparel",
    "industryLabel": "Apparel",
    "image": "/products/industries/apparel-8.jpg"
  },
  {
    "id": "ind-bakery-cake-8",
    "name": "Custom Bread Bag with Window",
    "industry": "bakery-cake",
    "industryLabel": "Bakery & Cake",
    "image": "/products/industries/bakery-cake-8.jpg"
  },
  {
    "id": "ind-candle-8",
    "name": "Maroon Spot Print Candle Box",
    "industry": "candle",
    "industryLabel": "Candle",
    "image": "/products/industries/candle-8.jpg"
  },
  {
    "id": "ind-candy-sweets-8",
    "name": "Chocolate Drawer Style Box",
    "industry": "candy-sweets",
    "industryLabel": "Candy & Sweets",
    "image": "/products/industries/candy-sweets-8.jpg"
  },
  {
    "id": "ind-cannabis-8",
    "name": "Vape Black Box with Window",
    "industry": "cannabis",
    "industryLabel": "Cannabis",
    "image": "/products/industries/cannabis-8.jpg"
  },
  {
    "id": "ind-chocolate-8",
    "name": "Envelope Chocolate Box",
    "industry": "chocolate",
    "industryLabel": "Chocolate",
    "image": "/products/industries/chocolate-8.jpg"
  },
  {
    "id": "ind-coffee-8",
    "name": "6 Cup Coffee Carrier with Handle",
    "industry": "coffee",
    "industryLabel": "Coffee",
    "image": "/products/industries/coffee-8.jpg"
  },
  {
    "id": "ind-cosmetics-8",
    "name": "Luxury Corporate Gift Box",
    "industry": "cosmetics",
    "industryLabel": "Cosmetics",
    "image": "/products/industries/cosmetics-8.jpg"
  },
  {
    "id": "ind-ecommerce-8",
    "name": "Custom Display Mailer Box",
    "industry": "ecommerce",
    "industryLabel": "E-Commerce",
    "image": "/products/industries/ecommerce-8.jpg"
  },
  {
    "id": "ind-electronics-8",
    "name": "Portable Power Bank Packaging Boxes",
    "industry": "electronics",
    "industryLabel": "Electronics",
    "image": "/products/industries/electronics-8.jpg"
  },
  {
    "id": "ind-food-8",
    "name": "Sea Food Tray Sleeve",
    "industry": "food",
    "industryLabel": "Food",
    "image": "/products/industries/food-8.jpg"
  },
  {
    "id": "ind-gift-8",
    "name": "Personalized Jewelry Box",
    "industry": "gift",
    "industryLabel": "Gift",
    "image": "/products/industries/gift-8.jpg"
  },
  {
    "id": "ind-jewelry-8",
    "name": "Collapsible Blue Sunglasses Box",
    "industry": "jewelry",
    "industryLabel": "Jewelry",
    "image": "/products/industries/apparel-1.jpg"
  },
  {
    "id": "ind-pets-8",
    "name": "Pet Food Packaging Sleeve",
    "industry": "pets",
    "industryLabel": "Pets",
    "image": "/products/industries/pets-8.jpg"
  },
  {
    "id": "ind-pharmaceutical-8",
    "name": "Pill Packaging Boxes",
    "industry": "pharmaceutical",
    "industryLabel": "Pharmaceutical",
    "image": "/products/industries/pharmaceutical-8.jpg"
  },
  {
    "id": "ind-presentation-8",
    "name": "Press Kit Box With Handle",
    "industry": "presentation",
    "industryLabel": "Presentation",
    "image": "/products/industries/presentation-8.jpg"
  },
  {
    "id": "ind-restaurant-8",
    "name": "Two-Piece Window Takeout Box",
    "industry": "restaurant",
    "industryLabel": "Restaurant",
    "image": "/products/industries/restaurant-8.jpg"
  },
  {
    "id": "ind-retail-8",
    "name": "Custom Die Cut Boxes",
    "industry": "retail",
    "industryLabel": "Retail",
    "image": "/products/industries/retail-8.jpg"
  },
  {
    "id": "ind-soap-8",
    "name": "Plain Soap Wholesale Boxes",
    "industry": "soap",
    "industryLabel": "Soap",
    "image": "/products/industries/soap-8.jpg"
  },
  {
    "id": "ind-toy-8",
    "name": "Fried Chicken Take-out Carrier Box",
    "industry": "toy",
    "industryLabel": "Toy",
    "image": "/products/industries/bakery-cake-12.jpg"
  },
  {
    "id": "ind-tea-8",
    "name": "Double Tea Box with Magnetic Closure",
    "industry": "tea",
    "industryLabel": "Tea",
    "image": "/products/industries/beverage-2.jpg"
  },
  {
    "id": "ind-apparel-9",
    "name": "Candy Pillow Box",
    "industry": "apparel",
    "industryLabel": "Apparel",
    "image": "/products/industries/apparel-9.jpg"
  },
  {
    "id": "ind-bakery-cake-9",
    "name": "Cookie Packaging Box",
    "industry": "bakery-cake",
    "industryLabel": "Bakery & Cake",
    "image": "/products/industries/bakery-cake-9.jpg"
  },
  {
    "id": "ind-candle-9",
    "name": "Custom Candle Subscription Box",
    "industry": "candle",
    "industryLabel": "Candle",
    "image": "/products/industries/candle-9.jpg"
  },
  {
    "id": "ind-candy-sweets-9",
    "name": "Chocolate Telescopic Box",
    "industry": "candy-sweets",
    "industryLabel": "Candy & Sweets",
    "image": "/products/industries/candy-sweets-9.jpg"
  },
  {
    "id": "ind-cannabis-9",
    "name": "CBD Oil Packaging Box",
    "industry": "cannabis",
    "industryLabel": "Cannabis",
    "image": "/products/industries/cannabis-9.jpg"
  },
  {
    "id": "ind-chocolate-9",
    "name": "Chocolate Tin Boxes",
    "industry": "chocolate",
    "industryLabel": "Chocolate",
    "image": "/products/industries/chocolate-9.jpg"
  },
  {
    "id": "ind-coffee-9",
    "name": "Minimal Coffee Black and White Box",
    "industry": "coffee",
    "industryLabel": "Coffee",
    "image": "/products/industries/coffee-9.jpg"
  },
  {
    "id": "ind-cosmetics-9",
    "name": "Hair Dye Packaging Box",
    "industry": "cosmetics",
    "industryLabel": "Cosmetics",
    "image": "/products/industries/cosmetics-9.jpg"
  },
  {
    "id": "ind-ecommerce-9",
    "name": "Custom Printed Tissue Paper",
    "industry": "ecommerce",
    "industryLabel": "E-Commerce",
    "image": "/products/industries/ecommerce-9.jpg"
  },
  {
    "id": "ind-electronics-9",
    "name": "Window Retail Box",
    "industry": "electronics",
    "industryLabel": "Electronics",
    "image": "/products/industries/electronics-9.jpg"
  },
  {
    "id": "ind-food-9",
    "name": "Custom Printed Gable Boxes",
    "industry": "food",
    "industryLabel": "Food",
    "image": "/products/industries/food-9.jpg"
  },
  {
    "id": "ind-gift-9",
    "name": "Heart Shaped Box with Heart Overlay",
    "industry": "gift",
    "industryLabel": "Gift",
    "image": "/products/industries/gift-9.jpg"
  },
  {
    "id": "ind-jewelry-9",
    "name": "Custom Special Paper Rigid Box",
    "industry": "jewelry",
    "industryLabel": "Jewelry",
    "image": "/products/industries/jewelry-9.jpg"
  },
  {
    "id": "ind-pets-9",
    "name": "Wet Pet Food Packaging",
    "industry": "pets",
    "industryLabel": "Pets",
    "image": "/products/industries/pets-9.jpg"
  },
  {
    "id": "ind-pharmaceutical-9",
    "name": "Dental Box with Insert",
    "industry": "pharmaceutical",
    "industryLabel": "Pharmaceutical",
    "image": "/products/industries/pharmaceutical-9.jpg"
  },
  {
    "id": "ind-presentation-9",
    "name": "Leather Jewelry Lid-Off Box",
    "industry": "presentation",
    "industryLabel": "Presentation",
    "image": "/products/industries/jewelry-10.jpg"
  },
  {
    "id": "ind-restaurant-9",
    "name": "Printed Restaurant Menu & Folder",
    "industry": "restaurant",
    "industryLabel": "Restaurant",
    "image": "/products/industries/restaurant-9.jpg"
  },
  {
    "id": "ind-retail-9",
    "name": "Earphone Box with Magnetic Closure",
    "industry": "retail",
    "industryLabel": "Retail",
    "image": "/products/industries/retail-9.jpg"
  },
  {
    "id": "ind-soap-9",
    "name": "Scented Bath Bar Packaging Boxes",
    "industry": "soap",
    "industryLabel": "Soap",
    "image": "/products/industries/soap-9.jpg"
  },
  {
    "id": "ind-toy-9",
    "name": "Magnetic Craft Box",
    "industry": "toy",
    "industryLabel": "Toy",
    "image": "/products/industries/toy-9.jpg"
  },
  {
    "id": "ind-tea-9",
    "name": "Green Loose Leaf Tea Box",
    "industry": "tea",
    "industryLabel": "Tea",
    "image": "/products/industries/tea-9.jpg"
  },
  {
    "id": "ind-window-9",
    "name": "Fried Chicken Take-out Carrier Box",
    "industry": "window",
    "industryLabel": "Window",
    "image": "/products/industries/bakery-cake-12.jpg"
  },
  {
    "id": "ind-apparel-10",
    "name": "Apparel Packaging Boxes",
    "industry": "apparel",
    "industryLabel": "Apparel",
    "image": "/products/industries/apparel-10.jpg"
  },
  {
    "id": "ind-bakery-cake-10",
    "name": "Dessert Boxes",
    "industry": "bakery-cake",
    "industryLabel": "Bakery & Cake",
    "image": "/products/industries/bakery-cake-10.jpg"
  },
  {
    "id": "ind-candle-10",
    "name": "Custom Candle Neck Box",
    "industry": "candle",
    "industryLabel": "Candle",
    "image": "/products/industries/candle-10.jpg"
  },
  {
    "id": "ind-candy-sweets-10",
    "name": "Candy Display Packaging Box",
    "industry": "candy-sweets",
    "industryLabel": "Candy & Sweets",
    "image": "/products/industries/candy-sweets-10.jpg"
  },
  {
    "id": "ind-cannabis-10",
    "name": "Custom Vape Boxes",
    "industry": "cannabis",
    "industryLabel": "Cannabis",
    "image": "/products/industries/cannabis-10.jpg"
  },
  {
    "id": "ind-chocolate-10",
    "name": "Chocolate Subscription Packaging Box",
    "industry": "chocolate",
    "industryLabel": "Chocolate",
    "image": "/products/industries/candy-sweets-3.jpg"
  },
  {
    "id": "ind-coffee-10",
    "name": "Printed Coffee Packaging Box",
    "industry": "coffee",
    "industryLabel": "Coffee",
    "image": "/products/industries/beverage-3.jpg"
  },
  {
    "id": "ind-cosmetics-10",
    "name": "Long Product Container Box",
    "industry": "cosmetics",
    "industryLabel": "Cosmetics",
    "image": "/products/industries/cosmetics-10.jpg"
  },
  {
    "id": "ind-ecommerce-10",
    "name": "Custom Vape Boxes",
    "industry": "ecommerce",
    "industryLabel": "E-Commerce",
    "image": "/products/industries/cannabis-10.jpg"
  },
  {
    "id": "ind-electronics-10",
    "name": "USB Car Charger Packaging Boxes",
    "industry": "electronics",
    "industryLabel": "Electronics",
    "image": "/products/industries/electronics-10.jpg"
  },
  {
    "id": "ind-food-10",
    "name": "Spice Tin Boxes",
    "industry": "food",
    "industryLabel": "Food",
    "image": "/products/industries/food-10.jpg"
  },
  {
    "id": "ind-gift-10",
    "name": "Cyan Remedy Box with Partial Lid and Window",
    "industry": "gift",
    "industryLabel": "Gift",
    "image": "/products/industries/gift-10.jpg"
  },
  {
    "id": "ind-jewelry-10",
    "name": "Leather Jewelry Lid-Off Box",
    "industry": "jewelry",
    "industryLabel": "Jewelry",
    "image": "/products/industries/jewelry-10.jpg"
  },
  {
    "id": "ind-pets-10",
    "name": "Pet Care Packaging",
    "industry": "pets",
    "industryLabel": "Pets",
    "image": "/products/industries/pets-10.jpg"
  },
  {
    "id": "ind-pharmaceutical-10",
    "name": "Scar Gel Box",
    "industry": "pharmaceutical",
    "industryLabel": "Pharmaceutical",
    "image": "/products/industries/pharmaceutical-10.jpg"
  },
  {
    "id": "ind-presentation-10",
    "name": "branded magnetic rigid gift box",
    "industry": "presentation",
    "industryLabel": "Presentation",
    "image": "/products/industries/presentation-10.jpg"
  },
  {
    "id": "ind-restaurant-10",
    "name": "Folded Chinese & Noodle Pail Box",
    "industry": "restaurant",
    "industryLabel": "Restaurant",
    "image": "/products/industries/restaurant-10.jpg"
  },
  {
    "id": "ind-retail-10",
    "name": "Fantasy Clamshell Puzzle Box with Two Sided Print",
    "industry": "retail",
    "industryLabel": "Retail",
    "image": "/products/industries/retail-10.jpg"
  },
  {
    "id": "ind-soap-10",
    "name": "Brown Organic Bar Box",
    "industry": "soap",
    "industryLabel": "Soap",
    "image": "/products/industries/soap-10.jpg"
  },
  {
    "id": "ind-toy-10",
    "name": "Origami Box Kit Sleeve",
    "industry": "toy",
    "industryLabel": "Toy",
    "image": "/products/industries/toy-10.jpg"
  },
  {
    "id": "ind-window-10",
    "name": "Custom Die Cut Boxes",
    "industry": "window",
    "industryLabel": "Window",
    "image": "/products/industries/retail-8.jpg"
  },
  {
    "id": "ind-apparel-11",
    "name": "Sock Packaging",
    "industry": "apparel",
    "industryLabel": "Apparel",
    "image": "/products/industries/apparel-11.jpg"
  },
  {
    "id": "ind-bakery-cake-11",
    "name": "Bakery Cake Box",
    "industry": "bakery-cake",
    "industryLabel": "Bakery & Cake",
    "image": "/products/industries/bakery-cake-11.jpg"
  },
  {
    "id": "ind-candle-11",
    "name": "Candle Gift Box Packaging with Window",
    "industry": "candle",
    "industryLabel": "Candle",
    "image": "/products/industries/candle-11.jpg"
  },
  {
    "id": "ind-candy-sweets-11",
    "name": "Energy Bars Cardboard Displays",
    "industry": "candy-sweets",
    "industryLabel": "Candy & Sweets",
    "image": "/products/industries/candy-sweets-11.jpg"
  },
  {
    "id": "ind-cannabis-11",
    "name": "Cannabis Box with Gold Foil Logo",
    "industry": "cannabis",
    "industryLabel": "Cannabis",
    "image": "/products/industries/cannabis-11.jpg"
  },
  {
    "id": "ind-chocolate-11",
    "name": "Cardboard Box with Window Lid",
    "industry": "chocolate",
    "industryLabel": "Chocolate",
    "image": "/products/industries/chocolate-11.jpg"
  },
  {
    "id": "ind-coffee-11",
    "name": "Gusseted Coffee Bags",
    "industry": "coffee",
    "industryLabel": "Coffee",
    "image": "/products/industries/coffee-11.jpg"
  },
  {
    "id": "ind-cosmetics-11",
    "name": "Serum Product Packaging Boxes",
    "industry": "cosmetics",
    "industryLabel": "Cosmetics",
    "image": "/products/industries/cosmetics-11.jpg"
  },
  {
    "id": "ind-ecommerce-11",
    "name": "Expandable Kraft Mailers",
    "industry": "ecommerce",
    "industryLabel": "E-Commerce",
    "image": "/products/industries/ecommerce-11.jpg"
  },
  {
    "id": "ind-electronics-11",
    "name": "Electronics Window Boxes",
    "industry": "electronics",
    "industryLabel": "Electronics",
    "image": "/products/industries/electronics-11.jpg"
  },
  {
    "id": "ind-food-11",
    "name": "Chocolate Overlapping Lid Box",
    "industry": "food",
    "industryLabel": "Food",
    "image": "/products/industries/food-11.jpg"
  },
  {
    "id": "ind-gift-11",
    "name": "Petal Top Boxes",
    "industry": "gift",
    "industryLabel": "Gift",
    "image": "/products/industries/gift-11.jpg"
  },
  {
    "id": "ind-jewelry-11",
    "name": "Custom Earrings Packaging Box",
    "industry": "jewelry",
    "industryLabel": "Jewelry",
    "image": "/products/industries/jewelry-11.jpg"
  },
  {
    "id": "ind-pharmaceutical-11",
    "name": "Pill Box",
    "industry": "pharmaceutical",
    "industryLabel": "Pharmaceutical",
    "image": "/products/industries/pharmaceutical-11.jpg"
  },
  {
    "id": "ind-restaurant-11",
    "name": "Flat-Bottom Bistro Shopping Tote",
    "industry": "restaurant",
    "industryLabel": "Restaurant",
    "image": "/products/industries/restaurant-11.jpg"
  },
  {
    "id": "ind-retail-11",
    "name": "Lid-Off Knife Box with Insert",
    "industry": "retail",
    "industryLabel": "Retail",
    "image": "/products/industries/retail-11.jpg"
  },
  {
    "id": "ind-soap-11",
    "name": "Illustrated Print Bar Box",
    "industry": "soap",
    "industryLabel": "Soap",
    "image": "/products/industries/soap-11.jpg"
  },
  {
    "id": "ind-toy-11",
    "name": "Custom Shaped Game Box",
    "industry": "toy",
    "industryLabel": "Toy",
    "image": "/products/industries/toy-11.jpg"
  },
  {
    "id": "ind-window-11",
    "name": "Custom Cube Boxes with Window",
    "industry": "window",
    "industryLabel": "Window",
    "image": "/products/industries/window-11.jpg"
  },
  {
    "id": "ind-apparel-12",
    "name": "Sock Packaging Box",
    "industry": "apparel",
    "industryLabel": "Apparel",
    "image": "/products/industries/apparel-12.jpg"
  },
  {
    "id": "ind-bakery-cake-12",
    "name": "Fried Chicken Take-out Carrier Box",
    "industry": "bakery-cake",
    "industryLabel": "Bakery & Cake",
    "image": "/products/industries/bakery-cake-12.jpg"
  },
  {
    "id": "ind-candle-12",
    "name": "Candle Gift Box Packaging",
    "industry": "candle",
    "industryLabel": "Candle",
    "image": "/products/industries/candle-12.jpg"
  },
  {
    "id": "ind-candy-sweets-12",
    "name": "Custom Printed Cotton Candy Bags",
    "industry": "candy-sweets",
    "industryLabel": "Candy & Sweets",
    "image": "/products/industries/candy-sweets-12.jpg"
  },
  {
    "id": "ind-cannabis-12",
    "name": "Corrugated Kraft Product Sample Box",
    "industry": "cannabis",
    "industryLabel": "Cannabis",
    "image": "/products/industries/cannabis-12.jpg"
  },
  {
    "id": "ind-chocolate-12",
    "name": "Chocolate Slab Packaging Box",
    "industry": "chocolate",
    "industryLabel": "Chocolate",
    "image": "/products/industries/candy-sweets-6.jpg"
  },
  {
    "id": "ind-coffee-12",
    "name": "Kraft Paper Coffee Bag with Valve",
    "industry": "coffee",
    "industryLabel": "Coffee",
    "image": "/products/industries/coffee-12.jpg"
  },
  {
    "id": "ind-cosmetics-12",
    "name": "Makeup packaging boxes",
    "industry": "cosmetics",
    "industryLabel": "Cosmetics",
    "image": "/products/industries/cosmetics-12.jpg"
  },
  {
    "id": "ind-ecommerce-12",
    "name": "Printed Boxes with Lid",
    "industry": "ecommerce",
    "industryLabel": "E-Commerce",
    "image": "/products/industries/ecommerce-12.jpg"
  },
  {
    "id": "ind-electronics-12",
    "name": "Hard Drive Packaging Box",
    "industry": "electronics",
    "industryLabel": "Electronics",
    "image": "/products/industries/electronics-12.jpg"
  },
  {
    "id": "ind-food-12",
    "name": "Custom Square Food Labels",
    "industry": "food",
    "industryLabel": "Food",
    "image": "/products/industries/food-12.jpg"
  },
  {
    "id": "ind-gift-12",
    "name": "Texture Brown Hexagon Box with Ribbon",
    "industry": "gift",
    "industryLabel": "Gift",
    "image": "/products/industries/gift-12.jpg"
  },
  {
    "id": "ind-jewelry-12",
    "name": "Jewelry Metal Clasp Gift Box",
    "industry": "jewelry",
    "industryLabel": "Jewelry",
    "image": "/products/industries/jewelry-12.jpg"
  },
  {
    "id": "ind-pharmaceutical-12",
    "name": "Blue Tuck Pharma Box",
    "industry": "pharmaceutical",
    "industryLabel": "Pharmaceutical",
    "image": "/products/industries/pharmaceutical-12.jpg"
  },
  {
    "id": "ind-restaurant-12",
    "name": "Cutlery & Napkin Dispensing Sleeve",
    "industry": "restaurant",
    "industryLabel": "Restaurant",
    "image": "/products/industries/restaurant-12.jpg"
  },
  {
    "id": "ind-retail-12",
    "name": "Creative Display Boxes",
    "industry": "retail",
    "industryLabel": "Retail",
    "image": "/products/industries/retail-12.jpg"
  },
  {
    "id": "ind-soap-12",
    "name": "Soap Packaging Box with Tear Strip",
    "industry": "soap",
    "industryLabel": "Soap",
    "image": "/products/industries/soap-12.jpg"
  },
  {
    "id": "ind-toy-12",
    "name": "Game Lid-Off Box with Blister Insert",
    "industry": "toy",
    "industryLabel": "Toy",
    "image": "/products/industries/toy-12.jpg"
  },
  {
    "id": "ind-window-12",
    "name": "Bakery Boxes with Window",
    "industry": "window",
    "industryLabel": "Window",
    "image": "/products/industries/bakery-cake-1.jpg"
  }
];

/** Converts a clean industry reference item into a PackagingProduct-compatible spec object for modal/quote/order flows. */
export function toPackagingProduct(item: IndustryStyleItem): PackagingProduct {
  return {
    id: item.id,
    name: item.name,
    category: item.industry,
    categoryLabel: `${item.industryLabel} • Custom Style`,
    tagline: `Made-to-order ${item.industryLabel.toLowerCase()} packaging manufactured with your own Executive Packs dieline & custom branding.`,
    description: `Custom-engineered ${item.name.toLowerCase()} tailored to your exact product dimensions, board weight, and CMYK/Foil branding specifications. Manufactured factory-direct in Pakistan by Executive Packs.`,
    image: item.image,
    badge: 'Custom Made on Order',
    badgeColor: 'bg-[#EEF4FF] text-[#0039A2] border-[#BAE6FD]',
    moq: 250,
    leadTime: '5-7 Business Days',
    materials: [
      'Virgin SBS Ivory Paperboard / Eco Kraft',
      'Custom E-Flute Corrugated or Rigid Chipboard',
      'Non-Toxic Soy Offset Inks + UV Coating',
    ],
    features: [
      'Custom 1:1 structural CAD dieline included',
      'Printed 100% with your own logo & brand palette',
      'Matte, gloss, soft-touch & metallic foil options',
    ],
    dimensions: {
      standard: 'Custom Fit to Your Product Specs',
      customizable: true,
    },
    pricingTiers: [
      { qty: '250 pcs' },
      { qty: '1000 pcs' },
      { qty: '2500 pcs' },
      { qty: '5000+ pcs' },
    ],
  };
}
