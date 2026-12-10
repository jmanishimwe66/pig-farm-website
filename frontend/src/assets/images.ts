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
import serviceOrganicManure from "./images/service-organic-manure.jpeg"
import heroVideo from "./video/hero video.webm"

/**
 * Site image map. Physical files: src/assets/images/farm-01.jpg … farm-11.jpg
 * See IMAGE_SLOTS.md for which slot feeds which section (easy to swap later).
 */
export const images = {
  hero: heroPng,
  heroVideo,

  /** About: housing · Impact: barn */
  pigFacing: farm10,
  /** About: water · Impact: breeds photo */
  pigsPair: farm02,
  /** About: drinkers */
  pigStanding: farm03,
  /** Services: B2B / commercial pigs */
  pigsGroup: farm05,
  serviceBreedingStock: farm04,
  serviceHouseholdPigs: farm06,
  serviceOrganicManure,

  /** Manure, regen, backdrop-style shots */
  manureSustainability: farm07,
  unsplashServicesBackdrop: farm07,
  /** Wide farm / visits / land */
  pigFieldWide: farm08,
  unsplashVisionFarmland: farm08,
  unsplashWhatWeDoLand: farm08,

  /** Story beginning / yards */
  pigletsYard: farm09,
  unsplashStoryStart: farm09,

  /** Young stock · shop breeding product */
  pigletWeaning: farm01,
  pigletBabyFace: farm10,

  /** Close-ups / profile accents */
  pigCloseupTall: farm11,
  pigProfileTall: farm11,

  unsplashWhatWeDo: farm05,
} as const

export type SiteImageKey = keyof typeof images