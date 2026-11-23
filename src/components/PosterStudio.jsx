import './PosterStudio.css'
import { useState } from 'react'

const categories = [
  'All designs',
  'Beauty & Salon',
  'Food & Catering',
  'Events & Decorations',
  'Fashion & Clothing',
  'Retail & Online Stores'
]


const designs = [
  {
    id: 1,
    number: '01',
    title: 'Beauty Promotion',
    category: 'Beauty & Salon',
    description: 'Promote salon treatments, beauty services and special offers.'
  },
  {
    id: 2,
    number: '02',
    title: 'Salon Price List',
    category: 'Beauty & Salon',
    description: 'Display your beauty services and prices professionally.'
  },
  {
    id: 3,
    number: '03',
    title: 'Catering Promotion',
    category: 'Food & Catering',
    description: 'Advertise catering services, platters and food specials.'
  },
  {
    id: 4,
    number: '04',
    title: 'Kids Festival',
    category: 'Events & Decorations',
    description: 'A colourful, playful flyer for children’s festivals and family fun days.'
  },
  {
    id: 5,
    number: '05',
    title: 'Fashion Promotion',
    category: 'Fashion & Clothing',
    description: 'Promote clothing collections, sales and new arrivals.'
  },
  {
    id: 6,
    number: '06',
    title: 'Online Store Promotion',
    category: 'Retail & Online Stores',
    description: 'Showcase products and special offers for online shoppers.'
  },
  {
    id: 7,
    number: '07',
    title: 'Birthday Celebration',
    category: 'Events & Decorations',
    description: 'Celebrate birthdays with colourful and exciting event flyers.'
  },
  {
    id: 8,
    number: '08',
    title: 'Graduation Celebration',
    category: 'Events & Decorations',
    description: 'Promote graduation parties, ceremonies and celebrations.'
  },
  {
    id: 9,
    number: '09',
    title: 'Wedding & Engagement',
    category: 'Events & Decorations',
    description: 'Elegant promotional designs for weddings and engagement events.'
  },
  {
    id: 10,
    number: '10',
    title: 'Church Event',
    category: 'Events & Decorations',
    description: 'Advertise church services, conferences, worship nights and gatherings.'
  },
  {
    id: 11,
    number: '11',
    title: 'School Event',
    category: 'Events & Decorations',
    description: 'Promote school celebrations, sports days and educational events.'
  },
  {
    id: 12,
    number: '12',
    title: 'Restaurant Specials',
    category: 'Food & Catering',
    description: 'Showcase restaurant meals, takeaway deals and food specials.'
  },
  {
    id: 13,
    number: '13',
    title: 'Car Wash Promotion',
    category: 'Retail & Online Stores',
    description: 'Advertise car wash packages, prices and special offers.'
  },
  {
    id: 14,
    number: '14',
    title: 'Real Estate Promotion',
    category: 'Retail & Online Stores',
    description: 'Promote properties, rentals and real estate services.'
  },
  {
    id: 15,
    number: '15',
    title: 'Corporate Event',
    category: 'Events & Decorations',
    description: 'Professional flyers for business events, launches and networking.'
  },
  {
    id: 16,
    number: '16',
    title: 'Christmas & New Year',
    category: 'Events & Decorations',
    description: 'Festive promotional designs for seasonal offers and celebrations.'
  },
  {
    id: 17,
    number: '17',
    title: 'Funeral & Memorial',
    category: 'Events & Decorations',
    description: 'Respectful designs for funeral notices, memorial services and tributes.'
  },
  {
    id: 18,
    number: '18',
    title: 'Baby Shower',
    category: 'Events & Decorations',
    description: 'Beautiful invitations and promotional flyers for baby showers.'
  },
  {
    id: 19,
    number: '19',
    title: 'Bridal Shower',
    category: 'Events & Decorations',
    description: 'Elegant designs for bridal showers and pre-wedding celebrations.'
  },
  {
    id: 20,
    number: '20',
    title: 'Valentine Specials',
    category: 'Retail & Online Stores',
    description: 'Promote Valentine’s Day gifts, products and special offers.'
  },
  {
    id: 21,
    number: '21',
    title: 'Mother’s Day Specials',
    category: 'Retail & Online Stores',
    description: 'Celebrate mothers with beautiful seasonal promotions.'
  },
  {
    id: 22,
    number: '22',
    title: 'Father’s Day Specials',
    category: 'Retail & Online Stores',
    description: 'Promote Father’s Day gifts, products and celebrations.'
  },
  {
    id: 23,
    number: '23',
    title: 'Cleaning Services',
    category: 'Retail & Online Stores',
    description: 'Advertise residential, commercial and professional cleaning services.'
  },
  {
    id: 24,
    number: '24',
    title: 'Plumbing & Electrical',
    category: 'Retail & Online Stores',
    description: 'Promote plumbing, electrical repairs and maintenance services.'
  },
  {
    id: 25,
    number: '25',
    title: 'Construction Services',
    category: 'Retail & Online Stores',
    description: 'Showcase building, renovations and construction services.'
  },
  {
    id: 26,
    number: '26',
    title: 'Transport & Delivery',
    category: 'Retail & Online Stores',
    description: 'Advertise transport, courier and delivery services.'
  }
]

const previewContent = {
  7: {
    symbol: '🎈',
    headline: 'LET’S CELEBRATE!',
    slogan: 'MAKE YOUR BIRTHDAY UNFORGETTABLE',
    offer: 'YOU ARE INVITED'
  },
  8: {
    symbol: '🎓',
    headline: 'THE FUTURE IS YOURS',
    slogan: 'CELEBRATING YOUR ACHIEVEMENT',
    offer: 'CLASS OF 2026'
  },
  9: {
    symbol: '♥',
    headline: 'A BEAUTIFUL BEGINNING',
    slogan: 'CELEBRATING LOVE AND COMMITMENT',
    offer: 'SAVE THE DATE'
  },
  10: {
    symbol: '✦',
    headline: 'COME AND WORSHIP',
    slogan: 'A TIME OF PRAISE AND FELLOWSHIP',
    offer: 'ALL ARE WELCOME'
  },
  11: {
    symbol: '★',
    headline: 'SCHOOL FUN DAY',
    slogan: 'LEARNING, LAUGHTER AND MEMORIES',
    offer: 'JOIN THE CELEBRATION'
  },
  12: {
    symbol: '🍔',
    headline: 'DELICIOUS DEALS',
    slogan: 'FRESH FOOD. GREAT TASTE.',
    offer: 'ORDER TODAY'
  },
  13: {
    symbol: '🚘',
    headline: 'GIVE YOUR CAR A SHINE',
    slogan: 'QUALITY CAR WASH SERVICES',
    offer: 'BOOK YOUR WASH'
  },
  14: {
    symbol: '⌂',
    headline: 'FIND YOUR DREAM HOME',
    slogan: 'PROPERTY SALES AND RENTALS',
    offer: 'ENQUIRE TODAY'
  },
  15: {
    symbol: '◆',
    headline: 'CONNECT. INSPIRE. GROW.',
    slogan: 'YOUR NEXT BUSINESS EVENT',
    offer: 'REGISTER NOW'
  },
  
  16: {
    symbol: '✦',
    headline: 'SEASON OF JOY',
    slogan: 'CELEBRATE THE FESTIVE SEASON',
    offer: 'SPECIAL HOLIDAY OFFERS'
  },
  17: {
    symbol: '🕊',
    headline: 'FOREVER IN OUR HEARTS',
    slogan: 'HONOURING A LIFE AND CHERISHED MEMORIES',
    offer: 'IN LOVING MEMORY'
  },
  18: {
    symbol: '🧸',
    headline: 'A LITTLE MIRACLE',
    slogan: 'CELEBRATING THE ARRIVAL OF BABY',
    offer: 'BABY SHOWER'
  },
  19: {
    symbol: '🌸',
    headline: 'BEFORE THE BIG DAY',
    slogan: 'A BEAUTIFUL CELEBRATION OF LOVE',
    offer: 'BRIDAL SHOWER'
  },
  20: {
    symbol: '♥',
    headline: 'LOVE IS IN THE AIR',
    slogan: 'SPECIAL GIFTS FOR SOMEONE SPECIAL',
    offer: 'VALENTINE SPECIALS'
  },
  21: {
    symbol: '🌷',
    headline: 'CELEBRATE HER',
    slogan: 'SHOW MOM HOW MUCH SHE MEANS',
    offer: 'MOTHER’S DAY SPECIALS'
  },
  22: {
    symbol: '★',
    headline: 'FOR THE SUPER DAD',
    slogan: 'MAKE HIS DAY EXTRA SPECIAL',
    offer: 'FATHER’S DAY SPECIALS'
  },
  23: {
    symbol: '✧',
    headline: 'FRESH. CLEAN. SPARKLING.',
    slogan: 'PROFESSIONAL CLEANING SERVICES',
    offer: 'BOOK YOUR CLEAN'
  },
  24: {
    symbol: '⚡',
    headline: 'WE FIX IT RIGHT',
    slogan: 'PLUMBING AND ELECTRICAL SERVICES',
    offer: 'REQUEST A QUOTE'
  },
  25: {
    symbol: '◆',
    headline: 'BUILDING YOUR FUTURE',
    slogan: 'QUALITY BUILDING AND RENOVATIONS',
    offer: 'LET’S BUILD'
  },
  26: {
    symbol: '➜',
    headline: 'WE DELIVER',
    slogan: 'FAST. RELIABLE. CONVENIENT.',
    offer: 'BOOK YOUR DELIVERY'
  }
}

function PosterStudio({ onSelectDesign }) {
  const [activeCategory, setActiveCategory] = useState('All designs')
  const handleDesignSelection = (design, purchaseType) => {
    onSelectDesign({
      ...design,
      purchaseType
    })
  }

  const filteredDesigns =
    activeCategory === 'All designs'
      ? designs
      : designs.filter(
          (design) => design.category === activeCategory
        )

  return (
    <section id="poster-studio" className="poster-studio">


      {/* POSTER STUDIO INTRO */}
      <div className="poster-heading">
        <p className="poster-label">STHABLYM CREATIVE STUDIO</p>

             <h2>
            Your business.{' '}
            <span>Your message.</span>{' '}
            Our creativity.
          </h2>

        <p>
          Explore promotional design ideas for your business.
          Choose a design style or request something created
          specifically for your brand.
        </p>
      </div>

      {/* INTRODUCTION */}
      <div className="poster-intro">
        <div>
          <h3>Designed with purpose.</h3>

          <p>
            From promotional posters to custom business designs,
            we create visuals that reflect your brand and speak
            to your customers.
          </p>
        </div>

        <a href="#custom-poster-form" className="poster-button">
          Request a custom design ↗
        </a>
      </div>

      {/* CATEGORY FILTERS */}
      <div className="poster-filter-area">
        <h3>Explore our designs</h3>

        <div className="poster-filters">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                activeCategory === category
                  ? 'poster-filter active'
                  : 'poster-filter'
              }
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* POSTER DESIGN GALLERY */}
      <div className="poster-categories">
        {filteredDesigns.map((design) => (
          <article className="poster-category" key={design.id}>

    <div className={`poster-placeholder poster-design-${design.id}`}>
  
         {design.id === 4 ? (
                <div className="kids-festival-preview">
                  <span className="kids-festival-brand">STHABLYM PRESENTS</span>
                  <div className="kids-festival-decoration">
                    <span>✦</span>
                    <span>●</span>
                    <span>✦</span>
                  </div>
                  <h4>
                    KIDS
                    <span>FESTIVAL</span>
                  </h4>
                  <p className="kids-festival-tagline">A DAY FULL OF FUN!</p>
                  <div className="kids-festival-activities">
                    GAMES · MUSIC · TREATS
                  </div>
                  <div className="kids-festival-details">
                    <div>
                      <strong>DATE</strong>
                      <span>Coming soon</span>
                    </div>
                    <div>
                      <strong>TIME</strong>
                      <span>Coming soon</span>
                    </div>
                  </div>
                  <p className="kids-festival-venue">VENUE TO BE ANNOUNCED</p>
                </div>
              ) : design.id >= 7 ? (
                
                              <div className={`new-poster-preview poster-preview-${design.id}`}>
                  {previewContent[design.id] ? (
                    <>
                      <span className="new-poster-symbol">
                        {previewContent[design.id].symbol}
                      </span>

                      <span>STHABLYM PRESENTS</span>

                      <h4>
                        {previewContent[design.id].headline}
                      </h4>

                      <p>
                        {previewContent[design.id].slogan}
                      </p>

                      <strong>
                        {previewContent[design.id].offer}
                      </strong>

                      <small>{design.title.toUpperCase()}</small>
                    </>
                  ) : (
                    <>
                      <span>STHABLYM PRESENTS</span>
                      <h4>{design.title.toUpperCase()}</h4>
                      <p>{design.description}</p>
                      <strong>YOUR EVENT. YOUR MOMENT.</strong>
                    </>
                  )}
                </div>
              ) : (
                <>
                  <span className="poster-design-number">{design.number}</span>
                  <div className="poster-design-preview">
                    <span>STHABLYM</span>
                    <h4>{design.title}</h4>
                    <p>YOUR BRAND. YOUR MESSAGE.</p>
                  </div>
                </>
              )}

            </div>
            <div className="poster-card-info">
              <p className="poster-card-category">
                {design.category}
              </p>

              <h3>{design.title}</h3>

              <p>{design.description}</p>

              {/* PURCHASE OPTIONS */}
              <div className="poster-purchase-options">
                <a
                  href="#custom-poster-form"
                  onClick={() =>
                    handleDesignSelection(design, 'Ready-made')
                  }
                >
                  Buy ready-made — R49 ↗
                </a>

                <a
                  href="#custom-poster-form"
                  onClick={() =>
                    handleDesignSelection(design, 'Personalised')
                  }
                >
                  Personalise — R99 ↗
                </a>
              </div>
            </div>

          </article>
        ))}
      </div>

      {/* CUSTOM DESIGN CTA */}
      <div className="poster-bottom">
        <h3>Have something specific in mind?</h3>

        <p>
          Tell us about your business, your preferred colours
          and the design you need. We'll work with you to create
          something that represents your brand.
        </p>

        <a href="#custom-poster-form">
          Start your design request ↗
        </a>
      </div>

    </section>
  )
}

export default PosterStudio
