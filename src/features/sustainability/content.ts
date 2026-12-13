export interface CircularArticle {
  slug: string;
  title: string;
  headline: string;
  tagline: string;
  summary: string;
  intro: string;
  image: string;
  imageAlt: string;
  steps: string[];
  provider: {
    name: string;
    note: string;
    guidance: string;
  };
}

/**
 * Editorial copy for the four circular pathways. Provider details are
 * intentionally fictional: the platform does not book or verify services.
 */
export const ARTICLES: CircularArticle[] = [
  {
    slug: "resell",
    title: "Resell",
    headline: "Resell it. Love it again.",
    tagline: "Find its next wardrobe.",
    summary: "Free up space and recover value from pieces you no longer reach for.",
    intro:
      "A piece that no longer suits you can still suit someone else. A clear listing, honest condition notes and a realistic price are usually all it takes.",
    image: "/images/hero-shoppers.jpg",
    imageAlt: "Two people wearing pre-loved clothes on a city street",
    steps: [
      "Photograph the piece in daylight, including any marks or repairs.",
      "Describe the fabric, fit and condition the way you would want them explained to you.",
      "Agree a handover that feels safe for both sides, then pass it on.",
    ],
    provider: {
      name: "Sample Resale Desk",
      note: "Fictional provider · prototype only",
      guidance:
        "Cairo service area shown as an example. No address, opening hours or contact details are provided. Confirm a real provider's accepted items and fees before making a journey.",
    },
  },
  {
    slug: "repair",
    title: "Repair",
    headline: "Repair it. Wear it. Repeat.",
    tagline: "A small fix. A longer life.",
    summary: "Mend a seam, replace a button, or refresh a much-loved favourite.",
    intro:
      "A good repair can restore a favourite piece without replacing what makes it yours. Start with the smallest intervention that solves the problem.",
    image: "/images/article-repair.jpg",
    imageAlt: "Hands repairing a denim jacket at a workbench",
    steps: [
      "Photograph the issue and identify the fabric.",
      "Ask a repairer about options, timing and an estimate.",
      "Review the finished repair before wearing or reselling.",
    ],
    provider: {
      name: "Sample Repair Studio",
      note: "Fictional provider · prototype only",
      guidance:
        "Cairo service area shown as an example. No address, opening hours or contact details are provided. Confirm availability and policies with a real provider before arranging a visit.",
    },
  },
  {
    slug: "recycle",
    title: "Recycle",
    headline: "Recycle it. Keep the fibre.",
    tagline: "Consider the material.",
    summary: "For textiles beyond reuse, learn how to prepare and sort responsibly.",
    intro:
      "Some pieces reach the end of their wearable life. Clean, dry and sorted textiles have the best chance of being recovered rather than discarded.",
    image: "/images/article-recycle.jpg",
    imageAlt: "Folded stacks of clothing sorted by colour",
    steps: [
      "Separate clean textiles from anything damp, soiled or hazardous.",
      "Keep like fibres together where the collector asks for it.",
      "Ask what happens to the material after collection before handing it over.",
    ],
    provider: {
      name: "Sample Fibre Collection",
      note: "Fictional provider · prototype only",
      guidance:
        "Cairo service area shown as an example. No address, opening hours or contact details are provided. Collection rules vary by material and by provider, so confirm them first.",
    },
  },
  {
    slug: "donate",
    title: "Donate",
    headline: "Donate it. Pass it on.",
    tagline: "Make a thoughtful handover.",
    summary: "Pass on clean, wearable pieces that meet a collection's current needs.",
    intro:
      "Donation works best when the receiving organisation can actually use what you bring. A quick call about current needs saves everyone time.",
    image: "/images/article-donate.jpg",
    imageAlt: "Hands folding clothing into a bag for donation",
    steps: [
      "Wash and dry everything, then check for missing buttons or torn seams.",
      "Ask the organisation which items and seasons they currently accept.",
      "Deliver in bags or boxes that are easy to handle and store.",
    ],
    provider: {
      name: "Sample Community Wardrobe",
      note: "Fictional provider · prototype only",
      guidance:
        "Cairo service area shown as an example. No address, opening hours or contact details are provided. Confirm a real organisation's accepted items and collection rules before making a journey.",
    },
  },
];

export function findArticle(slug: string): CircularArticle | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}
