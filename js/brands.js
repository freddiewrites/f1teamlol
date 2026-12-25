// Every sponsor the generator can use, grouped by where it's from and what it does.
//
// To add a brand, type it into the right list. To remove one, delete it.
// The generator uses the groups ("food", "money") to avoid putting two similar
// sponsors in the same name, because "KFC Barclays Canva" is funnier than
// "KFC Subway Pizza Hut".

const BRANDS_BY_REGION = {
  // Known more or less everywhere. These get mixed into every country.
  global: {
    food: [
      "McDonald's", 'KFC', 'Burger King', 'Subway', 'Pizza Hut', "Domino's", 'Starbucks', 'Pepsi',
      'Haribo', 'Nutella', 'Toblerone', 'Pringles', 'Nespresso', 'Babybel', 'Kikkoman', 'Chupa Chups',
    ],
    tech: [
      'Google', 'Microsoft', 'Apple', 'Samsung', 'Sony', 'Dropbox', 'GitHub', 'WordPress', 'Nintendo',
      'Canon', 'Epson', 'Philips', 'Panasonic', 'Nokia', 'BlackBerry', 'Casio', 'TomTom',
    ],
    social: [
      'Facebook', 'Instagram', 'LinkedIn', 'Pinterest', 'Reddit', 'WhatsApp', 'Snapchat', 'TikTok',
      'Tinder', 'Strava', 'Skype',
    ],
    media: [
      'Netflix', 'Spotify', 'YouTube', 'Disney', 'Wikipedia', 'National Geographic', 'Duolingo',
      'Eurosport', 'Audible', 'Shazam',
    ],
    shops: [
      'Amazon', 'eBay', 'Nike', 'Adidas', 'IKEA', 'Lidl', 'Aldi', 'H&M', 'Zara', 'Uniqlo', 'Decathlon',
      'LEGO', 'Crocs', 'Birkenstock', '7-Eleven', 'Spar', 'Temu', 'Carrefour', 'Etsy',
    ],
    money: [
      'PayPal', 'Visa', 'Mastercard', 'American Express', 'Western Union', 'Klarna', 'Revolut',
      'Santander', 'Deutsche Bank', 'Allianz', 'AXA', 'ING', 'UBS', 'Coinbase',
    ],
    travel: [
      'Airbnb', 'Ryanair', 'Lufthansa', 'KLM', 'Emirates', 'Uber', 'Booking.com', 'Tripadvisor',
      'Trivago', 'Hertz', 'Europcar', 'Holiday Inn', 'Hilton', 'Eurostar', 'FlixBus', 'AirAsia',
    ],
    home: [
      'Dyson', 'Duracell', 'Velcro', 'Post-it', 'Bosch', 'Durex', 'Colgate', 'Nivea', 'Gillette',
      'Kärcher',
    ],
    business: [
      'Salesforce', 'DocuSign', 'Slack', 'Zoom', 'SAP', 'Oracle', 'Workday', 'HubSpot', 'Zendesk',
      'Mailchimp', 'SurveyMonkey', 'Adobe', 'Cisco', 'IBM', 'ServiceNow', 'Accenture', 'Deloitte', 'KPMG',
      'PwC', 'McKinsey', 'Capgemini', 'Gartner', 'Xerox', 'WeWork', 'Regus', 'Squarespace', 'GoDaddy',
      'McAfee', 'NordVPN', 'Calendly',
    ],
    delivery: ['DHL', 'FedEx', 'UPS', 'DPD', 'Maersk'],
  },

  us: {
    food: [
      'Taco Bell', "Denny's", 'IHOP', "Arby's", 'Outback Steakhouse', 'Red Lobster', "Chili's",
      'Olive Garden', "Applebee's", 'Buffalo Wild Wings', 'Cheesecake Factory', 'Cracker Barrel',
      'Ruby Tuesday', "Papa John's", 'Panera Bread', 'Sonic Drive-In', 'Jack in the Box',
      'Texas Roadhouse', 'LongHorn Steakhouse', 'Chipotle', 'Five Guys', 'Waffle House',
    ],
    shops: [
      'Walmart', 'Costco', 'Home Depot', 'Bed Bath & Beyond', 'Dollar Tree', 'RadioShack', 'Target',
      'Best Buy', 'Walgreens',
    ],
    money: [
      'Wells Fargo', 'Geico', 'State Farm', 'H&R Block', 'Venmo', 'Progressive', 'Allstate', 'Aflac',
      'TurboTax',
    ],
    media: ['CNN', 'The New York Times', 'Forbes', 'BuzzFeed'],
    travel: ['Greyhound', 'Spirit Airlines', 'Motel 6', 'Amtrak', 'JetBlue', 'U-Haul'],
    home: ['WD-40', 'Tupperware', 'Roto-Rooter', 'Kleenex', 'Febreze', 'Ziploc'],
    business: ['LegalZoom'],
    delivery: ['DoorDash'],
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
      'Poundland', 'Screwfix', 'Halfords', 'B&Q', 'Specsavers', 'Timpson', 'WHSmith',
    ],
    money: [
      'HSBC', 'Barclays', 'Lloyds', 'NatWest', 'RBS', 'Nationwide', 'Aviva', 'Admiral',
      'Compare the Market',
    ],
    travel: [
      'British Airways', 'Virgin', 'National Express', 'Premier Inn', 'Travelodge', 'easyJet',
      'National Rail',
    ],
    media: ['BBC', 'Radio Times', 'Auto Trader'],
    home: ['Fairy Liquid', 'Ronseal', 'Dulux', 'Andrex', 'British Gas', 'Thames Water', 'Blu Tack'],
    business: ['Capita', 'Rightmove'],
    delivery: ['Royal Mail', 'Evri', 'Eddie Stobart', 'Deliveroo'],
  },

  au: {
    food: [
      "Hog's Breath Cafe", "Grill'd", 'Zambrero', 'Schnitz', "Arnott's", 'Vegemite', 'Tim Tam', 'Shapes',
      'Milo', 'Fantales', 'Twisties', 'Cherry Ripe', 'Paddle Pop', 'Golden Gaytime', 'Sizzler',
      'Bushells', 'Rosella', 'Menulog',
    ],
    shops: [
      'Kmart', 'Cotton On', 'David Jones', 'Myer', 'JB Hi-Fi', 'Harvey Norman', 'The Good Guys',
      'Bunnings Warehouse', 'Big W', 'Grace Bros', "Crazy Clark's", 'Franklins', 'Dick Smith', 'Go-Lo',
      'Redbubble', 'Catch.com.au', 'Gumtree', 'Officeworks', 'Coles',
    ],
    tech: ['Canva', 'Atlassian', 'SafetyCulture', 'Envato', 'Culture Amp', 'Whirlpool', 'Telstra', 'Optus'],
    money: ['Afterpay', 'Zip Co', 'Airwallex', 'Finder', 'Westpac', 'NRMA'],
    travel: ['Wotif', 'Qantas', 'Jetstar', 'CarsGuide', 'Carsales'],
    home: ['Airtasker', 'Hipages', 'Domain', 'REA Group', 'Seek'],
    business: ['MYOB', 'Xero'],
    delivery: ['Australia Post', 'Toll'],
  },

  de: {
    food: [
      'Ritter Sport', 'Dr. Oetker', 'Jägermeister', 'Katjes', 'Capri-Sun', 'Bahlsen', "Werther's Original",
      'Knoppers', 'Toffifee', 'Fritz-Kola', 'Vapiano', 'Nordsee', 'Paulaner', 'Krombacher',
    ],
    shops: [
      'Rewe', 'Edeka', 'Kaufland', 'Rossmann', 'MediaMarkt', 'Zalando', 'Tchibo', 'Deichmann', 'Hornbach',
      'Obi', 'Puma', 'Jack Wolfskin',
    ],
    toys: ['Playmobil', 'Ravensburger', 'Steiff', 'Faber-Castell', 'Stabilo'],
    tech: ['Siemens', 'Deutsche Telekom', 'Infineon', 'Fritz!Box', 'Sennheiser', 'Leica'],
    money: ['Commerzbank', 'Sparkasse', 'Volksbank', 'N26', 'Trade Republic', 'Schufa', 'Munich Re'],
    travel: ['Deutsche Bahn', 'TUI', 'Sixt', 'Condor', 'Eurowings', 'ADAC'],
    media: ['Der Spiegel', 'ZDF', 'Tagesschau'],
    home: [
      'Miele', 'Braun', 'Persil', 'Vileda', 'Tesa', 'Vorwerk', 'Villeroy & Boch', 'Vaillant', 'Stihl',
      'Hansgrohe',
    ],
    business: ['TÜV', 'TeamViewer', 'Personio', 'DATEV'],
    delivery: ['Deutsche Post', 'Hermes', 'DB Schenker', 'Lieferando'],
  },

  jp: {
    food: [
      'Yakult', 'Pocari Sweat', 'Calpis', 'Cup Noodle', 'Pocky', 'Hi-Chew', 'Kewpie', 'Ajinomoto', 'Calbee',
      'Ito En', 'Suntory', 'Asahi', 'Yoshinoya', 'MOS Burger', 'CoCo Ichibanya',
    ],
    shops: [
      'Muji', 'Don Quijote', 'Daiso', 'Lawson', 'FamilyMart', 'Takashimaya', 'Bic Camera',
      'Yodobashi Camera', 'Nitori', 'Asics', 'Onitsuka Tiger',
    ],
    tech: [
      'Toshiba', 'Fujitsu', 'Hitachi', 'Sharp', 'Fujifilm', 'Nikon', 'Olympus', 'Brother', 'Kyocera', 'Ricoh',
      'Konica Minolta', 'Seiko', 'Citizen',
    ],
    media: [
      'Sega', 'Bandai Namco', 'Capcom', 'Konami', 'Square Enix', 'Tamagotchi', 'Hello Kitty',
      'Studio Ghibli', 'NHK',
    ],
    money: ['Nomura', 'SoftBank', 'JCB', 'Mizuho', 'Rakuten', 'PayPay'],
    travel: ['Japan Airlines', 'All Nippon Airways', 'Toyoko Inn', 'Kawasaki', 'Suzuki', 'Yamaha', 'Kubota'],
    home: ['TOTO', 'Zojirushi', 'Makita', 'YKK', 'Daikin', 'Shiseido', 'Pentel', 'Tombow'],
    business: ['Dentsu', 'Itochu', 'Mitsubishi Electric', 'NTT Docomo'],
    delivery: ['Japan Post', 'Yamato Transport', 'Nippon Express'],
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

  // Every one of these went bankrupt, collapsed or was put into administration.
  // A few names were bought and brought back, which is very F1.
  bust: {
    food: ['Parmalat', "Jamie's Italian", 'Little Chef', 'Planet Hollywood', "Bennigan's", "Chi-Chi's"],
    shops: [
      'Blockbuster', 'Woolworths', 'Toys “R” Us', 'BHS', 'Comet', 'Maplin', 'MFI', 'Tie Rack', 'JJB Sports',
      'Phones 4u', 'Circuit City', 'Borders', 'Tower Records', 'Wilko',
    ],
    tech: ['Commodore', 'Polaroid', 'Nortel', 'Jawbone', 'Pebble'],
    media: ['MoviePass', 'Gawker', 'Setanta Sports', 'ITV Digital'],
    money: ['FTX', 'Lehman Brothers', 'Northern Rock', 'Washington Mutual', 'Barings Bank', 'Wirecard', 'Mt. Gox'],
    travel: ['Pan Am', 'Thomas Cook', 'Monarch Airlines', 'Flybe', 'Swissair', 'DeLorean', 'MG Rover'],
    business: ['Enron', 'WorldCom', 'Carillion'],
  },

  // San Francisco counts. So do the ones that ended in court.
  valley: {
    food: ['Blue Bottle Coffee', 'Philz Coffee', 'Impossible Foods', 'Juicero'],
    tech: ['Nvidia', 'Intel', 'AMD', 'Hewlett-Packard', 'Logitech', 'GoPro', 'Fitbit', 'Roku'],
    ai: ['OpenAI', 'Anthropic', 'Perplexity', 'Databricks'],
    social: ['Discord', 'Nextdoor', 'Yelp', 'Quora', 'Craigslist', 'Patreon', 'Eventbrite'],
    media: ['Zynga', 'Electronic Arts'],
    shops: ['Allbirds', "Levi's", 'Gap', "Fry's Electronics", 'Stitch Fix'],
    money: ['Silicon Valley Bank', 'Sequoia Capital', 'Andreessen Horowitz', 'Robinhood', 'Intuit'],
    travel: ['Tesla', 'Waymo', 'Lyft'],
    health: ['Theranos', '23andMe'],
    business: ['Notion', 'Figma', 'Asana', 'Airtable', 'Evernote', 'Okta', 'Twilio'],
  },

  // Startups that went through Y Combinator, wherever they're from.
  yc: {
    tech: [
      'GitLab', 'Zapier', 'Webflow', 'Weebly', 'Heroku', 'Supabase', 'PostHog', 'Retool', 'Algolia',
      'PagerDuty', 'Fivetran', 'Mixpanel', 'Optimizely',
    ],
    media: ['Twitch', 'Substack', 'Scribd', 'The Athletic', 'Codecademy'],
    shops: ['Whatnot', 'Faire', 'Meesho', 'Honeylove', 'OpenSea'],
    money: ['Stripe', 'Brex', 'Razorpay', 'GoCardless', 'Groww', 'SmartAsset', 'CoinTracker'],
    travel: ['Cruise', 'Bird', 'Boom Supersonic'],
    science: ['Ginkgo Bioworks', 'Helion Energy', 'Rigetti Computing', 'Stoke Space', 'Gecko Robotics'],
    business: ['Deel', 'Gusto', 'Rippling', 'Lattice', 'BetterUp', 'Checkr', 'HelloSign'],
    delivery: ['Instacart', 'Rappi', 'Zepto', 'Flexport', 'ShipBob'],
  },
};

// Each brand is listed once above. Any that belong to a second or third region go here too.
const ALSO_FROM = {
  de: [
    'Haribo', 'Adidas', 'Lidl', 'Aldi', 'Birkenstock', 'Deutsche Bank', 'Allianz', 'Lufthansa', 'Trivago',
    'FlixBus', 'Bosch', 'Nivea', 'Kärcher', 'SAP', 'DHL',
  ],
  jp: ['Kikkoman', 'Sony', 'Nintendo', 'Canon', 'Epson', 'Panasonic', 'Casio', 'Uniqlo', '7-Eleven'],
  bust: [
    'Pets.com', 'Boo.com', 'Webvan', 'Napster', 'Excite', 'RadioShack', 'Bed Bath & Beyond', 'Dick Smith',
    'Silicon Valley Bank', 'WeWork',
  ],
  valley: [
    'Google', 'Apple', 'GitHub', 'Dropbox', 'Facebook', 'Instagram', 'WhatsApp', 'LinkedIn', 'Pinterest',
    'Reddit', 'Strava', 'Netflix', 'YouTube', 'Wikipedia', 'eBay', 'PayPal', 'Visa', 'Airbnb', 'Uber',
    'Salesforce', 'DocuSign', 'Slack', 'Zoom', 'Workday', 'SurveyMonkey', 'Adobe', 'Cisco', 'ServiceNow',
    'DoorDash',
  ],
  yc: ['Airbnb', 'Dropbox', 'Reddit', 'Coinbase', 'DoorDash'],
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

/** One flat list, which is easier to search: [{ id, name, regions, category }, ...] */
export const BRANDS = Object.entries(BRANDS_BY_REGION).flatMap(([region, categories]) =>
  Object.entries(categories).flatMap(([category, names]) =>
    names.map((name) => {
      const others = Object.keys(ALSO_FROM).filter((other) => ALSO_FROM[other].includes(name));
      return { id: slugify(name), name: name.replace(/'/g, '’'), regions: [region, ...others], category };
    }),
  ),
);

export const BRANDS_BY_ID = new Map(BRANDS.map((brand) => [brand.id, brand]));
