/* The photo page before Experience: thirteen photos Eliass chose, laid out by hand.
   Two were taken with a tilted phone (skyline, sunset). Their frames are turned until the
   horizon is level, so the picture is straight and the frame is not.

   wide / tall: x and y of the centre in % of the page, width in % of the page height (wide)
   or of the page width (tall), and the tilt in degrees. */
type Place = [x: number, y: number, width: number, tilt: number];
export type Moment = { id: string; alt: string; ratio: number; wide: Place; tall: Place; z: number; level?: number };

export const joy = ["For the", "joy", "of it."];

export const moments: Moment[] = [
  { id: "hill", alt: "A wet stone path past old apple trees on a green hill", ratio: 0.75, wide: [62, 6, 36, -7], tall: [60, 8, 40, -6], z: 1 },
  { id: "jetty", alt: "White jetties fanning out over black water at night", ratio: 1.5, wide: [29, 101, 56, 6], tall: [10, 99, 60, 8], z: 2 },
  { id: "snow", alt: "Deer on a snowy field at night, the snow lit red", ratio: 1.136, wide: [91, 55, 46, 5], tall: [88, 63, 54, 6], z: 5 },
  { id: "pool", alt: "A turquoise pool under palms and jacaranda trees", ratio: 1.02, wide: [31, 11, 33, 7], tall: [27, 14, 50, 7], z: 6 },
  { id: "car", alt: "A white car on a forest road, seen from straight above", ratio: 0.5, wide: [3.5, 60, 27, -13], tall: [4, 57, 28, -12], z: 3 },
  { id: "autumn", alt: "A path into yellow, orange and red autumn trees", ratio: 0.75, wide: [11, 29, 42, -8], tall: [10, 31, 44, -7], z: 4 },
  { id: "track", alt: "A runner on a red track at dusk", ratio: 0.76, wide: [86, 23, 44, 8], tall: [83, 21, 48, 8], z: 4 },
  { id: "lake", alt: "City lights and a yellow sky mirrored in still water", ratio: 1.44, wide: [44, 93, 54, -4], tall: [34, 89, 66, -5], z: 5 },
  { id: "skyline", alt: "A city skyline at night, mirrored in the water", ratio: 1.33, wide: [49, 50, 84, 28], tall: [50, 49.5, 104, 28], z: 5, level: 28 },
  { id: "sunset", alt: "Sunset over a lake and a curving gravel path", ratio: 0.85, wide: [22, 76, 37, -14], tall: [25, 72, 48, -14], z: 6, level: -14 },
  { id: "tower", alt: "A castle tower lit red behind black trees", ratio: 0.85, wide: [73, 82, 36, 10], tall: [70, 76, 38, 9], z: 6 },
  { id: "fika", alt: "Coffee, a cinnamon bun and a sandwich by the water", ratio: 0.92, wide: [93, 92, 32, -10], tall: [87, 88, 38, -9], z: 8 },
  { id: "plug", alt: "An electric car charging in the snow, boots below", ratio: 0.86, wide: [60, 101, 19, -9], tall: [58, 97, 24, 11], z: 7 },
];
