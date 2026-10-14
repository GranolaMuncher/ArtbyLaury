# Room images: Nano Banana (Gemini) prompts

> **Obsolete (2026-10-14).** The walkthrough was removed: the AI room images weren't usable. Kept for the record only. See [04 Design brief](04-DESIGN_BRIEF.md) for the current direction.

For the gallery walkthrough (option 2: photo-real empty rooms, with Laury's paintings placed into them in code).

## Rules for every shot

- **Use one Gemini chat per gallery,** so walls, light and floor stay consistent.
- **Attach the reference photos to the first prompt only** (`docs/references/skylight-hall-*.jpg` for the Skylight hall).
- **Walls stay completely blank:** no paintings, frames, labels, text or logos.
- **Make two versions of each shot:** landscape **16:9** first, then *"Same shot, vertical 9:16, same camera position."*
- **Save at the highest size offered.** Name files like `skylight-A-16x9.png` and `skylight-A-9x16.png`.

---

## Skylight hall (default room)

### Shot A: Entrance axis (first stop, opening shot)
> Using the attached photos only as a reference for architecture and light, create a new, original contemporary art gallery interior. Photorealistic architectural photograph, 24 mm lens, camera at eye level (1.6 m) looking straight down the centre of a long hall. A pitched glass skylight ceiling with slim white steel beams runs the length of the room, giving soft, even, overcast daylight with no hard shadows. Matte white walls. Pale grey polished concrete floor with soft, diffuse reflections. At the far end, centred on the axis, a freestanding white partition wall about 4 m wide and 3.5 m tall, completely blank. Lower white partitions to the left and right create openings into side rooms. No artwork anywhere, no frames, no people, no text. Calm, quiet, high-end museum atmosphere. 16:9.

### Shot B: Close to the freestanding wall (stop on a partition)
> Same gallery. The camera has walked forward and now stands about 5 m in front of the freestanding white partition, facing it straight on. The blank partition fills the middle of the frame, from just above the floor to about two-thirds of the image height. On both sides you can see past it into the room behind: more white walls, the skylight above, the concrete floor. The partition and all walls are completely blank. No artwork, no people, no text. Same light and materials. 16:9.

### Shot C: Turn to a side wall (stop on a long wall)
> Same gallery. The camera has turned about 30° to the right and faces a long, tall white wall that recedes into the distance on the right side of the frame. The wall is completely blank and evenly lit by the skylight above. The left of the frame shows the open hall continuing, with a partition in the middle distance. No artwork, no people, no text. Same light and materials. 16:9.

### Shot D: Doorway to the next room
> Same gallery. The camera faces a plain white wall with a wide rectangular opening (about 2 m wide, 3 m tall) on the right side of the frame, leading into a second, slightly brighter white room. The wall to the left of the opening is completely blank. No artwork, no people, no text. Same light and materials. 16:9.

### Shot E: Back of the freestanding wall
> Same gallery. The camera has walked around the freestanding partition and now faces its other side straight on, from about 5 m away. Behind the partition you can glimpse the entrance end of the hall. The partition is completely blank. No artwork, no people, no text. Same light and materials. 16:9.

---

## Visitors (a separate chat)

> Photorealistic full-body photograph of a single gallery visitor seen from behind, standing still and looking at a wall, relaxed posture, casual contemporary clothing in muted neutral colours. Plain pure white seamless background, soft even studio light, a faint soft shadow on the floor. No text. Vertical 2:3.

Repeat 4–6 times, varying the person (age, height, clothing, one with a tote bag, one with hands behind their back, a couple standing together). I'll cut them out of the white background and place them in the rooms.

---

## Later: other room styles

When a collection needs a different space, start a **new chat** with the matching reference photo and repeat shots A–E:

- **Grand hall** (`grand-hall.jpg`): *"very high ceiling with curved white soffits and track spotlights, clerestory windows, raw concrete floor with visible joints, cool daylight, a doorway at the far end."*
- **Fluorescent room** (`fluorescent-room.jpg`): *"lower white room lit by a dense grid of louvred fluorescent tubes, flat bright even light, pale concrete floor, a plain doorway on one side, intimate."*
