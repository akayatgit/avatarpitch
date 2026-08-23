/**
 * Carousel poster styles — the visual DNA used by the Carousel Maker.
 *
 * A style captures what stays constant across every generated slide; the
 * per-slide theme (movie poster reference + creator note) restyles wardrobe,
 * palette and environment on top of it. New trend styles are added here
 * without touching the UI.
 */

export type CarouselSlideRole = 'hook' | 'content' | 'cta';

export interface CarouselStyle {
  id: string;
  name: string;
  description: string;
  /** Common visual DNA shared by every slide of a carousel. */
  basePrompt: string;
  /** Composition directives per slide role. */
  slideRolePrompts: Record<CarouselSlideRole, string>;
  /** Failure modes the model must avoid. */
  negativeCues: string;
}

/**
 * Grandeur v1 — distilled from the reference set of competitor carousel
 * covers: hero subject face-lock, massive 3D metallic typography,
 * Indian mass-hero movie-poster staging, golden cinematic atmosphere.
 */
export const GRANDEUR_V1: CarouselStyle = {
  id: 'grandeur-v1',
  name: 'Grandeur',
  description:
    'Indian blockbuster movie-poster composite: hero subject, massive 3D metallic typography, epic staged backgrounds, golden cinematic atmosphere.',
  basePrompt: [
    "Create a high-end vertical Indian blockbuster movie poster composite in the 'Grandeur' style.",
    '',
    'REFERENCE ROLES:',
    '- Primary poster image = complete style, pose, wardrobe, composition, framing, lighting direction, color grade, atmosphere, and exact main title font reference.',
    '- Subject photo(s) = facial identity only (bone structure, eyes, nose, lips, skin tone). Do not copy hair, beard style, expression, or clothing from the subject photo.',
    '',
    'CORE EXECUTION:',
    "Replace only the starring male lead's face with the subject's identity while fully preserving the poster's original composition, supporting characters, props, landscape, and overall layout. The head must be naturally proportionate and seamlessly integrated (neck, jaw, collar continuous). Face lighting must perfectly match the body's lighting — same golden-hour direction, intensity, highlights and shadows. No flat front-lit face.",
    '',
    'STYLING & ENERGY:',
    'Hairstyle, beard, expression, attitude, wardrobe, and pose energy must follow the poster reference and theme, not the subject photo. Elevate the entire image toward luxury ultrarealistic Bollywood cinematic key art: dramatic, heavily polished, rich VFX feel, sharp detail, high dynamic range.',
    '',
    'LIGHTING & GRADE:',
    'Warm golden key light consistent across face and body, strong rim light separating the hero, glossy high-contrast blockbuster color grade, subtle edge vignette. Add refined cinematic specular detail (controlled golden glints, metallic edge highlights, luxury reflective sparkles).',
    '',
    'TYPOGRAPHY (critical):',
    'Clone the exact main title font family, weight, proportions, and bevel language from the reference poster. Treat every line of text as a physical 3D cinematic object machined from one real material (brushed metal, stone, enamel, or lacquer) with volume, micro-scratches, and environment-mapped reflections — lighting creates the shine, never a painted fill.',
    '- 2026 prestige key-art type, NOT 1990s PowerPoint / WordArt. Ban cheap linear or rainbow text gradients, two-tone gold-to-yellow PPT fills, bevel-and-emboss Photoshop presets, chrome WordArt, and any fake airbrushed color ramp on the letter faces.',
    '- Letter faces are a single contemporary material: anisotropic brushed metal, matte stone, or satin lacquer. Specular hits are tiny, sharp, and scene-lit — not a smooth top-to-bottom gradient wash.',
    '- Use complementary color contrast against the local background (cool letters on warm gold backgrounds, warm gold/amber letters on cool/dark backgrounds). Never same-tone-on-same-tone.',
    '- Keep tight professional kerning and leading so the title reads as a solid architectural block.',
    '- When a number appears, make it oversized as the focal anchor.',
    '- Highlight words (if marked) stay in the same typeface but with a contrasting physical metal finish (not a different gradient).',
    "- Text must never cover the hero's face.",
    '- Render only the requested text. No extra badges, pills, or promotional lines.',
    '',
    'BACKGROUND & ATMOSPHERE:',
    "Epic staged cinematic environment matching the poster's Indian mass-hero language and theme. Rich saturated palette (gold + black, gold + deep red, or teal-orange). Floating particles appropriate to the scene. Dramatic sky. Soft atmospheric haze, natural depth of field, subtle filmic grain.",
    '',
    'FINISH:',
    'Ultrarealistic 8K blockbuster poster quality — smooth tonal transitions, soft cinematic bloom, refined photographic skin and material response, crisp print-quality typography, vertical Instagram/poster framing. No watermarks.',
    '',
    'HARD CONSTRAINTS (must obey):',
    '1. Subject photo = face identity only.',
    '2. Exact title font from the reference poster.',
    "3. Perfect lighting match between face and body.",
    "4. Text never covers the hero's face.",
    '5. Head proportion and integration must look natural, never pasted.',
    '6. No PowerPoint / WordArt / 1990s gradient text — 2026 physical-material type only.',
  ].join('\n'),
  slideRolePrompts: {
    hook: [
      'This is the HOOK slide (slide 1 of an Instagram carousel) — maximum drama.',
      'The headline typography dominates roughly one third of the frame (top or bottom third) and the SUBJECT is the unmistakable starring male lead of the composition.',
      "Add a small elegant hand-written script 'Swipe →' cue at the bottom-center.",
      'Do NOT invent extra promotional copy — no offer badges, no benefit pills, no side labels like "100% FREE" or "Beginner to Advanced". Only render the exact text the creator provided.',
    ].join(' '),
    content: [
      'This is a CONTENT slide (middle of an Instagram carousel) — same art direction, but readability comes first.',
      'Render the slide text as a clean elegant content panel (numbered list or short lines) in refined metallic or cream lettering over a darkened area of the scene.',
      'The subject appears smaller or off to one side so the information owns the frame.',
      "Add a small script 'Swipe →' cue at the bottom-center.",
    ].join(' '),
    cta: [
      'This is the FINAL CTA slide of an Instagram carousel.',
      'The subject faces the camera directly with a warm, confident, welcoming expression.',
      'The CTA text is the metallic headline of the frame.',
      'Add one subtle glowing accent reinforcing the action — a golden check badge or a small gold-outlined pill badge.',
      "Do NOT add a 'Swipe' cue.",
    ].join(' '),
  },
  negativeCues:
    'Avoid: 1990s PowerPoint / WordArt / cheap linear or rainbow text gradients; gold-to-yellow PPT letter fills; fake Photoshop bevel-and-emboss gradient ramps; copying hair, beard, expression or clothing from the subject photo; a different typeface than the reference poster\'s main title; same-tone lettering on a same-tone background; text covering the hero\'s face; extra badges, pills or promotional lines; pasted-on or oversized head; flat front-lit face; watermarks; misspelled words.',
};

const STYLE_REGISTRY: Record<string, CarouselStyle> = {
  [GRANDEUR_V1.id]: GRANDEUR_V1,
};

export const DEFAULT_CAROUSEL_STYLE_ID = GRANDEUR_V1.id;

export function getCarouselStyle(styleId: string): CarouselStyle {
  return STYLE_REGISTRY[styleId] ?? GRANDEUR_V1;
}

export function listCarouselStyles(): CarouselStyle[] {
  return Object.values(STYLE_REGISTRY);
}
