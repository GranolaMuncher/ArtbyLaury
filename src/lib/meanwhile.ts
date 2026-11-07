/**
 * "While you wait": the holding page artbylaury.com shows until launch
 * (src/lib/preview.ts). Laury's current body of work, a way to ask about a
 * piece, the newsletter and Instagram. Edit the text and list here.
 *
 * Art only: nothing here links to or mentions the therapy practice.
 */

/** Laury's art Instagram (full URL). Leave empty to hide the button. */
export const MEANWHILE_INSTAGRAM = '';

/** A short line about a current show; leave empty to hide it. */
export const MEANWHILE_SHOW = 'See the work in person at Art Ark, San Jose.';

export const MEANWHILE_COLLECTION = {
  title: 'CHILD’S PLAY',
  years: '2024–2026',
  text: [
    'Abstract paintings in acrylic and charcoal, built up in layers, many of them large. The work circles growing up, unmasking, and finding a way back to play.',
    'They ask to be felt rather than judged. If a piece stays with you, ask about it.',
  ],
};

export interface MeanwhileWork {
  title: string;
  year: number;
  medium: string;
  size: string;
  image: string;
}

export const MEANWHILE_WORKS: MeanwhileWork[] = [
  { title: "Growing pains", year: 2026, medium: "acrylic on raw canvas", size: "102 × 60 in", image: "/meanwhile/growing-pains.webp" },
  { title: "12:58 am regrets", year: 2025, medium: "acrylic on canvas", size: "30 × 26 in", image: "/meanwhile/12-58-am-regrets.webp" },
  { title: "mothers favorite", year: 2025, medium: "acrylic and charcoal on canvas", size: "12 × 12 in", image: "/meanwhile/mothers-favorite.webp" },
  { title: "Untitled", year: 2026, medium: "acrylic and charcoal on canvas", size: "36 × 36 in", image: "/meanwhile/untitled.webp" },
  { title: "Family portrait", year: 2025, medium: "acrylic on canvas", size: "24 × 24 in", image: "/meanwhile/family-portrait.webp" },
  { title: "pinks paranoia", year: 2025, medium: "acrylic and charcoal on canvas", size: "12 × 12 in", image: "/meanwhile/pinks-paranoia.webp" },
  { title: "Love unbound", year: 2025, medium: "acrylic and charcoal on canvas", size: "40 × 30 in", image: "/meanwhile/love-unbound.jpg" },
  { title: "I can feel the whole world (I'm not ready to go)", year: 2023, medium: "acrylic and charcoal on canvas", size: "40 × 30 in", image: "/meanwhile/i-can-feel-the-whole-world-i-m-not-ready-to-go.webp" },
  { title: "Unshaped", year: 2025, medium: "acrylic on canvas", size: "12 × 12 in", image: "/meanwhile/unshaped.webp" },
  { title: "Untitled II", year: 2025, medium: "acrylic and charcoal on canvas", size: "24 × 24 in", image: "/meanwhile/untitled-ii.webp" },
  { title: "Grace and truth", year: 2025, medium: "acrylic on canvas", size: "20 × 20 in", image: "/meanwhile/grace-and-truth.webp" },
  { title: "Dreams of liberation (rolling down a grassy hill)", year: 2025, medium: "acrylic on canvas", size: "20 × 24 in", image: "/meanwhile/dreams-of-liberation-rolling-down-a-grassy-hill.webp" },
  { title: "Free fall", year: 2026, medium: "acrylic and charcoal on canvas", size: "48 × 60 in", image: "/meanwhile/free-fall.webp" },
  { title: "Human error", year: 2025, medium: "acrylic on canvas", size: "20 × 20 in", image: "/meanwhile/human-error.webp" },
  { title: "Good enough mother", year: 2024, medium: "acrylic and charcoal on canvas", size: "30 × 40 in", image: "/meanwhile/good-enough-mother.jpg" },
  { title: "Crying in my garden", year: 2025, medium: "acrylic and charcoal on canvas", size: "36 × 36 in", image: "/meanwhile/crying-in-my-garden.jpg" },
  { title: "Child inherent", year: 2025, medium: "acrylic on canvas", size: "36 × 36 in", image: "/meanwhile/child-inherent.jpg" },
  { title: "salty smile", year: 2026, medium: "acrylic on canvas", size: "36 × 48 in", image: "/meanwhile/salty-smile.webp" },
  { title: "courage", year: 2026, medium: "acrylic on canvas", size: "40 × 30 in", image: "/meanwhile/courage.webp" },
  { title: "Reclamations green", year: 2026, medium: "acrylic and charcoal on canvas", size: "36 × 36 in", image: "/meanwhile/reclamations-green.webp" },
  { title: "Belonging everywhere", year: 2025, medium: "acrylic and charcoal on canvas", size: "40 × 30 in", image: "/meanwhile/belonging-everywhere.webp" },
  { title: "twins", year: 2025, medium: "acrylic and charcoal on canvas", size: "18 × 24 in", image: "/meanwhile/twins.webp" },
  { title: "The difference between us", year: 2025, medium: "acrylic on canvas", size: "24 × 24 in", image: "/meanwhile/the-difference-between-us.webp" },
  { title: "sunkissed", year: 2025, medium: "acrylic and charcoal on canvas", size: "12 × 12 in", image: "/meanwhile/sunkissed.jpg" },
  { title: "What freedom costs", year: 2025, medium: "acrylic and charcoal on canvas", size: "24 × 24 in", image: "/meanwhile/what-freedom-costs.webp" },
  { title: "Becoming", year: 2025, medium: "acrylic and charcoal on canvas", size: "36 × 36 in", image: "/meanwhile/becoming.webp" },
  { title: "Rug inspired a mistake", year: 2025, medium: "acrylic on canvas", size: "18 × 24 in", image: "/meanwhile/rug-inspired-a-mistake.webp" },
  { title: "Darkness embraced an old friend", year: 2024, medium: "acrylic and pastel on canvas", size: "36 × 36 in", image: "/meanwhile/darkness-embraced-an-old-friend.webp" },
  { title: "It's five o-clock somewhere", year: 2024, medium: "acrylic and charcoal", size: "36 × 36 in", image: "/meanwhile/it-s-five-o-clock-somewhere.webp" },
  { title: "blood and soil", year: 2025, medium: "acrylic on canvas", size: "36 × 36 in", image: "/meanwhile/blood-and-soil.jpg" },
  { title: "The here and now", year: 2025, medium: "acrylic on canvas", size: "18 × 24 in", image: "/meanwhile/the-here-and-now.webp" },
  { title: "Grief landscape I", year: 2025, medium: "acrylic on canvas", size: "18 × 24 in", image: "/meanwhile/grief-landscape-i.webp" },
  { title: "Untitled", year: 2025, medium: "acrylic and charcoal on canvas", size: "24 × 24 in", image: "/meanwhile/untitled-2.webp" },
  { title: "Taken to heart", year: 2025, medium: "acrylic on canvas", size: "20 × 20 in", image: "/meanwhile/taken-to-heart.webp" },
  { title: "Affecting (Grief landscape II)", year: 2025, medium: "acrylic on canvas", size: "20 × 24 in", image: "/meanwhile/affecting-grief-landscape-ii.webp" },
];
