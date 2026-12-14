import {
  renderSocialImage,
  SOCIAL_IMAGE_ALT,
  SOCIAL_IMAGE_CONTENT_TYPE,
  SOCIAL_IMAGE_SIZE,
} from "@/lib/seo/social-image"

export const alt = SOCIAL_IMAGE_ALT
export const size = SOCIAL_IMAGE_SIZE
export const contentType = SOCIAL_IMAGE_CONTENT_TYPE

/**
 * `/opengraph-image`
 *
 * A generated card rather than a checked-in PNG, so the wording cannot drift
 * from the site description in `app/layout.tsx` without a visible diff. Next
 * adds the `og:image` tags for every route in this segment and resolves their
 * URLs against `metadataBase`.
 */
export default function OpengraphImage() {
  return renderSocialImage()
}
