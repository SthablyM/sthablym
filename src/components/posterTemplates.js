export const posterTemplates = [
  {
    id: 'beauty',
    name: 'Beauty & Portfolio',
    description: 'For nail technicians, salons, hairdressers and beauty businesses.',
    category: 'Beauty & Salon',
    fields: [
      { name: 'title', label: 'Business Name', defaultValue: 'BEAUTY STUDIO' },
      { name: 'tagline', label: 'Main Heading', defaultValue: 'BEAUTY THAT SPEAKS FOR ITSELF' },
      { name: 'activities', label: 'Services', defaultValue: 'NAILS · HAIR · BEAUTY' },
      { name: 'date', label: 'Promotion', defaultValue: 'Special Offers Available' },
      { name: 'time', label: 'Booking Information', defaultValue: 'Book Your Appointment' },
      { name: 'venue', label: 'Contact Details', defaultValue: 'Contact us to book' }
    ],
    layout: 'portfolio',
    backgroundColor: '#FFF5F8',
    titleColor: '#9B456B'
  },
  {
    id: 'food',
    name: 'Food & Catering',
    description: 'For restaurants, caterers, bakeries and food businesses.',
    category: 'Food & Catering',
    fields: [
      { name: 'title', label: 'Business Name', defaultValue: 'TASTY BITES' },
      { name: 'tagline', label: 'Main Heading', defaultValue: 'FRESH FOOD, GREAT TASTE!' },
      { name: 'activities', label: 'Menu or Speciality', defaultValue: 'MEALS · PLATTERS · CATERING' },
      { name: 'date', label: 'Special Offer', defaultValue: 'Specials Available' },
      { name: 'time', label: 'Ordering Information', defaultValue: 'Order Today' },
      { name: 'venue', label: 'Contact Details', defaultValue: 'Contact us to order' }
    ],
    layout: 'food',
    backgroundColor: '#FFF8EB',
    titleColor: '#9A451F'
  },
  {
    id: 'services',
    name: 'Services & Promotions',
    description: 'For garages, car washes, cleaning, plumbing and other services.',
    category: 'Business Services',
    fields: [
      { name: 'title', label: 'Business Name', defaultValue: 'YOUR BUSINESS NAME' },
      { name: 'tagline', label: 'Main Heading', defaultValue: 'QUALITY SERVICE YOU CAN TRUST' },
      { name: 'activities', label: 'Services Offered', defaultValue: 'PROFESSIONAL · RELIABLE · AFFORDABLE' },
      { name: 'date', label: 'Promotion', defaultValue: 'Ask About Our Specials' },
      { name: 'time', label: 'Availability', defaultValue: 'Bookings Welcome' },
      { name: 'venue', label: 'Contact Details', defaultValue: 'Call or WhatsApp us' }
    ],
    layout: 'services',
    backgroundColor: '#F1F5FA',
    titleColor: '#203B60'
  },
  {
    id: 'fashion',
    name: 'Fashion & Products',
    description: 'For boutiques, clothing brands, retailers and product promotions.',
    category: 'Fashion & Clothing',
    fields: [
      { name: 'title', label: 'Brand Name', defaultValue: 'YOUR BRAND' },
      { name: 'tagline', label: 'Collection or Heading', defaultValue: 'DISCOVER YOUR STYLE' },
      { name: 'activities', label: 'Product Categories', defaultValue: 'NEW ARRIVALS · COLLECTIONS' },
      { name: 'date', label: 'Promotion', defaultValue: 'Shop the Latest Collection' },
      { name: 'time', label: 'Ordering Information', defaultValue: 'Shop Today' },
      { name: 'venue', label: 'Contact or Website', defaultValue: 'Contact us to order' }
    ],
    layout: 'fashion',
    backgroundColor: '#F7F3EF',
    titleColor: '#272727'
  },
  {
    id: 'events',
    name: 'Events & Celebrations',
    description: 'For birthdays, weddings, festivals, church and school events.',
    category: 'Events & Decorations',
    fields: [
      { name: 'title', label: 'Event Name', defaultValue: 'KIDS FESTIVAL' },
      { name: 'tagline', label: 'Event Heading', defaultValue: 'A DAY FULL OF FUN!' },
      { name: 'activities', label: 'Activities', defaultValue: 'GAMES · MUSIC · TREATS' },
      { name: 'date', label: 'Event Date', defaultValue: 'Coming soon' },
      { name: 'time', label: 'Event Time', defaultValue: 'Coming soon' },
      { name: 'venue', label: 'Venue', defaultValue: 'Venue to be announced' }
    ],
    layout: 'event',
    backgroundColor: '#FFF9EC',
    titleColor: '#25345B'
  },
  {
    id: 'corporate',
    name: 'Business & Corporate',
    description: 'For company profiles, professional announcements and corporate promotions.',
    category: 'Business & Corporate',
    fields: [
      { name: 'title', label: 'Company Name', defaultValue: 'YOUR COMPANY' },
      { name: 'tagline', label: 'Main Heading', defaultValue: 'PROFESSIONAL BUSINESS SOLUTIONS' },
      { name: 'activities', label: 'Services', defaultValue: 'QUALITY · TRUST · EXCELLENCE' },
      { name: 'date', label: 'Announcement', defaultValue: 'Discover Our Services' },
      { name: 'time', label: 'Availability', defaultValue: 'Contact Us Today' },
      { name: 'venue', label: 'Contact Details', defaultValue: 'Get in touch with our team' }
    ],
    layout: 'corporate',
    backgroundColor: '#F3F6FA',
    titleColor: '#17243A'
  },
  {
    id: 'split',
    name: 'Split Layout',
    description: 'A modern two-panel design with an image on one side and information on the other.',
    category: 'Business & Promotions',
    fields: [
      { name: 'title', label: 'Business or Event Name', defaultValue: 'YOUR BRAND NAME' },
      { name: 'tagline', label: 'Main Heading', defaultValue: 'MAKE A STATEMENT' },
      { name: 'activities', label: 'Services or Highlights', defaultValue: 'QUALITY · STYLE · EXCELLENCE' },
      { name: 'date', label: 'Promotion or Date', defaultValue: 'Discover More' },
      { name: 'time', label: 'Booking or Contact Information', defaultValue: 'Contact Us Today' },
      { name: 'venue', label: 'Additional Details', defaultValue: 'Get in touch with us' }
    ],
    layout: 'split',
    backgroundColor: '#F3F6FA',
    titleColor: '#17243A'
  }
]

export const getPosterTemplate = (templateId) => {
  return posterTemplates.find(template => template.id === templateId) ||
    posterTemplates.find(template => template.id === 'events')
}
