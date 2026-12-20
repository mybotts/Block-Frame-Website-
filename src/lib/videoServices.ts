import type { WorkItem } from "@/lib/work";
import { workItems } from "@/lib/work";

export type VideoService = {
  slug: string;
  /** Meta title without the brand suffix. */
  title: string;
  h1: string;
  /** Meta description and the opening paragraph. */
  description: string;
  /** Lane name used to pre-set the quote form. */
  lane: string;
  forWho: string[];
  included: { title: string; text: string }[];
  steps: { title: string; text: string }[];
  /** Work item ids for the examples grid. */
  exampleIds: string[];
  /** Optional line above the examples grid. */
  examplesNote?: string;
  related: { label: string; href: string }[];
  faqs: { q: string; a: string }[];
};

/**
 * Video editing service pages. Motion graphics and 3D animation are not
 * duplicated here: both point at /motion-design, which already carries the
 * samples and categories for that intent.
 */
export const videoServices: VideoService[] = [
  {
    slug: "saas-launch-videos",
    title: "SaaS launch videos",
    h1: "Launch videos for SaaS products.",
    description:
      "Launch films, demo edits and cutdowns for SaaS teams shipping a new product or feature, built from your screen recordings and product renders.",
    lane: "Ads",
    forWho: [
      "SaaS teams launching a new product, feature or pricing page",
      "Founders who need a 30 to 60 second launch cut for the site and social",
      "Product marketers testing two hooks or two lengths before launch day",
      "Teams with screen recordings and no time to turn them into a film",
    ],
    included: [
      {
        title: "Launch film",
        text: "One 30 to 60 second cut that opens on the product and the problem, then the workflow, then the call to action.",
      },
      {
        title: "Demo capture edit",
        text: "Screen recordings cut down to the moments that matter, cleaned up with zooms, callouts and captions.",
      },
      {
        title: "Cutdowns for testing",
        text: "Hook and length variations in 16:9, 1:1 and 9:16 so the same idea can run on the site, YouTube, LinkedIn and paid social.",
      },
      {
        title: "Clean master",
        text: "Captions that read on mute, a clean master file, and the project files if you want them.",
      },
    ],
    steps: [
      {
        title: "Brief",
        text: "Send the feature, the audience, the launch date and any screen recordings or product renders.",
      },
      {
        title: "First cut",
        text: "We return a review link with the launch film and one alternate hook.",
      },
      {
        title: "Notes and delivery",
        text: "Apply timestamped notes, then deliver the masters and cutdowns sized for each channel.",
      },
    ],
    exampleIds: ["motion-tokenpocket", "motion-kiln"],
    related: [
      { label: "Motion design for product launches", href: "/motion-design#product-launches" },
      { label: "Commercial editing", href: "/services/commercial-editing" },
      { label: "Build a brief", href: "/brief" },
    ],
    faqs: [
      {
        q: "Can you work from screen recordings only?",
        a: "Yes. Screen recordings, product renders, or a walkthrough recorded with the product team are enough to start. If nothing is recorded yet, we write a shot list to capture first.",
      },
      {
        q: "How many versions do we get?",
        a: "The quote lists the launch film plus the hook and length variations you need. Extra cutdowns can be added once the first cut is approved.",
      },
      {
        q: "Where should the video run?",
        a: "Usually the launch page, YouTube, LinkedIn and paid social. You get 16:9, 1:1 and 9:16 masters so the same cut fits each placement.",
      },
    ],
  },
  {
    slug: "commercial-editing",
    title: "Commercial editing",
    h1: "Commercial editing for ads and brand films.",
    description:
      "Commercial editing for product ads, brand films and campaigns: one idea per cut, hook and length variations, graded and mixed for every placement.",
    lane: "Ads",
    forWho: [
      "Brands and agencies that need product or campaign films cut from existing footage",
      "DTC teams testing hooks and lengths on paid social",
      "Marketing teams sitting on a library of b-roll",
      "Launch teams that want one campaign cut for web, YouTube and social",
    ],
    included: [
      {
        title: "One idea per cut",
        text: "Each edit makes one point: hook, product, proof, call to action, and nothing that does not earn its seconds.",
      },
      {
        title: "Hook and length variations",
        text: "Two hooks or two lengths over the same body so you can test without reshooting.",
      },
      {
        title: "Grade, sound and captions",
        text: "Colour matched, music and mix balanced, captions readable on mute.",
      },
      {
        title: "Masters for every placement",
        text: "16:9, 4:5 and 9:16 exports sized for web, YouTube and paid social.",
      },
    ],
    steps: [
      {
        title: "Brief",
        text: "Send the footage, the product, the placement and any brand guidelines. We confirm scope, price and turnaround before starting.",
      },
      {
        title: "First cut",
        text: "You get a review link with the primary cut and the alternate hook or length.",
      },
      {
        title: "Notes and delivery",
        text: "Timestamped notes are applied in the next pass, then the masters are delivered in each ratio.",
      },
    ],
    exampleIds: ["ad-sola-mirror", "ad-sola-sunbeam"],
    related: [
      { label: "AI-assisted video", href: "/services/ai-assisted-video" },
      { label: "SaaS launch videos", href: "/services/saas-launch-videos" },
      { label: "All ads work", href: "/work#ads" },
      { label: "Build a brief", href: "/brief" },
    ],
    faqs: [
      {
        q: "Do you provide the footage?",
        a: "No. Commercial editing starts from footage you own or have licensed. If the product has not been shot, a product film built from renders is a motion design project instead.",
      },
      {
        q: "Can you follow our brand guidelines?",
        a: "Yes. Send the brand kit, fonts and references; grade, type and sound follow your guidelines.",
      },
      {
        q: "What about AI-generated visuals?",
        a: "When a cut uses AI-generated visuals we say so on the sample and in the delivery notes. It is never hidden.",
      },
    ],
  },
  {
    slug: "youtube-editing",
    title: "YouTube video editing",
    h1: "YouTube editing for episodes and podcasts.",
    description:
      "YouTube editing for episodes, podcasts and webinars: chaptered cuts with b-roll, graphics, captions and a clean master for your channel.",
    lane: "Long-form",
    forWho: [
      "Creators and podcasters publishing weekly long-form",
      "B2B teams with webinars and product walkthroughs to reuse",
      "Founders who record and need a finished, chaptered cut",
      "Channels that also want Shorts cut from the same recording",
    ],
    included: [
      {
        title: "Chaptered long-form cut",
        text: "One through-line, a cold open that earns the click, and chapters that match the description timestamps.",
      },
      {
        title: "B-roll, graphics and captions",
        text: "Cutaways where they help, on-screen graphics where they clarify, captions spelled and timed by hand.",
      },
      {
        title: "Clean master and audio",
        text: "Levels balanced and noise reduced, mastered for YouTube so it sounds right on phones and headphones.",
      },
      {
        title: "Shorts from the same footage",
        text: "Vertical cuts pulled from the episode's strongest moments, hooked in the first second and captioned for mute viewing.",
      },
    ],
    steps: [
      {
        title: "Brief",
        text: "Send the recording, the audience and the goal of the episode. We confirm scope, price and turnaround first.",
      },
      {
        title: "First cut",
        text: "We watch or listen to the full recording, pick the through-line, then send a review link.",
      },
      {
        title: "Notes and delivery",
        text: "Apply timestamped notes, then deliver the master, chapters and any Shorts in 9:16.",
      },
    ],
    exampleIds: ["clip-narcissist", "clip-know-how-to-lose"],
    examplesNote:
      "Shorts cut from long-form recordings. Long-form samples stay private and are shared on request.",
    related: [
      { label: "Long-form lane", href: "/work#long-form" },
      { label: "Short-form lane", href: "/work#short-form" },
      { label: "Build a brief", href: "/brief" },
    ],
    faqs: [
      {
        q: "Do you watch the whole recording?",
        a: "Yes. We watch or listen to the full recording first, pick the through-line, then cut. That is how the cold open and the chapters get chosen.",
      },
      {
        q: "Do you edit multi-camera podcasts?",
        a: "Yes. Multi-cam podcasts are synced and cut between cameras, with the audio mastered for YouTube.",
      },
      {
        q: "How are long-form samples shared?",
        a: "Long-form client work stays private. Ask and we send private links that fit your format.",
      },
    ],
  },
  {
    slug: "ai-assisted-video",
    title: "AI-assisted video",
    h1: "AI-assisted video, used where it helps.",
    description:
      "AI-assisted video for ads and social: generated visuals, synthetic voiceover and corrected captions used where they improve the cut, and always labelled.",
    lane: "Ads",
    forWho: [
      "Teams that want to test an ad concept before shooting it",
      "Brands that need product visuals they have not shot yet",
      "Creators who need a consistent voiceover or captions at volume",
      "Marketing teams that need variations fast without a reshoot",
    ],
    included: [
      {
        title: "Generated visuals",
        text: "AI-generated scenes and product shots for concepts that are not on camera yet, labelled as AI-generated visuals wherever they appear.",
      },
      {
        title: "Synthetic voiceover",
        text: "Voiceover in a consistent voice for drafts and iterations, with the script confirmed before generation.",
      },
      {
        title: "Corrected captions",
        text: "Captions generated, then timed and corrected by hand so they read on mute.",
      },
      {
        title: "Human edit on top",
        text: "Every cut is still edited, graded and mixed by hand. The tools speed up the draft; the edit decides what ships.",
      },
    ],
    steps: [
      {
        title: "Brief",
        text: "Send the concept, the placement and any brand assets or product renders to work from.",
      },
      {
        title: "First cut",
        text: "We return a review link and mark exactly where AI-generated visuals or voice are used.",
      },
      {
        title: "Notes and delivery",
        text: "Apply timestamped notes, then deliver masters with the AI use noted in the delivery notes.",
      },
    ],
    exampleIds: ["ad-sola-mirror", "ad-sola-sunbeam"],
    examplesNote: "Both cuts use AI-generated visuals, as labelled on each sample.",
    related: [
      { label: "Commercial editing", href: "/services/commercial-editing" },
      { label: "Motion design", href: "/motion-design" },
      { label: "All ads work", href: "/work#ads" },
      { label: "Build a brief", href: "/brief" },
    ],
    faqs: [
      {
        q: "Will viewers know AI was used?",
        a: "Yes. Any cut that uses AI-generated visuals is labelled AI-generated visuals on the site, and the delivery notes say where it was used.",
      },
      {
        q: "Can you use our brand assets?",
        a: "Yes. Your logo, fonts and product renders go in as reference and we keep to your brand guidelines.",
      },
      {
        q: "Do you use AI for the edit itself?",
        a: "The edit, grade and mix are done by hand. AI tools are used for specific assets such as generated visuals, voiceover drafts and captions, and only where they help the cut.",
      },
    ],
  },
];

export function getVideoService(slug: string): VideoService | undefined {
  return videoServices.find((service) => service.slug === slug);
}

export function videoServiceExamples(service: VideoService): WorkItem[] {
  return service.exampleIds
    .map((id) => workItems.find((item) => item.id === id))
    .filter((item): item is WorkItem => item !== undefined);
}



/** Metadata shared by every /services/<slug> page in this file. */
export function videoServiceMetadata(service: VideoService): import("next").Metadata {
  const url = "https://www.blockframe.cloud/services/" + service.slug;
  return {
    title: service.title,
    description: service.description,
    alternates: { canonical: url },
    openGraph: {
      title: service.title + " | BlockFrame Labs",
      description: service.description,
      url,
      siteName: "BlockFrame Labs",
      images: [{ url: "/images/og-preview.png", width: 1200, height: 630, alt: service.title }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: service.title + " | BlockFrame Labs",
      description: service.description,
      images: ["/images/og-preview.png"],
    },
  };
}
