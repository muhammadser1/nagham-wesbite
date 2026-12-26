export const IMG = {
  living: '/images/hero-living.jpg',
  kitchen: '/images/kitchen.jpg',
  kitchenSketch: '/images/kitchen-sketch.jpg',
  bathroom: '/images/bathroom.jpg',
  bedroom: '/images/bedroom.jpg',
  dressing: '/images/dressing.jpg',
  kids: '/images/kids.jpg',
  faucet: '/images/detail-faucet.jpg',
  lounge: '/images/lounge-evening.jpg',
  travertine: '/images/mat-travertine.jpg',
  oak: '/images/mat-oak.jpg',
  granite: '/images/mat-granite.jpg',
  boucle: '/images/mat-boucle.jpg',
  walnut: '/images/mat-walnut.jpg',
  featureStone: '/images/mat-feature-stone.jpg',
  veneer: '/images/mat-veneer.jpg',
  bronze: '/images/mat-bronze.jpg',
  linen: '/images/mat-linen.jpg',
  plaster: '/images/mat-plaster.jpg',
} as const

export const HOME_IMG = IMG.living

export type Room = {
  id: string
  galleryId: string
  title: string
  img: string
  caption: string
  note: string
}

export const GALLERY_OPEN_EVENT = 'nagham-open-gallery'

export function openGallery(id: string) {
  window.dispatchEvent(new CustomEvent(GALLERY_OPEN_EVENT, { detail: id }))
}

export const ROOMS: Room[] = [
  {
    id: 'living',
    galleryId: 'living',
    title: 'Living',
    img: IMG.living,
    caption: 'Travertine, fluted oak and light that moves slowly through the day.',
    note: 'Residence Layla',
  },
  {
    id: 'kitchen',
    galleryId: 'kitchen',
    title: 'Kitchen',
    img: IMG.kitchen,
    caption: 'A granite monolith at the heart of the home, framed in warm oak.',
    note: 'Villa Rima',
  },
  {
    id: 'bath',
    galleryId: 'bathroom',
    title: 'Bathing',
    img: IMG.bathroom,
    caption: 'A single block of travertine, floating on a line of warm light.',
    note: 'The Travertine House',
  },
  {
    id: 'bedroom',
    galleryId: 'bedroom',
    title: 'Rest',
    img: IMG.bedroom,
    caption: 'Stone, linen and silence — a room designed for slow mornings.',
    note: 'Maison Sahar',
  },
  {
    id: 'dressing',
    galleryId: 'dressing',
    title: 'Dressing',
    img: IMG.dressing,
    caption: 'Every shelf lit, every object given its quiet place.',
    note: 'Atelier Dressing',
  },
  {
    id: 'kids',
    galleryId: 'kids',
    title: 'Childhood',
    img: IMG.kids,
    caption: 'Soft forms and gentle tones for the smallest residents.',
    note: "Noor's Room",
  },
]

export type Material = {
  id: string
  name: string
  latin: string
  img: string
  tone: string
  roughness: number
  metalness: number
  bump: number
  origin: string
  finish: string
  used: string
  text: string
}

export const MATERIAL_SELECT_EVENT = 'nagham-select-material'
export const MATERIAL_FOCUS_EVENT = 'nagham-focus-material'

export function selectMaterial(id: string) {
  window.dispatchEvent(new CustomEvent(MATERIAL_SELECT_EVENT, { detail: id }))
}

export function focusSelectedMaterial() {
  window.dispatchEvent(new Event(MATERIAL_FOCUS_EVENT))
}

export const MATERIALS: Material[] = [
  {
    id: 'travertine',
    name: 'Travertine',
    latin: 'Roman Classico',
    img: IMG.travertine,
    tone: '#d8c4a2',
    roughness: 0.82,
    metalness: 0,
    bump: 0.035,
    origin: 'Tivoli, Italy',
    finish: 'Honed, unfilled',
    used: 'Feature walls · Vanities · Plinths',
    text: 'Porous, warm and ancient. It carries the slow memory of water — we use it wherever a room should feel grounded.',
  },
  {
    id: 'feature-stone',
    name: 'Feature Stone',
    latin: 'Crystal veined marble',
    img: IMG.featureStone,
    tone: '#d9cfc3',
    roughness: 0.18,
    metalness: 0.04,
    bump: 0.014,
    origin: 'Carrara, Italy',
    finish: 'Polished',
    used: 'Vanities · Feature walls · Tables',
    text: 'Light marble with a crystal vein. It catches daylight in thin, irregular lines and gives a quiet room its one strong gesture.',
  },
  {
    id: 'oak',
    name: 'Fluted Oak',
    latin: 'Quercus robur',
    img: IMG.oak,
    tone: '#c49a68',
    roughness: 0.62,
    metalness: 0,
    bump: 0.09,
    origin: 'Burgundy, France',
    finish: 'Natural matt oil',
    used: 'Panelling · Joinery · Wardrobes',
    text: 'Vertical rhythm. Reeded timber turns daylight into a quiet pattern that shifts with every hour.',
  },
  {
    id: 'veneer',
    name: 'Oak Veneer',
    latin: 'Soft warm oak',
    img: IMG.veneer,
    tone: '#b08962',
    roughness: 0.58,
    metalness: 0,
    bump: 0.04,
    origin: 'Burgundy, France',
    finish: 'Natural matt lacquer',
    used: 'Cabinetry · Wall panels · Doors',
    text: 'A continuous oak skin, warmer and quieter than solid timber. We use it where a room should feel wrapped rather than constructed.',
  },
  {
    id: 'granite',
    name: 'Granite',
    latin: 'Bianco Fleck',
    img: IMG.granite,
    tone: '#e2d7c5',
    roughness: 0.16,
    metalness: 0.05,
    bump: 0.012,
    origin: 'Espírito Santo, Brazil',
    finish: 'Polished',
    used: 'Islands · Counters · Splashbacks',
    text: 'An ivory ground scattered with walnut and black crystals — durable, luminous, alive under daylight.',
  },
  {
    id: 'bronze',
    name: 'Champagne Bronze',
    latin: 'Brushed metal',
    img: IMG.bronze,
    tone: '#b08a62',
    roughness: 0.34,
    metalness: 0.86,
    bump: 0.02,
    origin: 'Brescia, Italy',
    finish: 'Brushed champagne',
    used: 'Taps · Handles · Light fittings',
    text: 'A warm metal, brushed rather than polished. It draws a fine line of light across stone and timber without shouting.',
  },
  {
    id: 'boucle',
    name: 'Bouclé',
    latin: 'Looped wool',
    img: IMG.boucle,
    tone: '#eee5d6',
    roughness: 1,
    metalness: 0,
    bump: 0.11,
    origin: 'Flanders, Belgium',
    finish: 'Undyed, looped',
    used: 'Seating · Ottomans · Headboards',
    text: 'The softest counterpoint to stone. Bouclé invites the hand and makes minimal rooms feel embracing.',
  },
  {
    id: 'linen',
    name: 'Woven Linen',
    latin: 'Taupe weave',
    img: IMG.linen,
    tone: '#b7a48c',
    roughness: 0.96,
    metalness: 0,
    bump: 0.08,
    origin: 'Flanders, Belgium',
    finish: 'Woven, undyed',
    used: 'Curtains · Cushions · Headboards',
    text: 'A dry, honest weave. Linen softens daylight and gives upholstery a quieter texture than wool.',
  },
  {
    id: 'walnut',
    name: 'Walnut',
    latin: 'Juglans nigra',
    img: IMG.walnut,
    tone: '#6a4730',
    roughness: 0.48,
    metalness: 0,
    bump: 0.02,
    origin: 'Appalachia, USA',
    finish: 'Satin hard-wax oil',
    used: 'Doors · Shelving · Furniture',
    text: 'Depth and warmth. A single walnut gesture anchors a pale palette and gives it its character.',
  },
  {
    id: 'plaster',
    name: 'Clay Plaster',
    latin: 'Warm mineral finish',
    img: IMG.plaster,
    tone: '#c4ae98',
    roughness: 0.9,
    metalness: 0,
    bump: 0.045,
    origin: 'Puglia, Italy',
    finish: 'Hand-troweled',
    used: 'Walls · Niches · Ceilings',
    text: 'A warm clay skin for the walls. It holds light softly and lets the harder materials sit in a quieter field.',
  },
]
