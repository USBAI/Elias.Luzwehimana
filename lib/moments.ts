/* The gallery in About me: Eliass's photos, whole and unedited, laid out by hand.
   wide / tall: x and y of the centre in % of the page, width in % of the page height (wide)
   or of the page width (tall), and the tilt in degrees. */
type Place = [x: number, y: number, width: number, tilt: number];
export type Moment = { id: string; alt: string; ratio: number; wide: Place; tall: Place; z: number };

export const moments: Moment[] = [
  { id: "jetty", alt: "White jetties over black water at night, with lit houses across the bay", ratio: 0.75, wide: [46, 10, 34, 5], tall: [9, 31, 40, -8], z: 2 },
  { id: "office", alt: "A wet stone street beside a white, angular office building", ratio: 0.75, wide: [5, 36, 32, 7], tall: [88, 14, 42, 7], z: 3 },
  { id: "branches", alt: "Bare trees at night with city lights behind them", ratio: 0.75, wide: [97, 94, 32, 8], tall: [96, 50, 36, 9], z: 2 },
  { id: "tree", alt: "A crooked tree above a city at night", ratio: 0.75, wide: [47, 99, 34, 9], tall: [6, 52, 38, 6], z: 3 },
  { id: "lake", alt: "City lights and a yellow sky mirrored in still water", ratio: 0.75, wide: [83, 17, 34, -6], tall: [50, 92, 40, 4], z: 3 },
  { id: "tower", alt: "A castle tower lit red behind black trees", ratio: 0.75, wide: [67, 84, 34, -8], tall: [94, 90, 40, -8], z: 4 },
  { id: "badge", alt: "A Telia consultant badge and a Symetri pen on a table", ratio: 0.75, wide: [97, 45, 30, -9], tall: [56, 88, 34, 8], z: 5 },
  { id: "track", alt: "Two runners on a red track at dusk", ratio: 0.75, wide: [9, 80, 36, -7], tall: [16, 89, 44, -7], z: 6 },
  { id: "scrapathon", alt: "The participants of Scrapathon, gathered in front of the screen", ratio: 1.333, wide: [21, 23, 60, -5], tall: [40, 13, 80, -5], z: 5 },
  { id: "dais", alt: "Elias in conversation across a table", ratio: 0.75, wide: [67, 23, 38, 6], tall: [76, 30, 48, 6], z: 6 },
  { id: "portrait", alt: "Elias in a black hoodie", ratio: 0.992, wide: [27, 83, 37, 6], tall: [25, 69, 50, 6], z: 7 },
  { id: "friends", alt: "Elias and a friend in sunglasses under a chandelier", ratio: 0.75, wide: [84, 73, 38, 7], tall: [77, 68, 48, -6], z: 7 },
  { id: "talking", alt: "Elias on a chair in a living room, talking", ratio: 1.055, wide: [50, 59, 51, -3], tall: [42, 43, 74, -3], z: 8 },
];
