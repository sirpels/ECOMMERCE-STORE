/**
 * Catalogue photographs that exist under `public/`. The catalogue data names a photograph for every
 * product, but most have not been supplied yet. A path that is not listed here is never requested:
 * the swatch card is shown straight away instead of a failed image request.
 *
 * Add a path here when its file is added to `public/images/catalogue/`. A test checks that this list
 * matches the files on disk, so it cannot drift.
 */
export const AVAILABLE_CATALOGUE_IMAGES: ReadonlySet<string> = new Set([
  "/images/catalogue/mens-ready-to-wear/mrw-01-fabric.webp",
  "/images/catalogue/mens-ready-to-wear/mrw-01-model.webp",
]);

const CATALOGUE_IMAGE_PREFIX = "/images/catalogue/";

/** True when `src` is a catalogue photograph whose file has not been supplied. */
export function isMissingCatalogueImage(src: string) {
  return src.startsWith(CATALOGUE_IMAGE_PREFIX) && !AVAILABLE_CATALOGUE_IMAGES.has(src);
}
