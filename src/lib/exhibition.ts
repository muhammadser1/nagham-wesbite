export type ExhibitSource = 'nagham' | 'placeholder'

export type ExhibitImage = {
  id: string
  src: string
  alt: string
  source: ExhibitSource
}

export type ExhibitRoom = {
  id: string
  label: string
  cover: string
  images: ExhibitImage[]
}

const G = '/images/gallery'
const I = '/images'

export const EXHIBIT_ROOMS: ExhibitRoom[] = [
  {
    id: 'living',
    label: 'Living Rooms',
    cover: `${G}/living-arches.jpg`,
    images: [
      { id: 'living-arches', src: `${G}/living-arches.jpg`, alt: 'Living room with arched windows, linen sofa and marble table', source: 'nagham' },
      { id: 'living-hero', src: `${I}/hero-living.jpg`, alt: 'Sunlit living room with a curved bouclé sofa and travertine tables', source: 'nagham' },
      { id: 'living-lounge', src: `${I}/lounge-evening.jpg`, alt: 'Evening lounge with a glowing oak media wall', source: 'nagham' },
      { id: 'living-kitchen', src: `${G}/kitchen-living.jpg`, alt: 'Open living room facing a stone kitchen island', source: 'nagham' },
    ],
  },
  {
    id: 'kitchen',
    label: 'Kitchens',
    cover: `${G}/kitchen-pendants.jpg`,
    images: [
      { id: 'kitchen-pendants', src: `${G}/kitchen-pendants.jpg`, alt: 'Kitchen island beneath sculptural pendant lights', source: 'nagham' },
      { id: 'kitchen-walnut', src: `${G}/kitchen-walnut.jpg`, alt: 'Walnut kitchen with a marble island and leather stools', source: 'nagham' },
      { id: 'kitchen-curve', src: `${G}/kitchen-curve.jpg`, alt: 'Kitchen with a curved stone island and oak cabinetry', source: 'nagham' },
      { id: 'kitchen-sink', src: `${G}/kitchen-sink.jpg`, alt: 'Stone splashback and bronze tap above the kitchen sink', source: 'nagham' },
      { id: 'kitchen-island-curve', src: `${G}/kitchen-island-curve.jpg`, alt: 'Curved stone waterfall edge on the kitchen island', source: 'nagham' },
      { id: 'kitchen-granite', src: `${I}/kitchen.jpg`, alt: 'Granite kitchen island with bouclé stools', source: 'nagham' },
    ],
  },
  {
    id: 'bathroom',
    label: 'Bathrooms',
    cover: `${G}/bath-tub.jpg`,
    images: [
      { id: 'bath-tub-arch', src: `${G}/bath-tub.jpg`, alt: 'Freestanding bath beneath a tiled arched niche', source: 'nagham' },
      { id: 'bath-marble', src: `${G}/bath-marble.jpg`, alt: 'Marble basin set into a walnut vanity', source: 'nagham' },
      { id: 'bath-suite', src: `${G}/bath-suite.jpg`, alt: 'Stone basin framed by curved walnut cabinetry', source: 'nagham' },
      { id: 'bath-shower-stone', src: `${G}/bath-shower.jpg`, alt: 'Walk-in shower in honed travertine', source: 'nagham' },
      { id: 'bath-wc', src: `${G}/bath-wc.jpg`, alt: 'Travertine bathroom with a wall-hung basin', source: 'nagham' },
      { id: 'bath-triptych', src: `${G}/bath-triptych.jpg`, alt: 'Travertine bathing suite with vanity, shower and WC', source: 'nagham' },
      { id: 'bath-travertine', src: `${I}/bathroom.jpg`, alt: 'Floating travertine vanity with twin basins', source: 'nagham' },
      { id: 'bath-faucet', src: `${I}/detail-faucet.jpg`, alt: 'Brushed metal spout over a travertine basin', source: 'nagham' },
    ],
  },
  {
    id: 'bedroom',
    label: 'Bedrooms',
    cover: `${I}/bedroom.jpg`,
    images: [
      { id: 'bedroom-rest', src: `${I}/bedroom.jpg`, alt: 'Bedroom with a travertine headboard wall and linen bedding', source: 'nagham' },
    ],
  },
  {
    id: 'dressing',
    label: 'Dressing Rooms',
    cover: `${I}/dressing.jpg`,
    images: [
      { id: 'dressing-atelier', src: `${I}/dressing.jpg`, alt: 'Dressing room with oak joinery, lit shelves and a stone island', source: 'nagham' },
    ],
  },
  {
    id: 'kids',
    label: 'Childhood',
    cover: `${G}/kids-play.jpg`,
    images: [
      { id: 'kids-play', src: `${G}/kids-play.jpg`, alt: 'Children’s room with house-shaped reading niches and a play rug', source: 'nagham' },
      { id: 'kids-wardrobe', src: `${I}/kids.jpg`, alt: 'Children’s room with oak wardrobes, a play table and lit shelves', source: 'nagham' },
    ],
  },
]
