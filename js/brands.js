// Every sponsor the generator can use, grouped by where it's from and what it does.
//
// To add a brand, type it into the right list. To remove one, delete it.
// The generator uses the groups ("food", "money") to avoid putting two similar
// sponsors in the same name, because "KFC Barclays Canva" is funnier than
// "KFC Subway Pizza Hut". How often each group comes up is set in generator.js,
// so making a list longer doesn't make it more common.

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
    software: [
      'Salesforce', 'DocuSign', 'Slack', 'Zoom', 'SAP', 'Oracle', 'Workday', 'HubSpot', 'Zendesk',
      'Mailchimp', 'SurveyMonkey', 'Adobe', 'Cisco', 'IBM', 'ServiceNow', 'Squarespace', 'GoDaddy',
      'McAfee', 'NordVPN', 'Calendly',
    ],
    business: [
      'Accenture', 'Deloitte', 'KPMG', 'PwC', 'McKinsey', 'Capgemini', 'Gartner', 'Xerox', 'WeWork', 'Regus',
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
    business: ['LegalZoom', 'Cintas', 'Iron Mountain', 'ADP'],
    delivery: ['DoorDash', 'Grubhub', 'USPS'],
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
      'Compare the Market', 'GoCardless',
    ],
    travel: [
      'British Airways', 'Virgin', 'National Express', 'Premier Inn', 'Travelodge', 'easyJet',
      'National Rail',
    ],
    media: ['BBC', 'Radio Times', 'Auto Trader', 'Channel 4', 'Classic FM', 'Private Eye'],
    home: ['Fairy Liquid', 'Ronseal', 'Dulux', 'Andrex', 'British Gas', 'Thames Water', 'Blu Tack'],
    business: ['Capita', 'Rightmove', 'Serco', 'G4S', 'Rentokil', 'Pickfords'],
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
    home: ['Victa', 'Aeroguard', 'Esky', 'Hills Hoist'],
    websites: ['Airtasker', 'Hipages', 'Domain', 'REA Group', 'Seek'],
    software: ['MYOB', 'Xero'],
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
    software: ['TeamViewer', 'Personio', 'DATEV'],
    business: ['TÜV', 'Dekra', 'Thyssenkrupp'],
    delivery: ['Deutsche Post', 'Hermes', 'DB Schenker', 'Lieferando'],
  },

  // From countries in the EU, so nothing Swiss, Norwegian or British.
  eu: {
    food: [
      'Barilla', 'Lavazza', 'Ferrero Rocher', 'Kinder Bueno', 'Tic Tac', 'Aperol', 'San Pellegrino', 'Perrier',
      'Orangina', 'Danone', 'Bonne Maman', 'Bonduelle', 'Président', 'Heineken', 'Estrella Damm', 'Guinness',
      'Carlsberg', 'Kerrygold', 'Lurpak', 'Tayto', 'Lotus Biscoff', "Tony's Chocolonely", 'Telepizza',
    ],
    shops: [
      'Leroy Merlin', 'E.Leclerc', 'Intermarché', 'Auchan', 'Monoprix', 'Fnac', 'Sephora', 'El Corte Inglés',
      'Mercadona', 'Mango', 'Desigual', 'Flying Tiger', 'JYSK', 'HEMA', 'Albert Heijn', 'Colruyt', 'C&A',
      'Primark', 'Żabka', 'Vinted',
    ],
    toys: ['Panini', 'Miffy', 'The Smurfs', 'Moomin'],
    tech: ['Ericsson', 'Orange', 'Telefónica', 'Alcatel', 'Bang & Olufsen', 'Mistral AI', 'Doctolib'],
    media: ['Canal+', 'Rai', 'RTÉ', 'Arte', 'Euronews', 'Ubisoft', 'Deezer', 'Asterix'],
    money: [
      'BNP Paribas', 'Crédit Agricole', 'Société Générale', 'UniCredit', 'Intesa Sanpaolo', 'BBVA', 'Rabobank',
      'Generali', 'Nordea', 'bunq',
    ],
    travel: [
      'Aer Lingus', 'TAP Air Portugal', 'Iberia', 'Vueling', 'Wizz Air', 'Finnair', 'SNCF', 'Trenitalia',
      'Interrail', 'BlaBlaCar', 'Bolt', 'Ibis', 'Center Parcs', 'Vespa', 'Dacia', 'Škoda', 'Citroën',
    ],
    home: [
      'Bic Cristal', 'Tefal', 'Le Creuset', 'Smeg', "De'Longhi", 'Bialetti', 'Electrolux', 'Velux', 'Fiskars',
      "L'Oréal", 'Garnier', 'Moulinex',
    ],
    business: ['Randstad', 'Sodexo', 'Securitas', 'Kone', 'Veolia', 'Saint-Gobain'],
    delivery: ['PostNL', 'La Poste', 'Correos', 'Poste Italiane', 'An Post', 'InPost', 'Glovo', 'Thuisbezorgd'],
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
      'Konica Minolta', 'Seiko', 'Citizen', 'Mitsubishi Electric', 'NTT Docomo',
    ],
    media: [
      'Sega', 'Bandai Namco', 'Capcom', 'Konami', 'Square Enix', 'Tamagotchi', 'Hello Kitty',
      'Studio Ghibli', 'NHK',
    ],
    money: ['Nomura', 'SoftBank', 'JCB', 'Mizuho', 'Rakuten', 'PayPay'],
    travel: ['Japan Airlines', 'All Nippon Airways', 'Toyoko Inn', 'Kawasaki', 'Suzuki', 'Yamaha', 'Kubota'],
    home: ['TOTO', 'Zojirushi', 'Makita', 'YKK', 'Daikin', 'Shiseido', 'Pentel', 'Tombow'],
    business: ['Dentsu', 'Itochu'],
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

  // San Francisco counts. So do the ones that ended in court, and startups from
  // elsewhere that went through Y Combinator.
  valley: {
    food: ['Blue Bottle Coffee', 'Philz Coffee', 'Impossible Foods', 'Juicero'],
    tech: ['Nvidia', 'Intel', 'AMD', 'Hewlett-Packard', 'Logitech', 'GoPro', 'Fitbit', 'Roku'],
    ai: ['OpenAI', 'Anthropic', 'Perplexity', 'Databricks'],
    social: ['Discord', 'Nextdoor', 'Yelp', 'Quora', 'Craigslist', 'Patreon', 'Eventbrite'],
    media: ['Zynga', 'Electronic Arts', 'Twitch', 'Substack', 'Scribd'],
    shops: ['Allbirds', "Levi's", 'Gap', "Fry's Electronics", 'Stitch Fix', 'Honeylove', 'OpenSea'],
    money: ['Silicon Valley Bank', 'Sequoia Capital', 'Andreessen Horowitz', 'Robinhood', 'Intuit', 'Stripe', 'Brex'],
    travel: ['Tesla', 'Waymo', 'Lyft', 'Cruise', 'Bird', 'Boom Supersonic'],
    science: ['Theranos', '23andMe', 'Ginkgo Bioworks', 'Gecko Robotics'],
    software: [
      'Notion', 'Figma', 'Asana', 'Airtable', 'Evernote', 'Okta', 'Twilio', 'GitLab', 'Zapier', 'Weebly',
      'Heroku', 'PostHog', 'PagerDuty', 'Deel', 'Gusto', 'Rippling', 'BetterUp',
    ],
    delivery: ['Instacart', 'Flexport', 'ShipBob'],
  },

  // Never picked for a new name. They're only here so old links that include them still work.
  retired: {
    software: [
      'Webflow', 'Supabase', 'Retool', 'Algolia', 'Fivetran', 'Mixpanel', 'Optimizely', 'Lattice', 'Checkr',
      'HelloSign',
    ],
    media: ['The Athletic', 'Codecademy'],
    shops: ['Whatnot', 'Faire', 'Meesho'],
    money: ['Razorpay', 'Groww', 'SmartAsset', 'CoinTracker'],
    science: ['Helion Energy', 'Rigetti Computing', 'Stoke Space'],
    delivery: ['Rappi', 'Zepto'],
  },
};

// Each brand is listed once above. Any that belong to a second or third region go here too.
const ALSO_FROM = {
  de: [
    'Haribo', 'Adidas', 'Lidl', 'Aldi', 'Birkenstock', 'Deutsche Bank', 'Allianz', 'Lufthansa', 'Trivago',
    'FlixBus', 'Bosch', 'Nivea', 'Kärcher', 'SAP', 'DHL',
  ],
  eu: [
    'Haribo', 'Nutella', 'Babybel', 'Chupa Chups', 'Philips', 'Nokia', 'TomTom', 'Spotify', 'Eurosport', 'Adidas',
    'IKEA', 'Lidl', 'Aldi', 'H&M', 'Zara', 'Decathlon', 'LEGO', 'Birkenstock', 'Spar', 'Carrefour', 'Klarna',
    'Santander', 'Deutsche Bank', 'Allianz', 'AXA', 'ING', 'Ryanair', 'Lufthansa', 'KLM', 'Booking.com', 'Trivago',
    'Europcar', 'Eurostar', 'FlixBus', 'Bosch', 'Nivea', 'Kärcher', 'SAP', 'Capgemini', 'DHL', 'DPD', 'Maersk',
    'Ritter Sport', 'Dr. Oetker', 'Jägermeister', 'Playmobil', 'Ravensburger', 'Zalando', 'MediaMarkt',
    'Deutsche Bahn', 'Miele', 'TÜV', 'Parmalat',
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
    'DoorDash', 'Coinbase',
  ],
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
