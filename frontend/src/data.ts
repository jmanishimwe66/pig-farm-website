import { images } from "./assets/images.ts"
import { shopToolbarBucket } from "./lib/shopFilters.ts"
import type {
  AboutPanel,
  CatalogItem,
  FarmBlogPost,
  ImpactTile,
  SearchEntry,
  ServiceCard,
  ShopCategory,
  ShopProduct,
  ShopToolbarFilterId,
} from "./types.ts"

export const FARM_NAME = "Strong Livestock"
export const FARM_PHONE = "+250783839970"
export const FARM_PHONE_DISPLAY = "+250 783 839 970"
export const FARM_WHATSAPP = "250783839970"
export const FARM_EMAIL = "desk@stronglivestock.rw"
export const FARM_HOURS = "By appointment · 7:00 AM – 6:00 PM"
export const FARM_LOCATION = "Rugerero, Rubavu, Rwanda"

export const topBarTagline =
  "A growing pig business in Rugerero building a sustainable farm—pigs, manure, and regenerative crops."

export const navItems = [
  { id: "home", label: "Home", href: "/" },
  { id: "about", label: "About", href: "/about" },
  { id: "farm-life", label: "Farm Life", href: "/farm-life" },
  { id: "shop", label: "Shop", href: "/shop" },
] as const

export const heroCopy = {
  poster: images.hero,
  title: "Commercial pig farming. Built on better systems.",
  subtitle:
    "Strong Livestock is building a modern pig production business in Rugerero, Rwanda, with upgraded infrastructure, disciplined management, and a long-term commitment to reliable livestock supply.",
  primaryCta: "View products",
  secondaryCta: "Explore our services",
  video: images.heroVideo,
  videoLabel: "Farm livestock video — Strong Livestock pig farming",
} as const

export const aboutIntro =
  "We started in March 2024 with two pigs on land provided by our mother. What began after high school is growing into a farm with a bigger purpose: produce pigs, use our land better, and create more income opportunities."

export const impactTiles: readonly ImpactTile[] = [
  {
    id: "barn",
    kind: "image",
    image:
      "https://res.cloudinary.com/efzpryhb/image/upload/v1796078004/P1024997_converted_iusls1.avif",
    alt: "Daily livestock care on the Strong Livestock farm",
  },
  {
    id: "started",
    kind: "stat",
    label: "Our story",
    text: "Founded in 2024 in Rugerero—two pigs, a herd that grew past 50, then a pause to rebuild pens, water, and breeding plans before expanding again.",
    href: "/about",
    tone: "cream",
    ctaLabel: "About us",
  },
  {
    id: "breeds",
    kind: "image",
    image: images.pigsPair,
    alt: "Healthy pigs raised on the farm in Rugerero",
  },
  {
    id: "apart",
    kind: "stat",
    label: "What sets our farm apart",
    items: [
      "Integrated pig and crop farming",
      "Automated watering systems",
      "Digital farm records",
    ],
    href: "/farm-life",
    tone: "gold",
    ctaLabel: "Explore farm life",
  },
]

export const aboutSectionHeading = "Why Strong Livestock?" as const

export const aboutPanels: readonly AboutPanel[] = [
  {
    id: "housing",
    title: "Improved pig housing",
    text: "We rebuilt our pens with a clearer layout, stronger partitions, and room to grow the herd without crowding. Better airflow and drainage keep the pens cleaner and pigs more comfortable day to day. Handling is safer for the team, with wider alleys and practical gates for moving stock. Stronger biosecurity between groups reduces stress and disease risk as we scale. This housing is the foundation for reliable commercial production in Rugerero.",
    image: {
      src: images.pigFacing,
      alt: "Improved pig housing at Strong Livestock",
    },
    href: "/about",
    ctaLabel: "About us",
  },
  {
    id: "water",
    title: "Reliable water",
    text: "A dependable on-farm water system means we no longer lose hours hauling water by hand. Pigs drink when they need to, which supports growth, health, and calmer daily routines. The setup frees the team to focus on feeding, cleaning, and accurate records instead of constant water runs. Steady supply also makes it easier to plan expansion without worrying about dry periods. Reliable water is basic infrastructure—and we treat it as essential farm operations.",
    image: {
      src: images.pigsPair,
      alt: "Pigs with reliable water on the farm",
    },
    href: "/about",
    ctaLabel: "About us",
  },
  {
    id: "drinkers",
    title: "Automated drinkers",
    text: "Automated drinkers keep fresh water at the pen so every group can drink without waiting on a bucket round. Less manual work through the day means fewer missed checks and more consistent care. Cleaner, steady access supports healthier stock and better feed conversion over time. The system scales with the herd as we add pens and breeding plans. It is a simple upgrade that pays off in routine, animal welfare, and farm discipline.",
    image: {
      src: images.pigStanding,
      alt: "Automated drinkers and daily farm routines",
    },
    href: "/#services",
    ctaLabel: "Explore our services",
  },
]

export const servicesHeading = {
  title: "What we offer",
} as const

/** High-level offerings (About page). */
export const shopCategories: readonly ShopCategory[] = [
  {
    id: "pigs",
    label: "Live pigs & breeding stock",
    description:
      "B2B live pigs sold per kg to butcheries and meat traders; households and breeding buyers pay a fixed price by size.",
    href: "/shop",
  },
  {
    id: "manure",
    label: "Organic manure",
    description: "Organic manure fertilizer for crop farmers—sold by the kilogram.",
    href: "/shop/other-farm",
  },
  {
    id: "regen",
    label: "Regenerative farming",
    description: "Farm visits and learning tied to our five-hectare regenerative plans.",
    href: "/shop/other-farm",
  },
]

/** Shop toolbar — four customer-facing groups (sale_type for pigs; manure/regen → other farm). */
export const shopToolbarFilters: readonly {
  id: ShopToolbarFilterId
  label: string
  description: string
  href: string
}[] = [
  {
    id: "piglet",
    label: "Piglet",
    description: "Young pigs for farmers and growers—confirm price and availability with the farm.",
    href: "/shop/piglet",
  },
  {
    id: "b2b",
    label: "B2B pig",
    description: "Live pigs for butcheries and meat traders, sold by weight (per kg).",
    href: "/shop/b2b",
  },
  {
    id: "breeding-household",
    label: "Breeding & household pig",
    description: "Breeding stock and pigs for families—priced by animal or size.",
    href: "/shop/breeding-household",
  },
  {
    id: "other-farm",
    label: "Other farm product",
    description: "Manure, farm visits, and other produce from Strong Livestock.",
    href: "/shop/other-farm",
  },
]

export const serviceCards: readonly ServiceCard[] = [
  {
    id: "b2b",
    title: "Commercial live pigs",
    detail:
      "Livestock for butcheries, traders, and other commercial buyers. Contact us for current stock and purchasing arrangements.",
    image: images.pigsGroup,
    alt: "Live pigs for butcheries and meat traders",
    href: "/shop/b2b",
    category: "pigs",
  },
  {
    id: "breeding",
    title: "Piglets & breeding stock",
    detail:
      "Piglets and breeding stock for farmers and growers. Ask about current animals, size, and price.",
    image: images.serviceBreedingStock,
    alt: "Breeding stock for farmers and livestock producers",
    href: "/shop/piglet",
    category: "pigs",
  },
  {
    id: "household",
    title: "Farm visits & consulting",
    detail:
      "Visit the farm and get practical advice on pig care, housing, and day-to-day management. Book a consultation to arrange a visit.",
    image: images.serviceFarmVisit,
    alt: "Farm visit and consulting at Strong Livestock",
    href: "/consultation",
    category: "regen",
  },
  {
    id: "manure",
    title: "Organic manure",
    detail:
      "Organic manure for crop farmers, sold by the kilogram. Confirm current stock and pickup with the farm.",
    image: images.serviceOrganicManure,
    alt: "Organic manure fertilizer for crop farmers",
    href: "/shop/other-farm",
    category: "manure",
  },
]

/** Backdrop for the landing services section (Unsplash farm/livestock photo). */
export const servicesBackdrop = images.unsplashServicesBackdrop

export const shopIntro = {
  title: "Farm shop",
  ctaLabel: "Shop now",
  ctaHref: "/shop",
  pageTitle: "Farm shop",
  pageLead:
    "Live pigs, organic manure, and farm offerings from Rugerero. Send a buy request and we confirm stock and price.",
  pageParagraphs: [
    "Strong Livestock raises and sells pigs from our farm in Rugerero. Ask about live stock, manure for soil fertility, and upcoming crop produce as we grow regenerative farming on our five hectares.",
  ],
} as const

export const shopProducts: readonly ShopProduct[] = [
  {
    id: "b2b-live-pigs",
    name: "B2B live pigs",
    detail: "Live pigs for butcheries and meat traders—sold by weight (per kg)",
    image: images.pigsGroup,
    alt: "Live pigs for B2B sale at Strong Livestock",
    category: "pigs",
    saleType: "commercial_live",
    pricingMode: "per_kg",
    priceRwf: 2000,
    minKg: 30,
    reviews: 12,
  },
  {
    id: "household-pigs",
    name: "Household pigs",
    detail: "Pigs for households and families—final price depends on size and weight",
    image: images.serviceHouseholdPigs,
    alt: "Pigs ready for household buyers",
    category: "pigs",
    saleType: "household",
    pricingMode: "fixed",
    priceRwf: 35000,
    priceRwfMax: 55000,
    reviews: 10,
  },
  {
    id: "breeding-stock",
    name: "Breeding Stock",
    detail: "Pigs for farmers and livestock producers—price varies by animal",
    image: images.pigletWeaning,
    alt: "Breeding stock for farmers and producers",
    category: "pigs",
    saleType: "range_quote",
    pricingMode: "fixed",
    priceRwf: 60000,
    priceRwfMax: 120000,
    reviews: 8,
  },
  {
    id: "organic-manure",
    name: "Organic Manure",
    detail: "Fertilizer for crop farmers—sold by the kilogram",
    image: images.serviceOrganicManure,
    alt: "Organic pig manure for crop farmers",
    category: "manure",
    saleType: "per_kg",
    pricingMode: "per_kg",
    priceRwf: 150,
    minKg: 1,
    reviews: 6,
  },
  {
    id: "farm-visit",
    name: "Farm Visits & Consulting",
    detail: "Learn practical skills from our growing regenerative pig farm",
    image: images.serviceFarmVisit,
    alt: "Visitors learning practical farming at Strong Livestock",
    category: "regen",
    saleType: "range_quote",
    pricingMode: "fixed",
    priceRwf: 15000,
    priceRwfMax: 45000,
    reviews: 5,
  },
  {
    id: "piglet",
    name: "Piglet",
    detail: "Young pigs for farmers and growers—confirm price and availability with the farm",
    image: images.pigletsYard,
    alt: "Piglets at Strong Livestock",
    category: "pigs",
    saleType: "piglet",
    pricingMode: "fixed",
    priceRwf: 40000,
    priceRwfMax: 50000,
    reviews: 4,
  },
]

export const aboutPage = {
  eyebrow: "About us",
  heroTitle: "Strong Livestock",
  /** Single block for page hero — keeps hero height tight */
  heroLead:
    "A growing pig farm in Rugerero, Rwanda. Since March 2024 we have improved housing and water and are building regenerative farming on five hectares.",
  heroParagraphs: [
    "We are a growing pig business based in Rugerero, Rwanda. We started in March 2024 with just two pigs on land generously provided by our mother.",
    "What began as a small idea after finishing high school is growing into a farm with a bigger purpose: to produce pigs, use our land better, and create more income opportunities.",
    "We improve housing and water, use manure wisely for soil fertility, and are building regenerative crop production on our five hectares—so animals and land support each other.",
  ],
  heroImages: [
    {
      src: "https://res.cloudinary.com/efzpryhb/image/upload/v1796078004/P1024997_converted_iusls1.avif",
      alt: "Strong Livestock team at daily care and housing in Rugerero",
    },
    {
      src: images.pigCloseupTall,
      alt: "Pigs raised on the farm in Rugerero",
    },
  ],
  valuesSection: {
    headingParts: [
      { text: "Strong Livestock is built on a simple idea: ", emphasis: false },
      { text: "better farm systems", emphasis: true },
      { text: " should feel clear, ", emphasis: false },
      { text: "not overwhelming.", emphasis: true },
      { text: " We focus on how real days unfold in Rugerero.", emphasis: false },
    ],
    cards: [
      {
        id: "clarity",
        title: "Clarity",
        description: "Housing, water, and biosecurity are organized so buyers and visitors know what we stand behind.",
      },
      {
        id: "adaptability",
        title: "Adaptability",
        description: "Herds, markets, and seasons change— we improve pens, records, and plans as we learn.",
      },
      {
        id: "focus",
        title: "Focus",
        description: "Pigs, manure, and crops work as one system on five hectares, without wasted effort.",
      },
    ],
  },
  stats: [
    { value: "2024", label: "Year we started with two pigs on family land" },
    { value: "5 ha", label: "Farm land for pigs, compost, and crops" },
    { value: "3", label: "Ways to work with us—pigs, manure, and regen" },
    { value: "Daily", label: "Care, biosecurity, and better farm practice" },
  ],
  expertise: {
    badge: "Our farm",
    title: "Building a well managed farm for animals and land",
    text: "We invest in better pens, a reliable water system, biosecurity, and stronger management of farm resources. Pig farming and crop production should support each other—manure for soil, land for more income.",
    image: {
      src: images.pigsPair,
      alt: "Pigs raised with care at Strong Livestock",
    },
  },
  offerings: {
    title: "Explore what we offer from the farm",
    image: {
      src: "https://res.cloudinary.com/efzpryhb/image/upload/v1798709382/Armstrong_inspecting_livestock_in_pens_-_P1128663_smrh45.jpg",
      alt: "Healthy stock and regenerative plans on the farm",
    },
  },
  improvements: [
    "Improved pig pens for healthier, more comfortable animals",
    "Reliable water system to reduce buying and transporting water",
    "Biosecurity and better animal care practices",
    "Stronger management of farm resources and records",
  ],
  nextSteps: [
    "Keep improving housing, care, and biosecurity",
    "Strengthen water, feeding, and farm management",
    "Track costs, sales, and profits for better decisions",
    "Grow crops and compost manure well",
    "Build relationships with local butcheries and buyers",
    "Train other farmers in practical skills over time",
  ],
} as const

/** Featured products shown on the landing shop strip (same card UI as the full shop). */
export const featuredShopProducts = shopProducts.slice(0, 3)

export const catalog: readonly CatalogItem[] = shopProducts.map((product) => ({
  id: product.id,
  name: product.name,
  detail: product.detail,
  href: `/shop/${shopToolbarBucket(product)}`,
}))

export const interests = [
  "B2B live pigs (per kg)",
  "Household pigs (fixed by size)",
  "Breeding stock (fixed by size)",
  "Organic manure (per kg)",
  "Farm visit / training",
] as const

export const farmLife = {
  eyebrow: "From the farm blog",
  title: "Rethinking pig farming in Rwanda. One step at a time.",
  heroLead:
    "Stories from Rugerero on how we care for pigs, improve the farm, and plan crops alongside livestock.",
  text: "At Strong Livestock, farming is not just about raising animals. It is about using our resources wisely, improving housing and water, and growing crops that work with our pigs.",
  posts: [
    {
      id: "our-story",
      title: "How we started with two pigs",
      excerpt: "March 2024 in Rugerero—family land, a small idea, and a bigger purpose.",
      body: "We are Strong Livestock, a pig farming business based in Rugerero, Rwanda. We started our journey in March 2024 with just two pigs on land generously provided by our mother. What began as a small idea after finishing high school is growing into a business with a bigger purpose: to produce pigs, use our land better, and create more income opportunities. Every improvement we make—pens, water, biosecurity—builds on that first step.",
      cover: { src: images.pigletsYard, alt: "Early pig farming at Strong Livestock" },
      gallery: [
        { src: images.pigsGroup, alt: "Pigs in our improving pens" },
        { src: images.pigletWeaning, alt: "Young stock on the farm" },
        { src: images.pigletBabyFace, alt: "Calm handling of young pigs" },
      ],
    },
    {
      id: "improving-farm",
      title: "Improving pens, water, and care",
      excerpt: "Better housing, a reliable water system, and stronger biosecurity.",
      body: "We are working to create a farm that is well managed, productive, and comfortable for our animals. We have invested in improving our pig pens and installing a reliable water system, reducing our dependence on buying and transporting water. We are also putting better farm practices in place, including biosecurity, good animal care, and stronger management of farm resources—alongside records of costs, sales, and profits so we can make better decisions.",
      cover: { src: images.pigFacing, alt: "Improved pens and animal care" },
      gallery: [
        { src: images.pigStanding, alt: "Feeding and daily husbandry" },
        { src: images.pigsPair, alt: "Housing improvements on the farm" },
        { src: images.pigCloseupTall, alt: "Healthy stock under better management" },
      ],
    },
    {
      id: "regenerative",
      title: "Pigs and crops working together",
      excerpt: "Five hectares, composted manure, and regenerative plans for bananas, passion fruit, and more.",
      body: "We are starting to implement regenerative agriculture on our five-hectare farm. Our plans include planting crops and trees such as bananas, passion fruit, tamarillo, and vegetables, while using properly composted pig manure to improve the soil. We want pig farming and crop production to support each other: the pigs provide manure for the crops, and the land becomes more productive and creates additional sources of income. In the future, we also want to share our experience and train other farmers in practical farming skills.",
      cover: { src: images.manureSustainability, alt: "Land ready for regenerative farming" },
      gallery: [
        { src: images.pigFieldWide, alt: "Farm land for crops and trees" },
        { src: images.pigProfileTall, alt: "Livestock that supports soil fertility" },
        { src: images.pigletsYard, alt: "Young pigs at the heart of our farm system" },
      ],
    },
  ] satisfies readonly FarmBlogPost[],
} as const

export function getFarmStoryById(id: string): FarmBlogPost | undefined {
  return farmLife.posts.find((post) => post.id === id)
}

export const contactCopy = {
  title: "Visit Strong Livestock",
  text: "Reach us in Rugerero about live pigs, manure, farm visits, or growing with us. We confirm availability and price by phone or WhatsApp.",
} as const

export const consultationCopy = {
  pageTitle: "Book a farm consultation",
  heroLead:
    "Spend hands-on days in Rugerero with our team—walk pens, water systems, feeding, and the records we use to run the farm.",
  introHeading: "Learn on a working farm—not from a slideshow",
  introText:
    "Whether you are starting with a few pigs or planning commercial scale, we host focused days on site. You see daily routines, ask questions in context, and leave with practical next steps for your own setup.",
  focusAreas: [
    {
      id: "housing",
      title: "Housing & biosecurity",
      description: "Pen layout, airflow, drainage, and safe movement between groups as the herd grows.",
    },
    {
      id: "water-feed",
      title: "Water & feeding",
      description: "Reliable drinkers, feeding programs, and routines that keep stock calm and growing.",
    },
    {
      id: "records",
      title: "Records & scaling",
      description: "Costs, sales, and simple records so you can decide when and how to expand.",
    },
  ],
  bookingHeading: "Reserve your dates",
  bookingAside:
    "After you submit, the farm desk receives your request by email and WhatsApp opens with the same booking. We confirm availability, start date, and payment—usually within one business day.",
  formTitle: "Your booking request",
  formLead: "Name and phone are required. Start date, email, and notes are optional.",
  formFootnote: "No payment on this site. We email the farm desk and open WhatsApp with your booking.",
  submitLabel: "Send booking request",
  ratePerDayUsd: 15,
  minDays: 1,
  maxDays: 14,
  dayPresets: [1, 2, 3, 5, 7],
} as const

export const searchEntries: readonly SearchEntry[] = [
  {
    href: "/",
    title: "Home",
    text: "Strong Livestock — pig farming in Rugerero, Rwanda",
  },
  {
    href: "/about",
    title: "About Strong Livestock",
    text: "Who we are, what we do, and how we are improving the farm",
  },
  {
    href: "/about",
    title: "About us",
    text: "Our farm in Rugerero—housing, water, and regenerative plans",
  },
  {
    href: "/#services",
    title: "Services",
    text: "Pig sales, manure, and regenerative farming — shop categories",
  },
  {
    href: "/shop",
    title: "Farm shop",
    text: "Live pigs, piglets, manure, and farm visits",
  },
  {
    href: "/shop/b2b",
    title: "Shop · B2B live pigs",
    text: "Live pigs for butcheries and traders (per kg)",
  },
  {
    href: "/shop/other-farm",
    title: "Shop · Manure & farm products",
    text: "Pig manure, farm visits, and more",
  },
  {
    href: "/farm-life",
    title: "Farm life",
    text: "Farm stories on starting, improving the farm, and regenerative plans",
  },
  {
    href: "/consultation",
    title: "Farm consultation",
    text: "Book hands-on days on the farm in Rugerero — availability and pricing on WhatsApp",
  },
  {
    href: "#contact",
    title: "Contact",
    text: `${FARM_PHONE_DISPLAY} · ${FARM_LOCATION}`,
  },
]
