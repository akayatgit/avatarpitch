import { z } from 'zod';
import {
  DEFAULT_CAROUSEL_STYLE_ID,
  getCarouselStyle,
  type CarouselSlideRole,
  type CarouselStyle,
} from '@/lib/styles/grandeur';
import {
  DEFAULT_CAROUSEL_IMAGE_MODEL_ID,
  isCarouselImageModelId,
} from '@/lib/carouselModels';

export const CAROUSEL_MAKER_FORMAT = 'carouselmaker_v1' as const;

/** Instagram portrait — matches the reference posters. */
export const CAROUSEL_ASPECT_RATIO = '4:5' as const;

export const MIN_CONTENT_SLIDES = 1;
export const MAX_CONTENT_SLIDES = 8;
export const MAX_REFERENCE_IMAGES = 6;
export const MAX_GENERATIONS_PER_SLIDE = 12;

export const SlideGenerationSchema = z.object({
  id: z.string(),
  imageUrl: z.string(),
  prompt: z.string(),
  createdAt: z.string(),
});

export type SlideGeneration = z.infer<typeof SlideGenerationSchema>;

export const CarouselSlideSchema = z.object({
  id: z.string(),
  role: z.enum(['hook', 'content', 'cta']),
  /** Exact text the model must render on the poster. */
  text: z.string().default(''),
  /** Creator's theme direction (e.g. "Jailer mass intro, red & gold"). */
  themeNote: z.string().default(''),
  /** Kollywood movie-poster reference image(s) — the theme key. */
  movieRefImageUrls: z.array(z.string()).default([]),
  /** Additional references added while iterating. */
  extraRefImageUrls: z.array(z.string()).default([]),
  generations: z.array(SlideGenerationSchema).default([]),
  selectedGenerationId: z.string().nullable().default(null),
});

export type CarouselSlide = z.infer<typeof CarouselSlideSchema>;

/** Full state of a carousel draft — persisted in the browser (localStorage). */
export const CarouselMakerStateSchema = z.object({
  format: z.literal(CAROUSEL_MAKER_FORMAT),
  styleId: z.string().default(DEFAULT_CAROUSEL_STYLE_ID),
  /** Selected Replicate image model for generation. */
  imageModelId: z
    .string()
    .default(DEFAULT_CAROUSEL_IMAGE_MODEL_ID)
    .transform((id) =>
      isCarouselImageModelId(id) ? id : DEFAULT_CAROUSEL_IMAGE_MODEL_ID
    ),
  /** Photos of the creator — the face lock, shared by every slide. */
  subjectImageUrls: z.array(z.string()).default([]),
  /** How to spot the subject photo (e.g. "the man in the white round-neck t-shirt"). */
  subjectDescription: z.string().default(''),
  slides: z.array(CarouselSlideSchema).min(1),
  activeSlideId: z.string(),
});

export type CarouselMakerState = z.infer<typeof CarouselMakerStateSchema>;

function newId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createCarouselSlide(role: CarouselSlideRole): CarouselSlide {
  return {
    id: newId(role),
    role,
    text:
      role === 'cta'
        ? 'Follow for daily job updates\nComment "JOBS" for the link'
        : '',
    themeNote: '',
    movieRefImageUrls: [],
    extraRefImageUrls: [],
    generations: [],
    selectedGenerationId: null,
  };
}

export function createEmptyCarouselState(): CarouselMakerState {
  const hook = createCarouselSlide('hook');
  const slides: CarouselSlide[] = [
    hook,
    createCarouselSlide('content'),
    createCarouselSlide('content'),
    createCarouselSlide('content'),
    createCarouselSlide('cta'),
  ];
  return {
    format: CAROUSEL_MAKER_FORMAT,
    styleId: DEFAULT_CAROUSEL_STYLE_ID,
    imageModelId: DEFAULT_CAROUSEL_IMAGE_MODEL_ID,
    subjectImageUrls: [],
    subjectDescription: '',
    slides,
    activeSlideId: hook.id,
  };
}

/** Hook and CTA are fixed; content slides can be removed down to one. */
export function canDeleteSlide(state: CarouselMakerState, slideId: string): boolean {
  const slide = state.slides.find((entry) => entry.id === slideId);
  if (!slide || slide.role !== 'content') return false;
  return state.slides.filter((entry) => entry.role === 'content').length > MIN_CONTENT_SLIDES;
}

export function canAddContentSlide(state: CarouselMakerState): boolean {
  return state.slides.filter((entry) => entry.role === 'content').length < MAX_CONTENT_SLIDES;
}

export function slideLabel(state: CarouselMakerState, slideId: string): string {
  const slide = state.slides.find((entry) => entry.id === slideId);
  if (!slide) return '';
  if (slide.role === 'hook') return 'Hook';
  if (slide.role === 'cta') return 'CTA';
  const contentSlides = state.slides.filter((entry) => entry.role === 'content');
  const index = contentSlides.findIndex((entry) => entry.id === slideId);
  return `Slide ${index + 2}`;
}

export function selectedGeneration(slide: CarouselSlide): SlideGeneration | null {
  if (slide.generations.length === 0) return null;
  return (
    slide.generations.find((entry) => entry.id === slide.selectedGenerationId) ??
    slide.generations[slide.generations.length - 1]
  );
}

/** Everything the generation API needs for one slide. */
export interface ComposedSlidePrompt {
  prompt: string;
  /** Ordered: subject photos first, then movie refs, then extra refs. */
  referenceImageUrls: string[];
}

/**
 * Build the final Nano Banana Pro prompt for a slide:
 * role composition + base style DNA + exact text + theme + reference manifest.
 */
export function composeSlidePrompt(options: {
  style?: CarouselStyle;
  styleId?: string;
  slide: Pick<
    CarouselSlide,
    'role' | 'text' | 'themeNote' | 'movieRefImageUrls' | 'extraRefImageUrls'
  >;
  subjectImageUrls: string[];
  /** Visual description of the subject photo (e.g. "the man in the white round-neck t-shirt"). */
  subjectDescription?: string;
}): ComposedSlidePrompt {
  const { slide, subjectImageUrls } = options;
  const subjectDescription = options.subjectDescription?.trim() ?? '';
  const style = options.style ?? getCarouselStyle(options.styleId ?? DEFAULT_CAROUSEL_STYLE_ID);

  const referenceImageUrls = [
    ...subjectImageUrls,
    ...slide.movieRefImageUrls,
    ...slide.extraRefImageUrls,
  ].filter(Boolean);

  const subjectCount = subjectImageUrls.length;
  const movieCount = slide.movieRefImageUrls.length;

  const manifest: string[] = [];
  let refIndex = 1;
  for (let i = 0; i < subjectCount; i += 1) {
    manifest.push(
      `Attached image ${refIndex}: SUBJECT photo${subjectDescription ? ` (${subjectDescription})` : ''} — facial identity only.`
    );
    refIndex += 1;
  }
  for (let i = 0; i < movieCount; i += 1) {
    manifest.push(
      `Attached image ${refIndex}: PRIMARY POSTER — complete style, pose, wardrobe, composition, lighting, grade, atmosphere, and exact main title font.`
    );
    refIndex += 1;
  }
  for (let i = 0; i < slide.extraRefImageUrls.length; i += 1) {
    manifest.push(
      `Attached image ${refIndex}: additional visual reference.`
    );
    refIndex += 1;
  }

  const textBlock = formatPosterTextBlock(slide.text);

  const extras: string[] = [];
  if (slide.themeNote.trim()) {
    extras.push(`Theme direction from the creator: ${slide.themeNote.trim()}`);
  }

  const prompt = [
    style.basePrompt,
    style.slideRolePrompts[slide.role],
    textBlock,
    ...extras,
    ...(manifest.length > 0 ? [manifest.join('\n')] : []),
    style.negativeCues,
  ].join('\n\n');

  return { prompt, referenceImageUrls };
}

/**
 * Turn creator markup into prompt language the image model can follow.
 * - Real newlines OR typed `\n` → stacked lines ("Line 1 is… Next line is…")
 * - `\i…\i` → multicolor highlight on those words
 * Never leaves literal `\n` or `\i` characters in the final prompt.
 */
export function formatPosterTextBlock(rawText: string): string {
  const normalized = rawText.replace(/\\n/g, '\n');
  const lines = normalized
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return 'No poster text was provided — do not invent any headline copy.';
  }

  const highlights: string[] = [];
  const cleanLines = lines.map((line) => {
    let working = line.replace(/\\i(.+?)\\i/g, (_match, phrase: string) => {
      const trimmed = phrase.trim();
      if (trimmed) highlights.push(trimmed);
      return phrase;
    });
    // Any leftover unclosed \i markers are stripped — do not paint them on the poster
    working = working.replace(/\\i/g, '');
    return working.replace(/\s+/g, ' ').trim();
  });

  const title = cleanLines.join(' ');
  const layoutParts: string[] = [
    `Title is "${title}".`,
    'Stack these lines exactly in this order. Do not invent, reorder, merge or drop lines. Never render the characters "\\n" or "\\i" as text on the poster.',
  ];

  cleanLines.forEach((line, index) => {
    if (index === 0) {
      layoutParts.push(`Line 1 is: "${line}".`);
    } else {
      layoutParts.push(`Next line is: "${line}".`);
    }
  });

  if (highlights.length > 0) {
    const unique = [...new Set(highlights)];
    layoutParts.push(
      `Highlight words (same typeface, contrasting metallic finish): ${unique
        .map((phrase) => `"${phrase}"`)
        .join(', ')}.`
    );
  }

  return layoutParts.join(' ');
}

/** A slide is ready to generate once there is text and a subject photo. */
export function slideGenerationBlockers(
  state: CarouselMakerState,
  slide: CarouselSlide
): string[] {
  const blockers: string[] = [];
  if (state.subjectImageUrls.length === 0) blockers.push('Add your subject photo');
  if (!slide.text.trim()) blockers.push('Write the slide text');
  return blockers;
}
