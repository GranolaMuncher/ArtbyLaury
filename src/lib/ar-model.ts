/**
 * Builds a binary glTF (.glb) of a painting at its real size for "View on
 * your wall": a box the size of the work (framed size if framed) with the
 * image on the front. The back sits at z = 0 and the front faces +z, which is
 * what model-viewer's wall placement expects. Units are metres.
 */

const INCH = 0.0254;
const DEFAULT_DEPTH = 1.5; // inches, a standard canvas
const CANVAS_EDGE = [0.93, 0.92, 0.9, 1]; // unpainted canvas
const FRAME = [0.12, 0.12, 0.12, 1]; // neutral dark frame

export interface ModelSize {
  /** Canvas or paper, in inches. */
  width: number;
  height: number;
  depth?: number;
  /** Outer frame, in inches, if framed. */
  framed?: { width?: number; height?: number; depth?: number };
}

export const isJpeg = (bytes: Uint8Array) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

/** Six faces of a box from (x0, y0, z0) to (x1, y1, z1), with outward normals. */
function box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
  const faces: [number[][], number[]][] = [
    [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]],
    [[[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1]],
    [[[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0]],
    [[[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]],
    [[[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0]],
    [[[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]],
  ];
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  faces.forEach(([corners, n], f) => {
    corners.forEach((c) => {
      positions.push(...c);
      normals.push(...n);
    });
    const b = f * 4;
    indices.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  return { positions, normals, indices };
}

export function buildPaintingGlb(size: ModelSize, jpeg: Uint8Array, name: string): Uint8Array<ArrayBuffer> {
  const framed = Boolean(size.framed?.width && size.framed?.height);
  const cw = size.width * INCH;
  const ch = size.height * INCH;
  const ow = framed ? size.framed!.width! * INCH : cw;
  const oh = framed ? size.framed!.height! * INCH : ch;
  const d = ((framed ? size.framed!.depth : undefined) ?? size.depth ?? DEFAULT_DEPTH) * INCH;

  // Body: the canvas edges, or the frame.
  const body = box(-ow / 2, ow / 2, -oh / 2, oh / 2, 0, d);

  // Image: a quad just in front of the body. glTF UVs start top-left.
  const z = d + 0.0005;
  const front = {
    positions: [-cw / 2, -ch / 2, z, cw / 2, -ch / 2, z, cw / 2, ch / 2, z, -cw / 2, ch / 2, z],
    normals: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
    uvs: [0, 1, 1, 1, 1, 0, 0, 0],
    indices: [0, 1, 2, 0, 2, 3],
  };

  // Binary chunk: each view 4-byte aligned, the image last.
  const parts: Uint8Array[] = [];
  const bufferViews: Record<string, number>[] = [];
  let offset = 0;
  const addView = (bytes: Uint8Array, target?: number) => {
    const pad = (4 - (bytes.byteLength % 4)) % 4;
    bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: bytes.byteLength, ...(target ? { target } : {}) });
    parts.push(bytes, new Uint8Array(pad));
    offset += bytes.byteLength + pad;
    return bufferViews.length - 1;
  };
  const f32 = (a: number[]) => new Uint8Array(new Float32Array(a).buffer);
  const u16 = (a: number[]) => new Uint8Array(new Uint16Array(a).buffer);

  const accessors: Record<string, unknown>[] = [];
  const vec3 = (a: number[]) => {
    const min = [0, 1, 2].map((k) => Math.min(...a.filter((_, i) => i % 3 === k)));
    const max = [0, 1, 2].map((k) => Math.max(...a.filter((_, i) => i % 3 === k)));
    accessors.push({ bufferView: addView(f32(a), 34962), componentType: 5126, count: a.length / 3, type: 'VEC3', min, max });
    return accessors.length - 1;
  };
  const vec2 = (a: number[]) => {
    accessors.push({ bufferView: addView(f32(a), 34962), componentType: 5126, count: a.length / 2, type: 'VEC2' });
    return accessors.length - 1;
  };
  const scalar = (a: number[]) => {
    accessors.push({ bufferView: addView(u16(a), 34963), componentType: 5123, count: a.length, type: 'SCALAR' });
    return accessors.length - 1;
  };

  const bodyPrim = { attributes: { POSITION: vec3(body.positions), NORMAL: vec3(body.normals) }, indices: scalar(body.indices), material: 0 };
  const frontPrim = {
    attributes: { POSITION: vec3(front.positions), NORMAL: vec3(front.normals), TEXCOORD_0: vec2(front.uvs) },
    indices: scalar(front.indices),
    material: 1,
  };
  const imageView = addView(jpeg);

  const json = {
    asset: { version: '2.0', generator: 'artbylaury.com' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name }],
    meshes: [{ name, primitives: [bodyPrim, frontPrim] }],
    materials: [
      { name: framed ? 'Frame' : 'Canvas edge', pbrMetallicRoughness: { baseColorFactor: framed ? FRAME : CANVAS_EDGE, metallicFactor: 0, roughnessFactor: 0.9 } },
      { name: 'Painting', pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: 0.85 } },
    ],
    textures: [{ source: 0, sampler: 0 }],
    samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }],
    images: [{ bufferView: imageView, mimeType: 'image/jpeg' }],
    accessors,
    bufferViews,
    buffers: [{ byteLength: offset }],
  };

  let jsonBytes = new TextEncoder().encode(JSON.stringify(json));
  const jsonPad = (4 - (jsonBytes.byteLength % 4)) % 4;
  jsonBytes = new Uint8Array([...jsonBytes, ...new Array(jsonPad).fill(0x20)]);

  const total = 12 + 8 + jsonBytes.byteLength + 8 + offset;
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x46546c67, true); // "glTF"
  view.setUint32(4, 2, true);
  view.setUint32(8, total, true);
  view.setUint32(12, jsonBytes.byteLength, true);
  view.setUint32(16, 0x4e4f534a, true); // "JSON"
  out.set(jsonBytes, 20);
  let p = 20 + jsonBytes.byteLength;
  view.setUint32(p, offset, true);
  view.setUint32(p + 4, 0x004e4942, true); // "BIN"
  p += 8;
  for (const part of parts) {
    out.set(part, p);
    p += part.byteLength;
  }
  return out;
}
