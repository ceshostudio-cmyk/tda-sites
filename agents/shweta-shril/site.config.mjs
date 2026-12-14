// Shweta & Shril Sell OC. Only real, sourced facts; empty fields hide their section.

export default {
  site: {
    url: 'https://www.shwetasellsoc.com',
    title: 'Irvine and Orange County Realtors | Shweta & Shril Sell OC',
    description: 'Shweta Khajanchi and Shril Panchigar help buyers and sellers across Irvine and Orange County. Find out what your home is worth, match with a neighborhood, and search homes for sale.',
  },

  theme: {
    ink: '#2B1A20',
    accent: '#7A1F35',      // burgundy
    accentInk: '#FFFFFF',
    sun: '#F2C6A8',         // highlight on dark backgrounds
    fog: '#F7F1F2',
    line: '#E3D5D9',
    muted: '#5E4B51',
    displayFont: 'Newsreader',
    displayAxes: 'opsz,wght@6..72,500..700',
    bodyFont: 'Figtree',
    bodyAxes: 'ital,wght@0,400;0,600;1,400',
  },

  agent: {
    name: 'Shweta & Shril Sell OC',
    shortName: 'Shweta',
    voice: 'we',
    city: 'Irvine',
    region: 'Orange County',
    phone: '(949) 431-6892',
    phoneE164: '+19494316892',
    textOk: true,                   // confirmed with Shweta, Dec 2026
    email: 'shwetarealtor@gmail.com',
    dre: '',                        // team site: each agent's number is listed under about.people
    brokerage: 'Coldwell Banker Platinum Properties',
    office: '3500 Barranca Pkwy #100, Irvine, CA 92606',
    photo: '',                      // the team photos below are used instead
    photoAlt: '',
    bookingUrl: '',
    mlsAgents: ['Shweta Khajanchi', 'Shril Panchigar'], // confirm against CRMLS
    languages: 'We work in English, Hindi, Gujarati, Urdu and Spanish.',
    // Choices for "Preferred language" on the quiz contact step. One or none = field hidden.
    leadLanguages: ['English', 'Hindi', 'Gujarati', 'Urdu', 'Spanish'],
    // Who gets an email for every HOT lead. Add Shril's email once we have it.
    notifyEmails: ['shwetarealtor@gmail.com', 'realtorshril@gmail.com'],
  },

  hero: {
    headline: 'Orange County homes, sold with a plan.',
    sub: 'Shweta Khajanchi and Shril Panchigar help buyers and sellers across Irvine and Orange County, with nearly a decade of local experience and clear, data-driven advice.',
  },

  // Homepage sections under the hero, in order. Remove one to hide it.
  // Options: paths, search, plan, hoods, sold, reviews, about, report, faq
  // Seller-first: the plan and proof of sales come right after the hero.
  sections: ['plan', 'sold', 'reviews', 'paths', 'search', 'hoods', 'about', 'report', 'faq'],

  proof: [
    { value: '65', label: 'homes sold', source: 'Zillow' },
    { value: '$1.3M', label: 'average sale price', source: 'Zillow' },
    { value: '5.0', label: 'rating from 90 Zillow reviews', source: 'Zillow' },
  ],

  sellPlan: {
    title: 'How we sell your home.',
    intro: 'Every listing gets the same plan: a price backed by real sales, a home that shows well, and marketing that reaches buyers where they look.',
    steps: [
      { title: 'Price', body: 'A list price built from recent comparable sales, so you get strong offers without sitting on the market.' },
      { title: 'Presentation', body: 'Professional presentation that shows the home at its best online and in person.' },
      { title: 'Marketing', body: 'Digital advertising plus Instagram and Facebook exposure to put the home in front of active buyers.' },
      { title: 'Negotiation', body: 'Offer review and negotiation through escrow, with straight answers at every step.' },
    ],
  },

  services: ['Buyer representation', 'Listing and marketing', 'Negotiation', 'Relocation', 'Downsizing', 'First-time buyers', 'Luxury homes', 'International buyers and sellers'],

  about: {
    title: 'Two agents, one team.',
    body: 'Shweta is known for clear communication, local market knowledge and realistic expectations, and much of her business comes from repeat clients and referrals. Shril works with first-time buyers, growing families, downsizers and sellers, focusing on lifestyle fit and long-term financial security.',
    people: [
      { name: 'Shweta Khajanchi', role: 'Realtor', dre: '02014913', note: 'English, Hindi', phone: '(949) 431-6892', photo: '/img/shweta.jpg' },
      { name: 'Shril Panchigar', role: 'Realtor', dre: '02282533', note: 'English, Hindi, Gujarati, Urdu, Spanish', phone: '(949) 393-9816', photo: '/img/shril.jpg' },
    ],
    recognition: [],
  },

  // First lines of real Zillow reviews.
  reviews: [
    { quote: 'I worked with Shweta for a second time in the sale of a home in Irvine.', who: 'Justin A., sold in West Park, Irvine', source: 'Zillow' },
    { quote: 'We were thoroughly impressed with Shweta during our recent house sale this summer in Irvine!', who: 'Sold in Great Park, Irvine', source: 'Zillow' },
    { quote: 'Our experience with Shweta as our buyer’s agent for our first home purchase in Irvine was absolutely wonderful.', who: 'Bought in Northwood Point, Irvine', source: 'Zillow' },
    { quote: 'Shweta was very responsive and really easy to work with that made the buying process so easy for us.', who: 'Bought in Rancho Santa Margarita', source: 'Zillow' },
    { quote: 'We worked with Shweta Khajanchi to purchase a home for our temple priest, and the experience was outstanding.', who: 'Bought in Lake Forest', source: 'Zillow' },
  ],
  reviewsLink: { label: 'Read all 90 reviews on Zillow', url: 'https://www.zillow.com/profile/ShwetaRealtor' },

  searchAreas: [
    { name: 'Irvine', zips: ['92602', '92603', '92604', '92606', '92612', '92614', '92617', '92618', '92620'] },
    { name: 'Aliso Viejo', zips: ['92656'] },
    { name: 'Lake Forest', zips: ['92610', '92630'] },
    { name: 'Mission Viejo', zips: ['92691', '92692'] },
    { name: 'Rancho Santa Margarita', zips: ['92688'] },
    { name: 'Laguna Niguel', zips: ['92677'] },
    { name: 'Tustin', zips: ['92780', '92782'] },
    { name: 'Newport Beach', zips: ['92660', '92661', '92662', '92663'] },
  ],

  neighborhoods: [
    {
      slug: 'great-park', name: 'Great Park', city: 'Irvine', zips: ['92618'],
      summary: 'Irvine’s newest neighborhoods, built around the Orange County Great Park.',
      medianPrice: 1419602, medianNote: 'Redfin, September 2026, all home types.',
      agentSales: '', agentSalesNote: '',
      district: 'Irvine Unified School District',
      schools: [['Beacon Park School', 'K-8', '10/10'], ['Portola High', '9-12', '10/10']],
      schoolsNote: 'Ratings from GreatSchools. Assignments vary by tract.',
      hoa: 'Homes here carry Mello-Roos special taxes on top of HOA dues. Amounts vary by tract and year built, so check each listing’s tax bill.',
      amenities: 'The Orange County Great Park, with its sports complex and open space, sits next to the neighborhoods.',
      match: { tags: ['schools', 'newer'], area: 'irvine' },
    },
    {
      slug: 'mission-viejo', name: 'Mission Viejo', city: 'Mission Viejo', zips: ['92691', '92692'],
      summary: 'An established South County city built around a private lake, with highly rated high schools.',
      medianPrice: 1224417, medianNote: 'Redfin, September 2026, all home types.',
      agentSales: '', agentSalesNote: '',
      district: 'Saddleback Valley Unified and Capistrano Unified, depending on the street',
      schools: [['Mission Viejo High', '9-12', '10/10'], ['Trabuco Hills High', '9-12', '10/10'], ['Capistrano Valley High', '9-12', '9/10']],
      schoolsNote: 'Ratings from GreatSchools via Homes.com.',
      hoa: 'Most homes belong to an HOA, and homeowners in the Mission Viejo planned community can join the Lake Mission Viejo Association for lake access.',
      amenities: 'Lake Mission Viejo, about 125 acres, has two member beaches, swimming, boat rentals, fishing and summer concerts.',
      match: { tags: ['schools', 'outdoors'], area: 'south-oc' },
    },
    {
      slug: 'aliso-viejo', name: 'Aliso Viejo', city: 'Aliso Viejo', zips: ['92656'],
      summary: 'A master-planned South County city with condos, townhomes and single-family homes, next to Aliso and Wood Canyons Wilderness Park.',
      medianPrice: 940000, medianNote: 'Redfin, August 2026, all home types.',
      agentSales: '', agentSalesNote: '',
      district: 'Capistrano Unified School District',
      schools: [['Aliso Niguel High', '9-12', '10/10']],
      schoolsNote: 'Rating from GreatSchools.',
      hoa: 'HOA structures and dues vary widely across Aliso Viejo’s communities. Ask for the CC&Rs, budget and reserve study before you buy.',
      amenities: 'Aliso and Wood Canyons Wilderness Park borders the city, with trails for hiking and mountain biking.',
      match: { tags: ['outdoors', 'value'], area: 'south-oc' },
    },
    {
      slug: 'lake-forest', name: 'Lake Forest', city: 'Lake Forest', zips: ['92630', '92610'],
      summary: 'A South Orange County city with more than 30 parks and a wide mix of homes, from established tracts to Baker Ranch.',
      medianPrice: 1201428, medianNote: 'Redfin, page updated September 2026.',
      agentSales: '', agentSalesNote: '',
      district: 'Saddleback Valley Unified School District',
      schools: [['Foothill Ranch Elementary', 'K-6', '9/10'], ['Serrano Intermediate', '7-8', '6/10'], ['El Toro High', '9-12', '8/10']],
      schoolsNote: 'Schools shown are for Baker Ranch, and other areas differ. Some border areas fall under Capistrano Unified.',
      hoa: 'Varies widely. Some homes have no HOA, while one Baker Ranch condo listed $415 a month across two associations.',
      amenities: 'Whiting Ranch Wilderness Park with 17 miles of trails, the 86-acre Lake Forest Sports Park, and Serrano Creek Park.',
      match: { tags: ['outdoors', 'value'], area: 'south-oc' },
    },
  ],
  neighborhoodsUpdated: 'November 2026',

  matchBudgets: [
    { label: 'Under $1M', min: 0, max: 1000000 },
    { label: '$1M to $1.3M', min: 1000000, max: 1300000 },
    { label: '$1.3M to $1.6M', min: 1300000, max: 1600000 },
    { label: '$1.6M and up', min: 1600000, max: Infinity },
  ],
  matchAreas: [
    { key: 'irvine', label: 'Irvine' },
    { key: 'south-oc', label: 'South Orange County' },
  ],

  sellerFaq: [
    { q: 'How do I find out what my home is worth?', a: 'Take the home check on this site or call (949) 431-6892. We compare your home with recent sales nearby and walk through it with you before setting a price.' },
    { q: 'How do you market a home?', a: 'Professional presentation, digital advertising and Instagram and Facebook exposure, then negotiation through escrow.' },
    { q: 'How many homes has the team sold?', a: 'Zillow lists 65 sales for the team, ranging from $705K to $2.9M with an average of $1.3M.' },
  ],

  faq: [
    { q: 'Who are Shweta & Shril Sell OC?', a: 'Shweta Khajanchi and Shril Panchigar are Realtors with Coldwell Banker Platinum Properties in Irvine. They help buyers and sellers across Irvine and Orange County.' },
    { q: 'What areas do you serve?', a: 'Irvine and Orange County, including Aliso Viejo, Lake Forest, Mission Viejo, Rancho Santa Margarita, Laguna Niguel, Tustin, Newport Beach and nearby cities.' },
    { q: 'What languages do you speak?', a: 'English and Hindi, and Shril also speaks Gujarati, Urdu and Spanish.' },
    { q: 'Do you work with first-time buyers?', a: 'Yes. We help first-time buyers through financing, offers, inspections, escrow and closing.' },
  ],

  marketReport: {
    enabled: false, // turn on once someone will send it monthly
    title: 'The Orange County market, once a month',
    body: 'What sold near you, for how much, and what it means for your home. Unsubscribe anytime.',
  },
};
