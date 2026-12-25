// Every sponsor the generator can use, grouped by where it's from and what it does.
//
// To add a brand, type it into the right list. To remove one, delete it.
// The generator uses the groups ("food", "money") to avoid putting two similar
// sponsors in the same name, because "KFC Barclays Canva" is funnier than
// "KFC Subway Pizza Hut".

const BRANDS_BY_REGION = {
  // Known more or less everywhere. These get mixed into every country.
  global: {
    food: ["McDonald's", 'KFC', 'Burger King', 'Subway', 'Pizza Hut', "Domino's", 'Starbucks', 'Pepsi'],
    tech: ['Google', 'Microsoft', 'Apple', 'Samsung', 'Sony', 'Dropbox', 'GitHub', 'WordPress'],
    social: ['Facebook', 'Instagram', 'LinkedIn', 'Pinterest', 'Reddit', 'WhatsApp', 'Snapchat'],
    media: ['Netflix', 'Spotify', 'YouTube', 'Disney', 'Wikipedia', 'National Geographic'],
    shops: ['Amazon', 'eBay', 'Nike', 'Adidas'],
    money: ['PayPal'],
    travel: ['Airbnb'],
  },

  us: {
    food: [
      'Taco Bell', "Denny's", 'IHOP', "Arby's", 'Outback Steakhouse', 'Red Lobster', "Chili's",
      'Olive Garden', "Applebee's", 'Buffalo Wild Wings', 'Cheesecake Factory', 'Cracker Barrel',
      'Ruby Tuesday', "Papa John's", 'Panera Bread', 'Sonic Drive-In', 'Jack in the Box',
      'Texas Roadhouse', 'LongHorn Steakhouse', 'Chipotle', 'Five Guys', 'Waffle House',
    ],
    shops: ['Walmart', 'Costco', 'Home Depot', 'Bed Bath & Beyond', 'Dollar Tree', 'RadioShack'],
    money: ['Wells Fargo', 'Geico', 'State Farm', 'H&R Block', 'Venmo'],
    media: ['CNN', 'The New York Times', 'Forbes', 'BuzzFeed'],
    travel: ['Greyhound', 'Spirit Airlines', 'Motel 6'],
    home: ['WD-40', 'Tupperware', 'Roto-Rooter', 'Kleenex'],
  },

  uk: {
    food: [
      "Nando's", 'Wagamama', 'PizzaExpress', 'Café Rouge', 'Prezzo', 'Zizzi', 'Bella Italia', 'Greggs',
      'Costa Coffee', 'Pret A Manger', 'Caffè Nero', 'YO! Sushi', 'Wetherspoon', 'Harvester',
      "Frankie & Benny's", 'Toby Carvery', 'Miller & Carter', 'BrewDog', 'The Ivy', 'Dishoom',
      'Wahaca', 'Giraffe', 'Leon',
    ],
    shops: [
      'Tesco', "Sainsbury's", 'Asda', 'Morrisons', 'Boots', 'Marks & Spencer', 'John Lewis', 'Argos',
      'Poundland', 'Screwfix', 'Halfords',
    ],
    money: ['HSBC', 'Barclays', 'Lloyds', 'NatWest', 'RBS', 'Nationwide'],
    travel: ['British Airways', 'Virgin', 'National Express', 'Premier Inn', 'Travelodge'],
    media: ['BBC', 'Radio Times', 'Auto Trader'],
    home: ['Fairy Liquid', 'Ronseal', 'Dulux', 'Andrex'],
  },

  au: {
    food: [
      "Hog's Breath Cafe", "Grill'd", 'Zambrero', 'Schnitz', "Arnott's", 'Vegemite', 'Tim Tam', 'Shapes',
      'Milo', 'Fantales', 'Twisties', 'Cherry Ripe', 'Paddle Pop', 'Golden Gaytime', 'Sizzler',
      'Bushells', 'Rosella', 'Menulog',
    ],
    shops: [
      'Kmart', 'Cotton On', 'David Jones', 'Myer', 'JB Hi-Fi', 'Harvey Norman', 'The Good Guys',
      'Bunnings Warehouse', 'Big W', 'Grace Bros', "Crazy Clark's", 'Franklins', 'Dick Smith',
      'Go-Lo', 'Redbubble', 'Catch.com.au', 'Gumtree',
    ],
    tech: ['Canva', 'Atlassian', 'SafetyCulture', 'Envato', 'Culture Amp', 'Whirlpool'],
    money: ['Afterpay', 'Zip Co', 'Airwallex', 'Finder'],
    travel: ['Wotif', 'Qantas', 'Jetstar', 'CarsGuide', 'Carsales'],
    home: ['Airtasker', 'Hipages', 'Domain', 'REA Group', 'Seek'],
  },

  // Gone, mostly gone, or living on in a way nobody asked for.
  dotcom: {
    search: ['AltaVista', 'Lycos', 'Ask Jeeves', 'Excite', 'Yahoo!'],
    social: ['MySpace', 'Friendster', 'Bebo', 'Orkut', 'Xanga', 'LiveJournal', 'Digg', 'Tumblr', 'Twitter'],
    internet: ['AOL', 'CompuServe', 'EarthLink', 'MSN', 'Hotmail', 'ICQ'],
    websites: ['GeoCities', 'Angelfire', 'Tripod', 'Webshots', 'Flickr', 'Delicious'],
    software: ['Netscape', 'RealPlayer', 'Napster', 'Winamp', 'LimeWire'],
    shops: ['Pets.com', 'E*TRADE', 'Boo.com', 'Webvan'],
  },
};

/** Turns a brand name into something safe for a web address: "Nando's" becomes "nandos". */
export function slugify(name) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f'’]/g, '') // drop accents and apostrophes
    .replace(/&/g, ' and ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** One flat list, which is easier to search: [{ id, name, region, category }, ...] */
export const BRANDS = Object.entries(BRANDS_BY_REGION).flatMap(([region, categories]) =>
  Object.entries(categories).flatMap(([category, names]) =>
    names.map((name) => ({ id: slugify(name), name: name.replace(/'/g, '’'), region, category })),
  ),
);

export const BRANDS_BY_ID = new Map(BRANDS.map((brand) => [brand.id, brand]));
