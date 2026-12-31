import heroPng from "./hero.png"
import farm01 from "./images/farm-01.jpg"
import farm02 from "./images/farm-02.jpg"
import farm03 from "./images/farm-03.jpg"
import farm04 from "./images/farm-04.jpg"
import farm05 from "./images/farm-05.jpg"
import farm06 from "./images/farm-06.jpg"
import farm07 from "./images/farm-07.jpg"
import farm08 from "./images/farm-08.jpg"
import farm09 from "./images/farm-09.jpg"
import farm10 from "./images/farm-10.jpg"
import farm11 from "./images/farm-11.jpg"
import aboutHeroTeam from "./images/about-hero-team.png"
import shopHeroPigs from "./images/shop-hero-pigs.png"
import serviceOrganicManure from "./images/service-organic-manure.jpeg"
import serviceFarmVisit from "./images/service-farm-visit.jpg"
import heroVideo from "./video/hero video.webm"

/**
 * Site image map. Physical files: src/assets/images/farm-01.jpg … farm-11.jpg
 * See IMAGE_SLOTS.md for which slot feeds which section (easy to swap later).
 */
export const images = {
  hero: heroPng,
  heroVideo,

  pigFacing: farm10,
  pigsPair: farm02,
  pigStanding: farm03,
  pigsGroup: farm05,
  serviceBreedingStock: farm04,
  serviceHouseholdPigs: farm06,
  serviceFarmVisit,
  serviceOrganicManure,

  manureSustainability: farm07,
  unsplashServicesBackdrop: farm07,
  pigFieldWide: farm08,
  unsplashVisionFarmland: farm08,
  unsplashWhatWeDoLand: farm08,

  pigletsYard: farm09,
  unsplashStoryStart: farm09,

  pigletWeaning: farm01,
  pigletBabyFace: farm10,

  pigCloseupTall: farm11,
  pigProfileTall: farm11,
  aboutHeroTeam,
  shopHeroPigs,

  unsplashWhatWeDo: farm05,
} as const

export type SiteImageKey = keyof typeof images