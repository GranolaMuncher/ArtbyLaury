/**
 * Gallery walkthrough choreography.
 *
 * Turns a Collection (an ordered list of stops) into everything the
 * walkthrough needs: room geometry per stop and the camera poses the scroll
 * timeline moves between. All lengths are in inches; the page multiplies
 * them by a CSS length `--in`, so paintings keep true relative scale on
 * every screen. Sanity decides the route; this file decides how each kind
 * of turn feels.
 */
import type { Artwork, Collection, GallerySpace, RoomPreset, SceneTransition, SceneWall } from './types';

/** Camera pose: sideways offset, distance (negative = further from the wall), yaw in degrees. */
export interface Pose {
  cx: number;
  cz: number;
  ry: number;
}

export interface Room {
  preset: RoomPreset;
  wallHeight: number; // floor to ceiling
  width: number; // back wall width
  near: number; // how far floor, ceiling and side walls extend toward the viewer
  far: number; // distance from the hanging wall to the back wall (partition stops)
}

export interface ScenePlan {
  key: string;
  index: number;
  artwork: Artwork;
  w: number;
  h: number;
  wall: SceneWall;
  partition: boolean; // hangs on a freestanding wall
  partitionWidth: number;
  partitionHeight: number;
  arrive: SceneTransition; // how the path reached this stop
  leave?: SceneTransition; // how it continues (undefined for the last stop)
  visitors: boolean;
  doorway: boolean; // the next stop is through a doorway in this room
  glimpse?: Artwork; // the next piece, seen beyond the partition
  poses: { in: Pose; start: Pose; end: Pose; out: Pose };
}

export interface WalkPlan {
  maxW: number;
  maxH: number;
  room: Room;
  space: GallerySpace;
  scenes: ScenePlan[];
}

/** Eye level: painting centres hang here, the floor is 60 in below. */
export const FLOOR_Y = 60;

const ROOMS: Record<RoomPreset, Omit<Room, 'preset'>> = {
  skylight: { wallHeight: 170, width: 340, near: 100, far: 300 },
  grand: { wallHeight: 300, width: 300, near: 100, far: 420 },
  fluorescent: { wallHeight: 132, width: 300, near: 100, far: 240 },
};

// Fallback when a piece has no dimensions yet (keeps the page working).
const DEFAULT_SIZE = { w: 30, h: 40 };

const sizeOf = (a: Artwork) => ({ w: a.width || DEFAULT_SIZE.w, h: a.height || DEFAULT_SIZE.h });

function restPoses(wall: SceneWall): { start: Pose; end: Pose } {
  switch (wall) {
    case 'left':
      return { start: { cx: 60, cz: -150, ry: 24 }, end: { cx: 12, cz: -50, ry: 6 } };
    case 'right':
      return { start: { cx: -60, cz: -150, ry: -24 }, end: { cx: -12, cz: -50, ry: -6 } };
    default:
      return { start: { cx: 0, cz: -150, ry: 0 }, end: { cx: 0, cz: -45, ry: 0 } };
  }
}

/** Where an incoming stop starts, given how the path arrives. */
function inPose(start: Pose, arrive: SceneTransition): Pose {
  switch (arrive) {
    case 'turnLeft':
      return { cx: start.cx - 90, cz: start.cz - 30, ry: start.ry - 38 };
    case 'turnRight':
      return { cx: start.cx + 90, cz: start.cz - 30, ry: start.ry + 38 };
    case 'aroundWall':
      return { cx: start.cx + 130, cz: start.cz - 20, ry: start.ry + 28 };
    case 'newRoom':
      return { cx: start.cx, cz: start.cz - 140, ry: start.ry };
    default:
      return { cx: start.cx, cz: start.cz - 90, ry: start.ry };
  }
}

/** Where an outgoing stop ends up as the walk continues. */
function outPose(end: Pose, leave: SceneTransition | undefined, doorX: number): Pose {
  switch (leave) {
    case 'turnLeft':
      return { cx: end.cx + 70, cz: end.cz + 20, ry: end.ry + 42 };
    case 'turnRight':
      return { cx: end.cx - 70, cz: end.cz + 20, ry: end.ry - 42 };
    case 'aroundWall':
      return { cx: end.cx - 120, cz: end.cz + 25, ry: end.ry - 26 };
    case 'newRoom':
      return { cx: -doorX, cz: end.cz + 55, ry: end.ry };
    default:
      return { cx: end.cx, cz: end.cz + 50, ry: end.ry };
  }
}

export function planWalk(collection: Collection): WalkPlan {
  const space: GallerySpace = { preset: 'skylight', floor: 'pale', light: 'neutral', ...collection.space };
  const room: Room = { preset: space.preset, ...ROOMS[space.preset] };
  const stops = collection.scenes.filter((s) => s.artwork);

  const sizes = stops.map((s) => sizeOf(s.artwork));
  const maxW = Math.max(...sizes.map((s) => s.w), 30);
  const maxH = Math.max(...sizes.map((s) => s.h), 36);

  const scenes = stops.map((s, i): ScenePlan => {
    const { w, h } = sizes[i];
    const wall: SceneWall = s.wall ?? 'ahead';
    const partition = wall === 'freestanding' || wall === 'backOfWall';
    const next = stops[i + 1];
    const leave = next?.transition;
    const { start, end } = restPoses(wall);
    const doorX = w / 2 + 70;

    return {
      key: s._key,
      index: i,
      artwork: s.artwork,
      w,
      h,
      wall,
      partition,
      partitionWidth: Math.max(w + 70, 100),
      partitionHeight: Math.min(room.wallHeight - 24, Math.max(h + 56, 118)),
      arrive: i === 0 ? 'straight' : s.transition,
      leave,
      visitors: !!s.visitors,
      doorway: leave === 'newRoom' && !partition,
      glimpse: partition && next ? next.artwork : undefined,
      poses: { in: inPose(start, i === 0 ? 'straight' : s.transition), start, end, out: outPose(end, leave, doorX) },
    };
  });

  return { maxW, maxH, room, space, scenes };
}

/** `calc(n * var(--in))` — a length in inches at the walk's scale. */
export const inch = (n: number) => `calc(${Math.round(n * 100) / 100} * var(--in))`;

/** CSS for a plane centred at (x, y, z) inches, optionally rotated. */
export function plane(w: number, h: number, x: number, y: number, z: number, rot = ''): string {
  return [
    `width:${inch(w)}`,
    `height:${inch(h)}`,
    `transform:translate(-50%,-50%) translate3d(${inch(x)},${inch(y)},${inch(z)}) ${rot}`,
  ].join(';');
}
