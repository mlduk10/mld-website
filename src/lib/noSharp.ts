// Stands in for the sharp image library in the Cloudflare Workers build, where native modules
// cannot run (see next.config.ts). Payload then stores uploads without making resized copies;
// the site resizes images on the fly with Cloudflare Images instead.
const sharp = undefined
export default sharp
