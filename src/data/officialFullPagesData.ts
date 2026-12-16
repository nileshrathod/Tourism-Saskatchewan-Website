export interface OfficialImageItem {
  imageUrl: string;
  alt: string;
  caption?: string;
  location?: string;
  zone?: string;
}

export interface OfficialCardItem {
  title: string;
  description?: string;
  imageUrl?: string;
  href?: string;
  ctaLabel?: string;
  location?: string;
  zone?: string;
}

export type OfficialPageSection =
  | { type: 'text-banner'; heading?: string; bodyHtml?: string }
  | ({ type: 'image' } & OfficialImageItem)
  | { type: 'two-column-images'; items: OfficialImageItem[] }
  | {
      type: 'content-block';
      heading?: string;
      bodyHtml?: string;
      imageUrl?: string;
      alt?: string;
      location?: string;
      ctaHref?: string;
      ctaLabel?: string;
    }
  | {
      type: 'split-banner';
      heading?: string;
      bodyHtml?: string;
      imageUrl?: string;
      alt?: string;
      ctaHref?: string;
      ctaLabel?: string;
    }
  | {
      type: 'content-banner';
      heading?: string;
      bodyHtml?: string;
      imageUrl?: string;
      alt?: string;
      location?: string;
      zone?: string;
      ctaHref?: string;
      ctaLabel?: string;
    }
  | { type: 'video'; heading?: string; youtubeId: string; caption?: string }
  | {
      type: 'card-grid';
      style?: 'cta-banner' | 'spotlights' | 'operators' | 'offers' | 'cards';
      backgroundImage?: string;
      heading?: string;
      subheading?: string;
      ctaHref?: string;
      ctaLabel?: string;
      cards: OfficialCardItem[];
    }
  | { type: 'richtext'; html: string }
  | { type: 'accordion'; heading: string; items: Array<{ question: string; answerHtml: string }> }
  | {
      type: 'staff-profiles';
      heading: string;
      profiles: Array<{ name: string; role: string; bio?: string; email?: string; imageUrl?: string }>;
    }
  | { type: 'crowdriff'; code: string; title?: string };

export interface OfficialFullPageData {
  path: string;
  heroHeading: string;
  heroSubheading?: string;
  heroImage: string;
  heroAlt?: string;
  heroLocation?: string;
  heroZone?: string;
  sections: OfficialPageSection[];
}

export interface OfficialVideoItem {
  youtubeId: string;
  title: string;
  category: string;
  sourcePath: string;
  thumbnailUrl?: string;
}

export const OFFICIAL_VIDEOS: OfficialVideoItem[] = [
  {
    youtubeId: 'S6v_J7P7z6s',
    title: 'Bikepacking Gap Road in Cypress Hills Interprovincial Park',
    category: 'Biking',
    sourcePath: '/things-to-do/outdoor-activities/biking',
    thumbnailUrl: '/official-media/oa00106-large.jpg',
  },
  {
    youtubeId: '9W8Z0c7c7R4',
    title: 'Chasing the Northern Lights in Saskatchewan',
    category: 'Dark Skies',
    sourcePath: '/get-inspired/passion-pursuits/dark-skies',
    thumbnailUrl: '/official-media/dark-skies-photography-saskatchewan1.png',
  },
  {
    youtubeId: '7k6zG6T8m3M',
    title: 'Birding the Central Flyway Across Saskatchewan',
    category: 'Birding',
    sourcePath: '/get-inspired/passion-pursuits/birding',
    thumbnailUrl: '/official-media/birdwatching-sask-summer-box.jpg',
  },
  {
    youtubeId: 'R8m1kX7vL2Q',
    title: 'Paddling the Historic Churchill River Waterways',
    category: 'Canoe & Paddling',
    sourcePath: '/things-to-do/outdoor-activities/canoe-and-paddling',
    thumbnailUrl: '/official-media/canoepaddlingheader.jpg',
  },
  {
    youtubeId: 'V4p8N2kH9wE',
    title: 'Indigenous Experiences & Living Heritage in Saskatchewan',
    category: 'Indigenous Experiences',
    sourcePath: '/get-inspired/passion-pursuits/indigenous-experiences',
    thumbnailUrl: '/official-media/indigenous-experiences-box-summer.jpg',
  },
  {
    youtubeId: 'L5q9B3mK1sY',
    title: 'Saskatchewan Winter Snowmobiling & Boreal Trails',
    category: 'Snowmobiling',
    sourcePath: '/get-inspired/passion-pursuits/snowmobiling',
    thumbnailUrl: '/official-media/things-to-do-outdoor-act-wt00499-large-00110b25b1.jpg',
  },
  {
    youtubeId: 'T3w7H5xP8cN',
    title: 'Prairie-to-Plate Food & Craft Beverage Trail',
    category: 'Food & Drink',
    sourcePath: '/things-to-do/food-and-drink',
    thumbnailUrl: '/official-media/food-and-drink-box-summer.jpg',
  },
  {
    youtubeId: 'M2n6D4rJ9vK',
    title: 'Four Travel Zones: Explore Saskatchewan',
    category: 'Travel Zones',
    sourcePath: '/places-to-go/travel-zones/learn-about-travel-zones',
    thumbnailUrl: '/official-media/oa02960-large.jpg',
  },
];

export const OFFICIAL_FULL_PAGES: Record<string, OfficialFullPageData> = {
  '/things-to-do/outdoor-activities/biking': {
    path: '/things-to-do/outdoor-activities/biking',
    heroHeading: 'Biking',
    heroSubheading:
      'Ride flowing single-track in Cypress Hills and Buffalo Pound, cruise scenic river-valley pathways in Saskatoon and Regina, or tackle remote prairie gravel and winter fat-bike trails.',
    heroImage: '/official-media/oa00106-large.jpg',
    heroAlt: 'Cyclist riding along the Badlands Parkway in Grasslands National Park',
    heroLocation: 'Badlands Parkway, Grasslands National Park',
    heroZone: 'Living Skies & Badlands',
    sections: [
      {
        type: 'text-banner',
        heading: 'Two Wheels, Endless Horizons',
        bodyHtml:
          '<p>Saskatchewan offers far more than flat prairie roads. Carve wooded single-track ridges in Buffalo Pound Provincial Park and Cypress Hills Interprovincial Park, tour historic riverbanks along Saskatoon’s Meewasin Trail and Regina’s Wascana Centre, or pack your gravel bike for multi-day bikepacking under wide living skies.</p>',
      },
      {
        type: 'two-column-images',
        items: [
          {
            imageUrl: '/official-media/things-to-do-outdoor-act-buffalo-pound---mitch-serbu---june-2022-14-large-ee96549d24.jpg',
            alt: 'Mountain biker descending valley single-track at Buffalo Pound Provincial Park',
            caption: 'Flowing valley single-track trails at Buffalo Pound Provincial Park',
            location: 'Buffalo Pound Provincial Park',
            zone: 'Prairie Life & City Lights',
          },
          {
            imageUrl: '/official-media/things-to-do-outdoor-act-biking_remai-medium-d45f29dd5b.jpg',
            alt: 'Cyclists riding along the Meewasin Valley Trail near Remai Modern in Saskatoon',
            caption: 'Scenic riverside e-bike and pathway riding along the Meewasin Trail',
            location: 'Saskatoon',
            zone: 'Prairie Life & City Lights',
          },
        ],
      },
      {
        type: 'video',
        heading: 'Bikepacking Gap Road in Cypress Hills',
        youtubeId: 'S6v_J7P7z6s',
        caption: 'Watch riders explore scenic backcountry gravel routes connecting Cypress Hills Interprovincial Park.',
      },
      {
        type: 'content-block',
        heading: 'Did You Know?',
        bodyHtml:
          '<p>The Meewasin Valley Trail spans over 105 kilometres along the South Saskatchewan River, linking downtown Saskatoon, Wanuskewin Heritage Park, and quiet riverbank lookouts. In winter, local trail clubs groom single-track corridors across Prince Albert, Saskatoon, and Cypress Hills for fat-biking adventures.</p>',
        imageUrl: '/official-media/things-to-do-outdoor-act-biking_dyk-89401b81c1.jpg',
        alt: 'Cyclist enjoying an autumn ride on Saskatchewan parkland trails',
        location: 'Cypress Hills Interprovincial Park',
        ctaHref: '/trip-planning/experience-providers/outdoor-adventure',
        ctaLabel: 'Browse Outdoor Adventure Operators',
      },
      {
        type: 'split-banner',
        heading: 'Gravel Touring & Bikepacking Routes',
        bodyHtml:
          '<p>Experience solitude and big-sky vistas along the Badlands Parkway in Grasslands National Park, the Gap Road corridor in Cypress Hills, and rolling parkland routes around Duck Mountain and Moose Mountain Provincial Parks.</p>',
        imageUrl: '/official-media/things-to-do-outdoor-act-cypress-bike-packing-70-small-fdab710df7.jpg',
        alt: 'Bikepacking gear loaded for a multi-day Cypress Hills gravel ride',
        ctaHref: '/places-to-go/parks/provincial-parks',
        ctaLabel: 'Explore Provincial Parks',
      },
      {
        type: 'card-grid',
        style: 'cta-banner',
        backgroundImage: '/official-media/things-to-do-outdoor-act-oa03107-large-ef4b386b19.jpg',
        heading: 'Start Planning Your Cycling Trip',
        subheading: 'Pair your favourite trails with nearby stays, campgrounds, and seasonal offers.',
        cards: [
          {
            title: 'Outdoor Adventure Providers',
            imageUrl: '/official-media/things-to-do-outdoor-act-screenshot-2025-02-19-at-43305-pm-ae86455ff3.png',
            href: '/trip-planning/experience-providers/outdoor-adventure',
          },
          {
            title: 'Campgrounds & Parks',
            imageUrl: '/official-media/familyfriendlycamping_thumbnail.jpg',
            href: '/trip-planning/experience-providers/camping',
          },
          {
            title: 'Travel Offers & Packages',
            imageUrl: '/official-media/dsc07566-large.jpg',
            href: '/trip-planning/travel-offers',
          },
        ],
      },
    ],
  },
  '/photo-contest': {
    path: '/photo-contest',
    heroHeading: 'ExploreSask Photo Contest',
    heroSubheading:
      'Celebrating the photographers and storytellers capturing Saskatchewan’s living skies, wildlife, prairies, woods and water, communities, and winter magic.',
    heroImage: '/official-media/photo-contest-exploresask-photo-contest-grand-prize-winner-202-3fad59d636.jpg',
    heroAlt: 'ExploreSask Photo Contest Grand Prize Winning Photograph',
    heroLocation: 'Saskatchewan',
    sections: [
      {
        type: 'richtext',
        html: '<p>Every year, the <strong>ExploreSask Photo Contest</strong> invites photographers from across Saskatchewan and beyond to share the people, wildlife, horizons, lakes, and four-season moments that make this province unforgettable. Explore winning photographs across Wildlife, People &amp; Places, Prairie, Winter, Woods &amp; Water, and Video categories.</p><p>Tag your favourite Saskatchewan photographs on social media with <strong>#ExploreSask</strong> for a chance to be featured across Tourism Saskatchewan’s galleries and seasonal travel guides.</p>',
      },
      {
        type: 'split-banner',
        heading: 'Watch the Winning Video & Explore Full Category Galleries',
        bodyHtml:
          '<p>Meet the 2026 Grand Prize, Category, Honourable Mention, and Video winners photographed from Grasslands National Park to Martins Lake and Crooked Lake.</p>',
        imageUrl: '/official-media/photo-contest-photo-cont-winding-river-crooked-lake-43368312ad.jpg',
        alt: 'Winding river at Crooked Lake — Woods & Water Category Winner',
        ctaHref: '/photo-contest/photo-contest-winners',
        ctaLabel: 'View 2026 Photo Contest Winners',
      },
      {
        type: 'crowdriff',
        code: 'exploresask-photo-contest',
        title: 'ExploreSask Photo Contest Gallery',
      },
    ],
  },
  '/photo-contest/photo-contest-winners': {
    path: '/photo-contest/photo-contest-winners',
    heroHeading: '2026 ExploreSask Photo Contest Winners',
    heroSubheading:
      'Congratulations to the talented photographers honoured across Grand Prize, Wildlife, People & Places, Prairie, Winter, Woods & Water, and Video.',
    heroImage: '/official-media/photo-contest-photo-cont-riv09728-153cbfee93.jpg',
    heroAlt: '2026 ExploreSask Photo Contest Grand Prize & Wildlife Winner by Scott Montgomery',
    heroLocation: 'Between Northside & Spruce Home, SK',
    heroZone: 'Unlimited Lakes & Parkland',
    sections: [
      {
        type: 'text-banner',
        heading: 'Grand Prize & Category Winning Photographs',
        bodyHtml:
          '<p>Selected from thousands of submissions captured across all four Travel Zones, these photographs celebrate Saskatchewan’s wildlife, communities, prairie storms, frozen winters, and winding northern waterways.</p>',
      },
      {
        type: 'image',
        imageUrl: '/official-media/photo-contest-photo-cont-riv09728-153cbfee93.jpg',
        alt: 'Grand Prize & Wildlife Winner — Scott Montgomery',
        caption: 'Grand Prize & Wildlife Category Winner — Photograph by Scott Montgomery',
        location: 'Between Northside & Spruce Home, SK',
        zone: 'Unlimited Lakes & Parkland',
      },
      {
        type: 'two-column-images',
        items: [
          {
            imageUrl: '/official-media/photo-contest-photo-cont-snowbirds1-f13236fa38.jpg',
            alt: 'People & Places Category Winner by Chad Letain in Moose Jaw',
            caption: 'People & Places Winner — Chad Letain',
            location: 'Moose Jaw, SK',
            zone: 'Prairie Life & City Lights',
          },
          {
            imageUrl: '/official-media/photo-contest-photo-cont-_jk_7790-5ee13b200e.jpg',
            alt: 'Prairie Category Winner by John Krause in Grasslands National Park',
            caption: 'Prairie Winner — John Krause',
            location: 'Grasslands National Park, SK',
            zone: 'Living Skies & Badlands',
          },
        ],
      },
      {
        type: 'two-column-images',
        items: [
          {
            imageUrl: '/official-media/photo-contest-photo-cont-nov27_10_winter-0520715998.jpg',
            alt: 'Winter Category Winner by Jeff Wizniak in Saskatoon',
            caption: 'Winter Winner — Jeff Wizniak',
            location: 'Saskatoon, SK',
            zone: 'Prairie Life & City Lights',
          },
          {
            imageUrl: '/official-media/photo-contest-photo-cont-winding-river-crooked-lake-43368312ad.jpg',
            alt: 'Woods & Water Category Winner by Lee Miller at Crooked Lake',
            caption: 'Woods & Water Winner — Lee Miller',
            location: 'Crooked Lake, SK',
            zone: 'Prairie Life & City Lights',
          },
        ],
      },
      {
        type: 'video',
        heading: '2026 Video Category Winner',
        youtubeId: 'DBJunJOvzRo',
        caption: '2026 ExploreSask Photo Contest Video Winner — Martins Lake, Saskatchewan',
      },
    ],
  },
};
