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
 * `/twitter-image`
 *
 * The same card as `opengraph-image`, declared separately so X does not have to
 * fall back to the Open Graph tags. `twitter:card` is set to
 * `summary_large_image` in the root metadata; without an image of this size, X
 * would crop the card.
 */
export default function TwitterImage() {
  return renderSocialImage()
}
