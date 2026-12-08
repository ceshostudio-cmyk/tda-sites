// One file per agent. Everything the site says comes from here.
// Rule: only real, verifiable facts. Leave a field empty ('' or []) and the
// section that uses it disappears instead of showing a guess.
//
// This copy is filled with Joyce Lin Group's real content as the example.

export default {
  site: {
    url: 'https://joycelingroup.com',
    title: 'Irvine Real Estate Agents | Joyce Lin Group',
    description: 'Irvine and Orange County real estate team. Find out what your home is worth, match with a neighborhood, and search homes for sale.',
  },

  // Colors and fonts. Swap these per agent; the layout stays the same.
  theme: {
    ink: '#1D2A33',      // text, dark sections
    accent: '#2F6B5E',   // buttons, links, progress
    accentInk: '#FFFFFF', // text on accent
    sun: '#E8B04B',      // small highlights (lead score, selected answers)
    fog: '#EEF1F0',      // tinted section background
    line: '#CBD3D1',
    muted: '#4E5D63',
    displayFont: 'Bricolage Grotesque',
    displayAxes: 'opsz,wght@12..96,500..700', // Google Fonts axes for the display font
    bodyFont: 'Source Sans 3',
  },

  agent: {
    name: 'Joyce Lin Group',
    shortName: 'Joyce',               // used in sentences: "Joyce will text you"
    voice: 'we',                      // 'we' for teams, 'I' for solo agents
    city: 'Irvine',
    region: 'Orange County',
    phone: '714.904.6660',
    phoneE164: '+17149046660',
    textOk: true,                     // shows "Text us" buttons
    email: 'JoyceLinGroup@Gmail.com',
    dre: '01700768',
    brokerage: 'Coldwell Banker Platinum Properties',
    office: '3500 Barranca Pkwy, Suite 100, Irvine, CA 92606',
    photo: '/img/agent.jpg',
    photoAlt: 'Joyce Lin, Managing Partner',
    bookingUrl: '',                   // Calendly or similar; empty = phone call
    // Agent names or IDs exactly as they appear in CRMLS. Powers "Recently sold".
    mlsAgents: ['Joyce Lin'],
    languages: 'Joyce is fluent in Mandarin. 我們提供中文服務。',
    // Choices for "Preferred language" on the quiz contact step. One or none = field hidden.
    leadLanguages: ['English', 'Mandarin'],
    // Who gets an email for every HOT lead. Empty = the main email above.
    notifyEmails: [],
  },

  hero: {
    headline: 'The extra mile in Irvine real estate.',
    sub: 'A Coldwell Banker team in Irvine helping buyers, sellers and investors across Orange County and Southern California, with 20+ years of combined experience.',
  },

  // Homepage sections under the hero, in order. Remove one to hide it.
  // Options: paths, search, plan, hoods, sold, reviews, about, report, faq
  sections: ['paths', 'search', 'plan', 'hoods', 'sold', 'reviews', 'about', 'report', 'faq'],

  // Proof above the fold. Each needs a source.
  proof: [
    { value: '$75.36M', label: '2025 sales volume', source: 'RealTrends' },
    { value: '57', label: 'transaction sides in 2025', source: 'RealTrends' },
    { value: '5.0', label: 'average from 25 Yelp reviews', source: 'Yelp' },
  ],

  // The selling plan, in order. Shown on the homepage and the Sell page.
  sellPlan: {
    title: 'Four things decide how your home sells.',
    intro: "We start every listing with the same strategy, so you know what we're doing and why it matters to buyers.",
    steps: [
      { title: 'Price', body: 'Getting it right the first time brings solid offers without scaring buyers away.' },
      { title: 'Condition', body: 'From a new roof to fresh paint, the right improvements can go a long way.' },
      { title: 'Presentation', body: 'Staging, photography and targeted marketing help the right buyers find your home.' },
      { title: 'Location', body: "You can't move your house, but we can show buyers what its neighborhood, schools and transportation offer." },
    ],
  },

  services: ['Buyer representation', 'Listing and selling', 'Short sales', 'Staging', 'Property management'],

  about: {
    title: 'A team with experience well beyond the sale.',
    body: "Joyce's background spans executive management, operations, finance, marketing and sales, along with property and asset management. Clients get that broader perspective whether they're buying a first home, selling or growing a portfolio.",
    people: [
      { name: 'Joyce Lin', role: 'Managing Partner', note: 'English, Mandarin' },
      { name: 'Sarah Lin', role: 'Managing Partner' },
      { name: 'Eunice Lin', role: 'Managing Partner' },
    ],
    recognition: [
      'Coldwell Banker International Award Designation, 2024',
      'Multiple Hall of Fame and Sapphire Medallion awards',
      "President's Club member",
    ],
  },

  reviews: [
    { quote: 'Joyce is awesome!! She truly cares about her clients and goes above and beyond to help.', who: 'Willa Z.', source: 'Yelp' },
    { quote: 'In challenging market conditions Joyce was instrumental in helping us buy our new home.', who: 'Pauline L.', source: 'Yelp' },
    { quote: "Joyce's ability to listen and truly understand our needs led us to homes we hadn't even considered.", who: '', source: 'Zillow' },
    { quote: "We've worked with Joyce Lin and the Joyce Lin Group multiple times, and every experience has been outstanding.", who: '', source: 'Yelp' },
    { quote: 'Joyce and her team Kevin and Sarah helped us buy our first home.', who: '', source: 'Yelp' },
  ],
  reviewsLink: { label: 'Read our Zillow reviews', url: 'https://www.zillow.com/profile/JOYCE-LIN-GROUP/#reviews' },

  // City filter for home search. Value = ZIP codes.
  searchAreas: [
    { name: 'Irvine', zips: ['92602', '92603', '92604', '92606', '92612', '92614', '92617', '92618', '92620'] },
    { name: 'Lake Forest', zips: ['92610', '92630'] },
    { name: 'Tustin', zips: ['92780', '92782'] },
    { name: 'Orange', zips: ['92865', '92866', '92867', '92868', '92869'] },
    { name: 'Santa Ana', zips: ['92701', '92703', '92704', '92705', '92706', '92707'] },
    { name: 'Ontario', zips: ['91761', '91762', '91764'] },
    { name: 'Eastvale', zips: ['92880'] },
  ],

  // Neighborhood guides. Each becomes /neighborhoods/<slug>/.
  // `match` drives the "Which neighborhood fits you?" quiz:
  //   tags: schools | newer | outdoors | value
  //   area: irvine | south-oc | inland
  neighborhoods: [
    {
      slug: 'woodbury', name: 'Woodbury', city: 'Irvine', zips: ['92620'],
      summary: 'An Irvine village built around a 30-acre community park and Woodbury Town Center.',
      medianPrice: 1516000, medianNote: 'Combined Woodbury and Stonegate median on Homes.com.',
      agentSales: '26', agentSalesNote: 'Combined for Woodbury and Stonegate on Homes.com.',
      district: 'Irvine Unified School District',
      schools: [['Woodbury Elementary', 'K-6', '10/10'], ['Jeffrey Trail Middle', '7-8', '9/10'], ['Portola High', '9-12', '10/10']],
      schoolsNote: 'Schools from Redfin and GreatSchools.',
      hoa: 'About $235 a month in one recent condo listing, combining $140 master dues with $95 sub-association dues. Some homes also carry Mello-Roos.',
      amenities: 'Woodbury Community Park with tennis and a playground, community pools and spas, and the Jeffrey Open Space Trail.',
      match: { tags: ['schools', 'outdoors'], area: 'irvine' },
    },
    {
      slug: 'stonegate', name: 'Stonegate', city: 'Irvine', zips: ['92620'],
      summary: 'A park-filled Irvine village next to Woodbury, with shared resident amenities and access to the Jeffrey Open Space Trail.',
      medianPrice: 1516000, medianNote: 'Combined Woodbury and Stonegate median on Homes.com.',
      agentSales: '26', agentSalesNote: 'Combined for Woodbury and Stonegate on Homes.com.',
      district: 'Irvine Unified School District',
      schools: [['Stonegate Elementary', 'K-6', '9-10/10'], ['Sierra Vista Middle', '7-8', 'Not confirmed'], ['Northwood High', '9-12', 'Not confirmed']],
      schoolsNote: "School assignments from one recent listing. Stonegate Elementary's rating shows as 9 or 10 depending on the source.",
      hoa: 'About $152 a month in one recent single-family listing.',
      amenities: 'Stonegate Park with tennis and grills, Egret Park with a pool and basketball, plus clubhouse, spa and trail access for residents.',
      match: { tags: ['outdoors'], area: 'irvine' },
    },
    {
      slug: 'portola-springs', name: 'Portola Springs', city: 'Irvine', zips: ['92618'],
      summary: 'A newer Irvine village with nine parks linked by footpaths and bikeways.',
      medianPrice: 1876356, medianNote: 'Homes.com.',
      agentSales: '10', agentSalesNote: 'Homes.com.',
      district: 'Irvine Unified School District',
      schools: [['Portola Springs Elementary', 'K-6', '10/10'], ['Jeffrey Trail Middle', '7-8', '9/10'], ['Portola High', '9-12', '10/10']],
      schoolsNote: 'Data from Homes.com, Redfin and GreatSchools.',
      hoa: 'About $150 to $400 a month. Some homes also carry Mello-Roos.',
      amenities: 'A 32-acre community park with pickleball, soccer fields and a playground, neighborhood pools, and nearby Limestone Canyon Nature Preserve.',
      match: { tags: ['schools', 'newer', 'outdoors'], area: 'irvine' },
    },
    {
      slug: 'lake-forest', name: 'Lake Forest', city: 'Lake Forest', zips: ['92630', '92610'],
      summary: 'A South Orange County city with more than 30 parks and a wide mix of homes, from established tracts to Baker Ranch.',
      medianPrice: 1265000, medianNote: 'Homes.com.',
      agentSales: '17', agentSalesNote: 'Homes.com.',
      district: 'Saddleback Valley Unified School District',
      schools: [['Foothill Ranch Elementary', 'K-6', '9/10'], ['Serrano Intermediate', '7-8', '6/10'], ['El Toro High', '9-12', '8/10']],
      schoolsNote: 'Schools shown are for Baker Ranch, and other areas differ. Some border areas fall under Capistrano Unified. Data from Homes.com.',
      hoa: 'Varies widely. Some homes have no HOA, while one Baker Ranch condo listed $415 a month across two associations.',
      amenities: 'Whiting Ranch Wilderness Park with 17 miles of trails, the 86-acre Lake Forest Sports Park, and Serrano Creek Park.',
      match: { tags: ['outdoors', 'value'], area: 'south-oc' },
    },
    {
      slug: 'ontario-ranch', name: 'Ontario Ranch', city: 'Ontario', zips: ['91762'],
      summary: "One of the region's largest planned communities, with newer homes and resort-style amenities in New Haven.",
      medianPrice: 625710, medianNote: 'Homes.com.',
      agentSales: '10', agentSalesNote: 'Homes.com.',
      district: 'Chaffey Joint Union High School District',
      schools: [['Ranch View Elementary', 'K-6', '7/10'], ['Grace Yokley Middle', '7-8', '6/10'], ['Colony High', '9-12', '5/10']],
      schoolsNote: 'School assignments differ across Ontario Ranch, and elementary and middle schools may fall under other districts. Data from Homes.com and recent listings.',
      hoa: 'About $195 a month in recent New Haven listings.',
      amenities: 'New Haven lists five pools, four clubhouses, a splash pad, a dog park and pickleball courts for residents.',
      match: { tags: ['newer', 'value'], area: 'inland' },
    },
  ],
  neighborhoodsUpdated: 'November 2026',

  // Answer choices for the neighborhood quiz. Set budget bands to fit the market.
  matchBudgets: [
    { label: 'Under $800K', min: 0, max: 800000 },
    { label: '$800K to $1.3M', min: 800000, max: 1300000 },
    { label: '$1.3M to $1.8M', min: 1300000, max: 1800000 },
    { label: '$1.8M and up', min: 1800000, max: Infinity },
  ],
  matchAreas: [
    { key: 'irvine', label: 'Irvine' },
    { key: 'south-oc', label: 'South Orange County' },
    { key: 'inland', label: 'Open to the Inland Empire' },
  ],

  // Seller questions for the Sell page. Real answers only.
  sellerFaq: [
    { q: 'How do I find out what my home is worth?', a: 'Take the home check on this site or call 714.904.6660. The team looks at price, condition, presentation and location when advising you on a selling strategy.' },
    { q: 'What services does the team offer sellers?', a: 'Listing and selling, staging, short sales and property management, plus buyer representation if you are buying your next home at the same time.' },
    { q: 'How many homes has Joyce Lin Group sold?', a: 'RealTrends verified 57 transaction sides and $75.36M in volume for the team in 2025. Its Zillow profile lists 376 past sales.' },
  ],

  // General FAQ on the homepage.
  faq: [
    { q: 'Who is Joyce Lin Group?', a: 'Joyce Lin Group is a real estate team with Coldwell Banker Platinum Properties in Irvine, California. Managing partners Joyce Lin, Sarah Lin and Eunice Lin bring 20+ years of combined experience to buyers, sellers and investors.' },
    { q: 'What areas does Joyce Lin Group serve?', a: 'The team focuses on Irvine, including Woodbury, Stonegate and Portola Springs. It also serves Lake Forest, Tustin, North Tustin, Orange, Santa Ana, Yorba Linda, Ontario, Ontario Ranch and Eastvale.' },
    { q: 'Is there a Mandarin-speaking real estate agent on the team?', a: 'Yes. Joyce Lin is fluent in Mandarin and works with Chinese-speaking buyers, sellers and investors.' },
    { q: 'What should I do before buying a home?', a: 'Talk with a lender about prequalification first so you understand how much you can borrow. Then plan for your down payment, loan terms and closing costs.' },
  ],

  // Monthly email. Only turn on if someone will actually send it.
  marketReport: {
    enabled: true,
    title: 'The Irvine market, once a month',
    body: 'What sold near you, for how much, and what it means for your home. Unsubscribe anytime.',
  },
};
