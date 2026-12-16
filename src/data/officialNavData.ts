export interface OfficialNavCard {
  label: string;
  href: string;
  image?: string;
  alt?: string;
  external?: boolean;
  isViewerDiscretion?: boolean;
}

export interface OfficialNavSection {
  heading: string;
  href?: string;
  heroLinks: OfficialNavCard[];
  links: OfficialNavCard[];
}

export interface OfficialTopMenu {
  id: string;
  heading: string;
  sections: OfficialNavSection[];
}

export const OFFICIAL_MEGA_NAV: OfficialTopMenu[] = [
  {
    id: 'get-inspired',
    heading: 'Get Inspired',
    sections: [
      {
        heading: 'Passion Pursuits',
        heroLinks: [],
        links: [
          {
            label: 'Birding',
            href: '/get-inspired/passion-pursuits/birding',
            image: '/official-media/birdwatching-sask-summer-box.jpg',
            alt: 'Birding along Saskatchewan wetlands and prairie flyways',
          },
          {
            label: 'Dark Skies',
            href: '/get-inspired/passion-pursuits/dark-skies',
            image: '/official-media/dark-skies-photography-saskatchewan1.png',
            alt: 'Dark-Sky Preserves and Milky Way viewing in Saskatchewan',
          },
          {
            label: 'Indigenous Experiences',
            href: '/get-inspired/passion-pursuits/indigenous-experiences',
            image: '/official-media/indigenous-experiences-box-summer.jpg',
            alt: 'First Nations and Métis cultural experiences in Saskatchewan',
          },
          {
            label: 'Snowmobiling',
            href: '/get-inspired/passion-pursuits/snowmobiling',
            image: '/official-media/things-to-do-outdoor-act-wt00499-large-00110b25b1.jpg',
            alt: 'Groomed winter snowmobile trails across Saskatchewan',
          },
          {
            label: 'Fishing & Hunting',
            href: 'https://fishhunt.tourismsaskatchewan.com',
            image: '/official-media/places-to-go-travel-zone-cree-lake-lodge-39-medium-f02e6789e9.jpg',
            alt: 'Northern Saskatchewan fishing and hunting lodges',
            external: true,
            isViewerDiscretion: true,
          },
        ],
      },
      {
        heading: 'Sask Stories',
        href: '/blog',
        heroLinks: [],
        links: [],
      },
      {
        heading: 'Explore our Living Skies',
        href: '/explore-living-skies',
        heroLinks: [],
        links: [],
      },
      {
        heading: 'Photo Contest',
        href: '/photo-contest',
        heroLinks: [],
        links: [],
      },
      {
        heading: 'Videos',
        href: '/videos',
        heroLinks: [],
        links: [],
      },
      {
        heading: 'Explore the Sask Winter 101',
        href: '/campaigns/explore-sask-winter-101',
        heroLinks: [],
        links: [],
      },
    ],
  },
  {
    id: 'things-to-do',
    heading: 'Things to Do',
    sections: [
      {
        heading: 'Outdoor Activities',
        href: '/things-to-do/outdoor-activities',
        heroLinks: [],
        links: [
          {
            label: 'Biking',
            href: '/things-to-do/outdoor-activities/biking',
            image: '/official-media/oa00106-large.jpg',
            alt: 'Biking through Saskatchewan badlands and valley trails',
          },
          {
            label: 'Birdwatching',
            href: '/things-to-do/outdoor-activities/birdwatching',
            image: '/official-media/2310-western-meadowlark-010-large.jpg',
            alt: 'Western Meadowlark perched on a Saskatchewan prairie fence post',
          },
          {
            label: 'Camping',
            href: '/things-to-do/outdoor-activities/camping',
            image: '/official-media/familyfriendlycamping_thumbnail.jpg',
            alt: 'Family lakeside camping in Saskatchewan parks',
          },
          {
            label: 'Canoe & Paddling',
            href: '/things-to-do/outdoor-activities/canoe-and-paddling',
            image: '/official-media/canoepaddlingheader.jpg',
            alt: 'Canoeing on clear northern Saskatchewan waterways',
          },
          {
            label: 'Dog Sledding',
            href: '/things-to-do/outdoor-activities/dog-sledding',
            image: '/official-media/dogsledding_header.jpg',
            alt: 'Guided winter dog sledding expedition in Saskatchewan',
          },
          {
            label: 'Extreme Adventures',
            href: '/things-to-do/outdoor-activities/extreme-adventures',
            image: '/official-media/things-to-do-outdoor-act-oa00960-medium-375d0ec1e0.jpg',
            alt: 'Extreme outdoor adventure experiences in Saskatchewan',
          },
          {
            label: 'Golf',
            href: '/things-to-do/outdoor-activities/golf',
            image: '/official-media/things-to-do-outdoor-act-golf_regina-fdc11b8eed.jpg',
            alt: 'Championship golf fairways across Saskatchewan',
          },
          {
            label: 'Hiking',
            href: '/things-to-do/outdoor-activities/hiking',
            image: '/official-media/things-to-do-outdoor-act-np00293-large-b62469a913.jpg',
            alt: 'Hiking trails in Grasslands National Park',
          },
          {
            label: 'Horseback Riding',
            href: '/things-to-do/outdoor-activities/horseback-riding',
            image: '/official-media/things-to-do-outdoor-act-reesor-ranch-horseback-sask-banner-4645cf4497.jpg',
            alt: 'Guided horseback riding in Cypress Hills',
          },
          {
            label: 'Ice Skating',
            href: '/things-to-do/outdoor-activities/ice-skating',
            image: '/official-media/crossmount-dec-74-large.jpg',
            alt: 'Outdoor winter ice skating in Saskatchewan',
          },
          {
            label: 'Skiing & Snowboarding',
            href: '/things-to-do/outdoor-activities/skiing-and-snowboarding',
            image: '/official-media/things-to-do-outdoor-act-wt00409-large-d6f8d63dbe.jpg',
            alt: 'Skiing and snowboarding in Saskatchewan winter parks',
          },
          {
            label: 'Snowmobiling',
            href: '/things-to-do/outdoor-activities/snowmobiling',
            image: '/official-media/things-to-do-outdoor-act-wt00499-large-00110b25b1.jpg',
            alt: 'Snowmobiling across groomed Saskatchewan forest trails',
          },
          {
            label: 'Snowshoeing',
            href: '/things-to-do/outdoor-activities/snowshoeing',
            image: '/official-media/things-to-do-outdoor-act-dji_0584-large-224d407e49.jpg',
            alt: 'Snowshoeing across fresh Saskatchewan powder',
          },
          {
            label: 'Stargazing',
            href: '/things-to-do/outdoor-activities/stargazing',
            image: '/official-media/things-to-do-outdoor-act-jholowatuik-large-88f785e610.jpg',
            alt: 'Stargazing under Saskatchewan dark skies',
          },
          {
            label: 'Water Activities',
            href: '/things-to-do/outdoor-activities/water-activities',
            image: '/official-media/things-to-do-outdoor-act-oa00042-large-2aca057d69.jpg',
            alt: 'Boating and summer water activities on Saskatchewan lakes',
          },
          {
            label: 'Wildlife Viewing',
            href: '/things-to-do/outdoor-activities/wildlife-viewing',
            image: '/official-media/things-to-do-outdoor-act-wl00021-large-e7da879c22.jpg',
            alt: 'Wildlife viewing in Saskatchewan parks and prairies',
          },
        ],
      },
      {
        heading: 'Attractions & Sightseeing',
        href: '/things-to-do/attractions-and-sightseeing',
        heroLinks: [],
        links: [
          {
            label: 'Games & Recreation',
            href: '/things-to-do/attractions-and-sightseeing/games-and-recreation',
            image: '/official-media/ch00586-large.jpg',
            alt: 'Games and family recreation in Saskatchewan',
          },
          {
            label: 'Natural Attractions',
            href: '/things-to-do/attractions-and-sightseeing/natural-attractions',
            image: '/official-media/things-to-do-attractions-ashlyn-george-athabasca-sand-dunes-provincial-pa-904d3ec02c.jpg',
            alt: 'Athabasca Sand Dunes and natural wonders of Saskatchewan',
          },
          {
            label: 'Shopping',
            href: '/things-to-do/attractions-and-sightseeing/shopping',
            image: '/official-media/op-saskatoon_farmers_market4_gord_taylorsc41570p-7e128a1ec4.jpg',
            alt: 'Local artisans and markets in Saskatchewan',
          },
          {
            label: 'Tours',
            href: '/things-to-do/attractions-and-sightseeing/tours',
            image: '/official-media/op-ecotour_grasslands_2025_02_thumb-f084d16b71.jpg',
            alt: 'Guided sightseeing and eco-tours in Saskatchewan',
          },
        ],
      },
      {
        heading: 'Arts & Heritage',
        href: '/things-to-do/arts-and-heritage',
        heroLinks: [],
        links: [
          {
            label: 'Art Galleries',
            href: '/things-to-do/arts-and-heritage/art-galleries',
            image: '/official-media/remai-modern-large.jpg',
            alt: 'Remai Modern and Saskatchewan art galleries',
          },
          {
            label: 'Museums & Heritage Sites',
            href: '/things-to-do/arts-and-heritage/museums-and-heritage-sites',
            image: '/official-media/rcmp-2019-0010-large.jpg',
            alt: 'RCMP Heritage Centre and Saskatchewan museums',
          },
          {
            label: 'Theatre & Performing Arts',
            href: '/things-to-do/arts-and-heritage/theatre-and-performing-arts',
            image: '/official-media/things-to-do-arts-and-he-globetheatre-large-13489b43af.jpg',
            alt: 'Live theatre and performing arts in Saskatchewan',
          },
        ],
      },
      {
        heading: 'Food & Drink',
        href: '/things-to-do/food-and-drink',
        heroLinks: [],
        links: [
          {
            label: 'Breweries & Distilleries',
            href: '/things-to-do/food-and-drink/breweries-and-distilleries',
            image: '/official-media/guide-hero-fd00039-large-587a159ac5.jpg',
            alt: 'Saskatchewan craft breweries and small-batch distilleries',
          },
          {
            label: 'Restaurants',
            href: '/things-to-do/food-and-drink/restaurants',
            image: '/official-media/hearth-restaurant-saskatoon-14-medium.jpg',
            alt: 'Prairie-to-plate dining in Saskatchewan',
          },
        ],
      },
      {
        heading: 'Spas & Wellness',
        href: '/things-to-do/spas-and-wellness',
        heroLinks: [],
        links: [],
      },
      {
        heading: 'Sports',
        href: '/things-to-do/sports',
        heroLinks: [],
        links: [],
      },
      {
        heading: 'Events',
        href: '/trip-planning/experience-providers/events',
        heroLinks: [],
        links: [],
      },
    ],
  },
  {
    id: 'places-to-go',
    heading: 'Places to Go',
    sections: [
      {
        heading: 'Travel Zones',
        href: '/places-to-go/travel-zones/learn-about-travel-zones',
        heroLinks: [
          {
            label: 'Learn about Travel Zones',
            href: '/places-to-go/travel-zones/learn-about-travel-zones',
            image: '/official-media/oa02960-large.jpg',
            alt: 'Overview of Saskatchewan’s four distinct Travel Zones',
          },
        ],
        links: [
          {
            label: 'Northern Lights & Waterways',
            href: '/places-to-go/travel-zones/northern-lights-and-waterways',
            image: '/official-media/places-to-go-travel-zone-oa03324-large-19a84b9161.jpg',
            alt: 'Northern Lights & Waterways travel zone',
          },
          {
            label: 'Unlimited Lakes & Parkland',
            href: '/places-to-go/travel-zones/unlimited-lakes-and-parkland',
            image: '/official-media/places-to-go-travel-zone-boreal-trail-meadow-lake-provincial-park-hiking.-235037b975.jpg',
            alt: 'Unlimited Lakes & Parkland travel zone',
          },
          {
            label: 'Prairie Life & City Lights',
            href: '/places-to-go/travel-zones/prairie-life-and-city-lights',
            image: '/official-media/places-to-go-travel-zone-ts_regina_july2024_0269_hr-large-2b9ac012f4.jpg',
            alt: 'Prairie Life & City Lights travel zone',
          },
          {
            label: 'Living Skies & Badlands',
            href: '/places-to-go/travel-zones/living-skies-and-badlands',
            image: '/official-media/places-to-go-travel-zone-grasslands_east-787c42fd82.jpg',
            alt: 'Living Skies & Badlands travel zone',
          },
        ],
      },
      {
        heading: 'Parks',
        heroLinks: [],
        links: [
          {
            label: 'National Parks',
            href: '/places-to-go/parks/national-parks',
            image: '/official-media/places-to-go-parks-natio-tourism-saskatchewan_grasslands_astrophotography-6af1101046.jpg',
            alt: 'Grasslands and Prince Albert National Parks',
          },
          {
            label: 'Provincial Parks',
            href: '/places-to-go/parks/provincial-parks',
            image: '/official-media/places-to-go-parks-provi-pp00004-large-58de141910.jpg',
            alt: 'Saskatchewan Provincial Parks shoreline and campgrounds',
          },
          {
            label: 'Regional Parks',
            href: '/places-to-go/parks/regional-parks',
            image: '/official-media/regional-parks-summer-box.jpg',
            alt: 'Saskatchewan Regional Parks family lakes and golf',
          },
        ],
      },
      {
        heading: 'Cities & Towns',
        heroLinks: [],
        links: [
          {
            label: 'Saskatoon',
            href: 'https://www.discoversaskatoon.com/',
            image: '/official-media/places-to-go-travel-zone-hearth-restaurant-saskatoon-14-medium-d294c81598.jpg',
            alt: 'Saskatoon river valley and culinary scene',
            external: true,
          },
          {
            label: 'Regina',
            href: 'https://www.tourismregina.com/',
            image: '/official-media/regina_top_attractions_thumb.jpg',
            alt: 'Regina Wascana Centre and cultural landmarks',
            external: true,
          },
          {
            label: 'Moose Jaw',
            href: 'https://www.tourismmoosejaw.com/',
            image: '/official-media/photo-contest-photo-cont-snowbirds1-f13236fa38.jpg',
            alt: 'Moose Jaw heritage and geothermal spa',
            external: true,
          },
          {
            label: 'Prince Albert',
            href: 'https://www.tourismpa.com/',
            image: '/official-media/places-to-go-travel-zone-20190601_elkridge_summer_campaign_0259-large-a895f97e3d.jpg',
            alt: 'Prince Albert gateway to boreal lakes',
            external: true,
          },
        ],
      },
    ],
  },
  {
    id: 'trip-planning',
    heading: 'Trip Planning',
    sections: [
      {
        heading: 'Experience Providers',
        heroLinks: [],
        links: [
          {
            label: 'Accommodations',
            href: '/trip-planning/experience-providers/accommodations',
            image: '/official-media/20190601_elkridge_summer_campaign_0595-small.jpg',
            alt: 'Hotels, resorts, cabins, and lodges across Saskatchewan',
          },
          {
            label: 'Attractions',
            href: '/trip-planning/experience-providers/attractions',
            image: '/official-media/remai-modern-large.jpg',
            alt: 'Saskatchewan attractions and heritage landmarks',
          },
          {
            label: 'Camping',
            href: '/trip-planning/experience-providers/camping',
            image: '/official-media/familyfriendlycamping_thumbnail.jpg',
            alt: 'Campgrounds and RV parks across Saskatchewan',
          },
          {
            label: 'Events',
            href: '/trip-planning/experience-providers/events',
            image: '/official-media/guide-hero-ev00080-large-dad6ccd3a7.jpg',
            alt: 'Festivals, concerts, and seasonal events in Saskatchewan',
          },
          {
            label: 'Food & Entertainment',
            href: '/trip-planning/experience-providers/food-and-entertainment',
            image: '/official-media/food-and-drink-box-summer.jpg',
            alt: 'Saskatchewan restaurants, breweries, and entertainment venues',
          },
          {
            label: 'Golf',
            href: '/trip-planning/experience-providers/golf',
            image: '/official-media/things-to-do-outdoor-act-golf_regina-fdc11b8eed.jpg',
            alt: 'Golf courses across Saskatchewan',
          },
          {
            label: 'Outdoor Adventure',
            href: '/trip-planning/experience-providers/outdoor-adventure',
            image: '/official-media/things-to-do-outdoor-act-screenshot-2025-02-19-at-43305-pm-ae86455ff3.png',
            alt: 'Guided outdoor adventure operators in Saskatchewan',
          },
          {
            label: 'Shopping',
            href: '/trip-planning/experience-providers/shopping',
            image: '/official-media/op-saskatoon_farmers_market4_gord_taylorsc41570p-7e128a1ec4.jpg',
            alt: 'Markets, boutiques, and artisan galleries in Saskatchewan',
          },
          {
            label: 'Spas & Wellness',
            href: '/trip-planning/experience-providers/spas-and-wellness',
            image: '/official-media/guide-card-manitou_beach_blog-7c833a8764.jpg',
            alt: 'Mineral spas and wellness retreats in Saskatchewan',
          },
          {
            label: 'Tours & Sightseeing',
            href: '/trip-planning/experience-providers/tours-and-sightseeing',
            image: '/official-media/op-ecotour_grasslands_2025_02_thumb-f084d16b71.jpg',
            alt: 'Guided wildlife, birding, and sightseeing tours',
          },
        ],
      },
      {
        heading: 'Travel Offers',
        href: '/trip-planning/travel-offers',
        heroLinks: [],
        links: [],
      },
      {
        heading: 'Visitor Info',
        heroLinks: [],
        links: [
          {
            label: 'Know Before You Go',
            href: '/trip-planning/visitor-info/know-before-you-go',
            image: '/official-media/co00348-large.jpg',
            alt: 'Essential tips before visiting Saskatchewan',
          },
          {
            label: 'About Saskatchewan',
            href: '/trip-planning/visitor-info/about-saskatchewan',
            image: '/official-media/oa02960-large.jpg',
            alt: 'Geography, culture, and seasons of Saskatchewan',
          },
          {
            label: 'Accessibility',
            href: '/trip-planning/visitor-info/accessibility',
            image: '/official-media/guide-hero-img_8051-large4-cefce6d398.jpg',
            alt: 'Accessible travel planning in Saskatchewan',
          },
          {
            label: 'FAQs',
            href: '/trip-planning/visitor-info/faqs',
            image: '/official-media/guide-hero-ss00181-large-7995b45743.jpg',
            alt: 'Frequently asked questions for Saskatchewan travellers',
          },
          {
            label: 'Getting Here & Around',
            href: '/trip-planning/visitor-info/getting-here-and-around',
            image: '/official-media/guide-hero-np00295-large-11ab6f1571.jpg',
            alt: 'Airports, highways, and road trip routes in Saskatchewan',
          },
          {
            label: 'Maps & Guides',
            href: '/trip-planning/visitor-info/maps-and-guides',
            image: '/official-media/guide-hero-pp00004-large-f8504a05ca.jpg',
            alt: 'Saskatchewan highway maps and visitor guides',
          },
          {
            label: 'Visitor Centres',
            href: '/trip-planning/visitor-info/visitor-centres',
            image: '/official-media/guide-hero-ch00586-large-b936b18dd1.jpg',
            alt: 'Community visitor information centres in Saskatchewan',
          },
          {
            label: 'Weather & Climate',
            href: '/trip-planning/visitor-info/weather-and-climate',
            image: '/official-media/guide-hero-wt00511-large-e3ce8ef0c0.jpg',
            alt: 'Four seasons of weather in Saskatchewan',
          },
        ],
      },
      {
        heading: 'List Your Business / Offer',
        href: '/operator-submission',
        heroLinks: [],
        links: [],
      },
    ],
  },
];
