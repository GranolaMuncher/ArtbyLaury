# Image pipeline: Scale Up Art masters → print and web files

Saved 2026-11-06 for later. Not built yet. Related: [06 Implementation plan](06-IMPLEMENTATION_PLAN.md) Phase 10.

## The situation

- **What arrived:** 10 photographs of Laury's paintings from Scale Up Art, about 3 GB each, stored in Google Drive.
- **Print uploads:** creativehub (theprintspace) accepts files up to 2 GB. Their guidance is 8-bit, Adobe RGB 1998, flattened TIFF or maximum-quality JPEG (quality 12, Baseline Standard), and 300 pixels per inch at the final print size. theprintspace suggests 10–250 MB as a typical range. Sources: [how to prepare files](https://creativehub.io/help/how-to-prepare-files-for-print/), [maximum file size](https://creativehub.io/help/what-is-the-maximum-file-size-i-can-upload/).
- **Web uploads:** Sanity, target about 2 MB per image.
- **Status 2026-11-06:** prints are already uploaded to creativehub with prices and sizes, so the print step below is done by hand for now. The web step is still needed.

## Three versions of every image

| Version | Use | Target | How |
|---|---|---|---|
| Archive master | Keep forever | As delivered (about 3 GB) | Never edited. Two copies in two places (Drive + an external drive or Cloudflare R2). |
| Print master | creativehub | Under 2 GB, typically 100–250 MB | Largest print size × 300 pixels per inch; 8-bit; flattened; Adobe RGB kept; JPEG quality 12 (Baseline) or LZW TIFF. |
| Web master | Sanity | About 1–2 MB | About 4000 px on the long edge (the site's zoom uses up to 3200 px); converted to sRGB; JPEG quality 80–85. |

**Watch:** scans usually come in Adobe RGB or ProPhoto. The web copy must be converted to sRGB, or colours look dull in browsers.

## What to build when this resumes

1. **File report:** for each file, format, pixel size, bit depth, layers or alpha, ICC profile, file size, and the largest print it supports at 300 pixels per inch.
2. **Converter:** writes the print and web versions into new folders beside the originals and never touches them. Uses libvips, which handles 3 GB files with little memory.
3. **Where it runs (recommended):** a Google Colab notebook that mounts Google Drive directly. Nothing is downloaded to the Chromebook, which has too little disk space for 30 GB. The alternative is the Chromebook via Remote Control, one file at a time.

## Information needed first

- One file's format and details (TIFF, PSD or PSB; pixel size; 8- or 16-bit). The Colab report cell prints this.
- The largest print size offered per painting.
- Whether Scale Up Art's terms limit how the files may be stored or edited.
