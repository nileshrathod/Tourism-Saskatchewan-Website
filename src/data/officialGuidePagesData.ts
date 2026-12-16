export interface OfficialGuideBanner {
  heading: string;
  bodyHtml: string;
  imageUrl?: string;
  imageAlt?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export interface OfficialGuideCard {
  title: string;
  description?: string;
  imageUrl?: string;
  imageAlt?: string;
  href: string;
  ctaLabel?: string;
}

export interface OfficialGuideAccordion {
  question: string;
  answerHtml: string;
}

export interface OfficialGuidePageData {
  heroHeading?: string;
  heroSubheading?: string;
  metaDescription?: string;
  heroImage?: string;
  heroAlt?: string;
  introHeading?: string;
  introHtml?: string;
  splitBanners: OfficialGuideBanner[];
  contentBanners: OfficialGuideBanner[];
  richBlocks: Array<{ heading?: string; bodyHtml: string }>;
  cards: OfficialGuideCard[];
  accordions: OfficialGuideAccordion[];
}

export const OFFICIAL_BLOG_PAGE = {
  heroImage: '/official-media/blog-hero-pemiska-29-large-1b6a9744b9.jpg',
  heroAlt: 'Saskatchewan scenic prairie and northern landscapes featured in Sask Stories',
  featured: {
    badge: 'Featured Story',
    title: 'Unique Places to Stay in Saskatchewan',
    summary:
      'From stargazing geodesic domes and boreal forest treehouses to historic prairie ranch lodges and mineral spa resorts, discover unforgettable places to stay across all four Travel Zones.',
    slug: 'unique-places-to-stay-in-saskatchewan',
    imageUrl: '/official-media/blog-dome-bcmproject_uniqueaccommodation_header-bad9fba2d7.jpg',
    imageAlt: 'Geodesic glamping dome beneath Saskatchewan skies',
  },
};

export const OFFICIAL_GUIDE_PAGES: Record<string, OfficialGuidePageData> = {
  '/places-to-go/travel-zones/learn-about-travel-zones': {
    heroHeading: 'Learn about Travel Zones',
    heroSubheading:
      'Saskatchewan spans four distinct geographic and cultural Travel Zones — from northern boreal waterways and aspen parkland lakes to vibrant prairie cities and eroded badlands.',
    heroImage: '/official-media/oa02960-large.jpg',
    heroAlt: 'Panoramic Saskatchewan landscape representing the four Travel Zones',
    introHeading: 'Four Distinct Zones. One Extraordinary Province.',
    introHtml:
      '<p>Whether you are chasing northern lights across the Canadian Shield, paddling clear boreal lakes, exploring Saskatoon and Regina’s culinary and arts scenes, or hiking dinosaur country in the southwest, Tourism Saskatchewan’s four Travel Zones help you plan every mile of your itinerary.</p>',
    splitBanners: [
      {
        heading: 'Northern Lights & Waterways',
        bodyHtml:
          '<p>Experience vast Canadian Shield lakes, historic Churchill River canoe routes, world-class fly-in fishing lodges, Athabasca Sand Dunes, and frequent aurora borealis displays from late summer through spring.</p>',
        imageUrl: '/official-media/places-to-go-travel-zone-oa03324-large-19a84b9161.jpg',
        imageAlt: 'Northern Lights glowing over calm waterways in northern Saskatchewan',
        ctaLabel: 'Explore Northern Lights & Waterways',
        ctaUrl: '/places-to-go/travel-zones/northern-lights-and-waterways',
      },
      {
        heading: 'Unlimited Lakes & Parkland',
        bodyHtml:
          '<p>Where aspen parkland transitions into boreal forest around Prince Albert National Park, Meadow Lake Provincial Park, Candle Lake, and resort golf fairways.</p>',
        imageUrl:
          '/official-media/places-to-go-travel-zone-boreal-trail-meadow-lake-provincial-park-hiking.-235037b975.jpg',
        imageAlt: 'Hikers along the Boreal Trail in Meadow Lake Provincial Park',
        ctaLabel: 'Explore Unlimited Lakes & Parkland',
        ctaUrl: '/places-to-go/travel-zones/unlimited-lakes-and-parkland',
      },
      {
        heading: 'Prairie Life & City Lights',
        bodyHtml:
          '<p>Connect with thriving urban culture in Saskatoon, Regina, and Moose Jaw alongside Qu’Appelle Valley vistas, Little Manitou Lake mineral waters, and prairie heritage sites.</p>',
        imageUrl: '/official-media/places-to-go-travel-zone-ts_regina_july2024_0269_hr-large-2b9ac012f4.jpg',
        imageAlt: 'Summer skyline and parkland in Regina, Saskatchewan',
        ctaLabel: 'Explore Prairie Life & City Lights',
        ctaUrl: '/places-to-go/travel-zones/prairie-life-and-city-lights',
      },
      {
        heading: 'Living Skies & Badlands',
        bodyHtml:
          '<p>Discover Grasslands National Park, Cypress Hills Interprovincial Park, the Great Sand Hills, Dark-Sky Preserves, working western ranches, and Canada’s sunniest horizons.</p>',
        imageUrl: '/official-media/places-to-go-travel-zone-grasslands_east-787c42fd82.jpg',
        imageAlt: 'Badlands formations and mixed-grass prairie in Grasslands National Park',
        ctaLabel: 'Explore Living Skies & Badlands',
        ctaUrl: '/places-to-go/travel-zones/living-skies-and-badlands',
      },
    ],
    contentBanners: [],
    richBlocks: [],
    cards: [],
    accordions: [],
  },
  '/places-to-go/parks/national-parks': {
    heroHeading: 'National Parks',
    heroSubheading:
      'Two remarkable Parks Canada destinations protect Saskatchewan’s contrasting worlds: northern boreal lake country and southern native mixed-grass prairie.',
    heroImage:
      '/official-media/places-to-go-parks-natio-tourism-saskatchewan_grasslands_astrophotography-6af1101046.jpg',
    heroAlt: 'Milky Way night sky above Grasslands National Park',
    introHeading: 'Grasslands & Prince Albert National Parks',
    introHtml:
      '<p>From roaming plains bison and fossil-rich badlands in the south to wilderness canoe circuits and Grey Owl’s Cabin in the boreal north, Saskatchewan’s two national parks deliver year-round adventure.</p>',
    splitBanners: [
      {
        heading: 'Grasslands National Park',
        bodyHtml:
          '<p>Explore the West Block’s Frenchman River Valley and the East Block’s dramatic badlands, spot black-tailed prairie dogs and plains bison, and stargaze in a Royal Astronomical Society Dark-Sky Preserve.</p>',
        imageUrl: '/official-media/places-to-go-travel-zone-grasslands_east-787c42fd82.jpg',
        imageAlt: 'East Block badlands in Grasslands National Park',
        ctaLabel: 'Living Skies & Badlands',
        ctaUrl: '/places-to-go/travel-zones/living-skies-and-badlands',
      },
      {
        heading: 'Prince Albert National Park',
        bodyHtml:
          '<p>Centred around the welcoming resort townsite of Waskesiu, Prince Albert National Park offers sandy beaches, golf, paddling to Ajawaan Lake, and cross-country skiing beneath towering spruce.</p>',
        imageUrl: '/official-media/places-to-go-travel-zone-20190601_elkridge_summer_campaign_0259-large-a895f97e3d.jpg',
        imageAlt: 'Forested shoreline in the Prince Albert National Park region',
        ctaLabel: 'Unlimited Lakes & Parkland',
        ctaUrl: '/places-to-go/travel-zones/unlimited-lakes-and-parkland',
      },
    ],
    contentBanners: [],
    richBlocks: [],
    cards: [],
    accordions: [
      {
        question: 'Do I need a Parks Canada pass to enter Grasslands or Prince Albert National Park?',
        answerHtml:
          '<p>Yes. Daily entry passes and annual Parks Canada Discovery Passes are available at park visitor centres, gates, and online before arrival.</p>',
      },
      {
        question: 'Are comfort camping options available inside the parks?',
        answerHtml:
          '<p>Both national parks offer Parks Canada oTENTik comfort camping alongside serviced RV sites, walk-in tent campgrounds, and backcountry pads.</p>',
      },
    ],
  },
  '/places-to-go/parks/provincial-parks': {
    heroHeading: 'Provincial Parks',
    heroSubheading:
      'More than 35 provincial parks spanning cypress-forested plateaus, purple-sand beaches, prairie valleys, and northern shield canoe routes.',
    heroImage: '/official-media/places-to-go-parks-provi-pp00004-large-58de141910.jpg',
    heroAlt: 'Forested lakefront in Saskatchewan Provincial Parks',
    introHeading: 'Four Seasons of Saskatchewan Provincial Parks',
    introHtml:
      '<p>Pitch a tent, reserve a Camp-Easy yurt, hike sandstone cliffs, or skate along illuminated winter forest trails across Saskatchewan’s provincial park network.</p>',
    splitBanners: [
      {
        heading: 'Camp-Easy & Frontcountry Camping',
        bodyHtml:
          '<p>Choose from thousands of electrified and natural campsites, lakeside cabins, and fully outfitted Camp-Easy tents and yurts ready for families and first-time campers.</p>',
        imageUrl: '/official-media/guide-split-camptoglamp-meadow-lake-pp-blog-photo-c5bd73af65.jpg',
        imageAlt: 'Camp-Easy comfort camping in Meadow Lake Provincial Park',
        ctaLabel: 'Browse Camping Providers',
        ctaUrl: '/trip-planning/experience-providers/camping',
      },
    ],
    contentBanners: [],
    richBlocks: [],
    cards: [],
    accordions: [],
  },
  '/trip-planning/visitor-info/faqs': {
    heroHeading: 'Frequently Asked Questions',
    heroSubheading:
      'Helpful answers about Saskatchewan’s time zone, seasons, northern lights viewing, park passes, and road trip planning.',
    heroImage: '/official-media/guide-hero-ss00181-large-7995b45743.jpg',
    heroAlt: 'Travellers exploring Saskatchewan landscapes',
    splitBanners: [],
    contentBanners: [],
    richBlocks: [],
    cards: [],
    accordions: [
      {
        question: 'What time zone is Saskatchewan in?',
        answerHtml:
          '<p>Most of Saskatchewan observes Central Standard Time (UTC-6) year-round and does not change clocks for daylight saving time. Lloydminster follows Alberta Mountain Time.</p>',
      },
      {
        question: 'When is the best time to see the Northern Lights in Saskatchewan?',
        answerHtml:
          '<p>Aurora borealis can appear whenever skies are dark and clear, with peak viewing seasons from late August through April — especially in <a href="/places-to-go/travel-zones/northern-lights-and-waterways">Northern Lights &amp; Waterways</a> and our <a href="/get-inspired/passion-pursuits/dark-skies">Dark-Sky Preserves</a>.</p>',
      },
      {
        question: 'How do tourism operators submit or update a listing or travel offer?',
        answerHtml:
          '<p>Operators can submit new business listings, update active details, or submit seasonal packages directly through the <a href="/operator-submission">Operator &amp; Offer Submission Portal</a> for review by Tourism Saskatchewan editors.</p>',
      },
    ],
  },
};
