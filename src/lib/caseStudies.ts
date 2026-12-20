export type CaseBeat = { time: string; text: string };

export type CaseStudy = {
  /** Work item id from src/lib/work.ts. */
  itemId: string;
  kicker: string;
  summary: string;
  challenge: string;
  decisions: string[];
  beats: CaseBeat[];
  delivered: string[];
};

/**
 * Concise case briefs for the four motion films, which were made from scratch.
 * Every line describes what is on screen in the film itself (structure, on-screen
 * text, timing). No clients, metrics or outcomes are claimed because none are on
 * record. Before/after comparisons do not apply to work built from nothing.
 */
export const caseStudies: CaseStudy[] = [
  {
    itemId: "motion-kiln",
    kicker: "Product film",
    summary:
      "A 20 second product film that follows one vessel from a lump of clay to a glazed, fired piece, with the wordmark arriving on the finished form.",
    challenge:
      "Show an entire making process in 20 seconds without losing the single object at the centre of it.",
    decisions: [
      "One vessel, one camera: the piece stays in the centre of frame, so every stage reads as the same object changing.",
      "The four stage names, thrown, trimmed, glazed and fired, sit as a running list on a pale field. Each one lights up in turn as the vessel reaches it.",
      "The firing beat flips the film to black with a glowing vessel and the list complete, marking the turn from raw material to finished product.",
      "The wordmark lands on the finished red vase, with the four stages kept beside it as the tagline.",
    ],
    beats: [
      { time: "0:00", text: "A mound of clay sits on the wheel. The cylinder rises: thrown." },
      { time: "0:04", text: "The wheel and a wooden rib shape the neck and shoulder: trimmed." },
      { time: "0:07", text: "The vessel turns pale, then colour comes in: glazed." },
      { time: "0:12", text: "Black field. The vessel glows in the kiln as the last stage is ticked: fired." },
      { time: "0:14", text: "Back into light on the finished red vase, with the kiln wordmark and tagline." },
    ],
    delivered: ["16:9 master, 0:20", "Poster frame", "Wordmark and tagline lock-up inside the film"],
  },
  {
    itemId: "motion-loonen",
    kicker: "Brand film",
    summary:
      "A 20 second brand film that takes a single bottle from spring to shelf through four proof points, ending on the line Not just pure, but proven.",
    challenge:
      "Turn a set of water quality claims into a calm, brand led story that still feels evidenced, in 20 seconds.",
    decisions: [
      "Each claim gets one simple physical image: a duck and spring colours for the source, a bubble for minerals, a bottle for glass.",
      "The third party testing table is shown in full instead of summarised. The column of ND (not detected) results does the persuading.",
      "Warm yellow and sky blue carry the opening sections; the clear glass bottle brings the green Loonen wordmark forward for the close.",
      "The film closes on the bottle, the wordmark and the tagline together, so the product and the promise land in one frame.",
    ],
    beats: [
      { time: "0:00", text: "Spring sourced: a duck on a yellow and blue title field." },
      { time: "0:04", text: "Filtered for purity, then mineral balanced with the mineral figures on screen." },
      { time: "0:09", text: "Third party tested and certified: the full table of ND results." },
      { time: "0:12", text: "Bottled in glass: the bottle appears and the Loonen wordmark settles beside it." },
      { time: "0:16", text: "Close on the bottle, the wordmark and Not just pure, but proven." },
    ],
    delivered: ["16:9 master, 0:20", "Poster frame"],
  },
  {
    itemId: "motion-tokenpocket",
    kicker: "Product commercial",
    summary:
      "An 18 second product commercial that presents a crypto wallet through three moves: a zero gas transfer, one wallet across chains, and a card you can spend with.",
    challenge:
      "Explain the product's benefits in 18 seconds without turning into a feature tour.",
    decisions: [
      "Open on the promise, not the product: a dark frame, a card cutting through a streak of light, and the line Send more. Pay zero gas.",
      "Each benefit gets its own visual language: a clean transfer interface, currency tokens orbiting the TP mark for one wallet across chains, and a physical card for spending.",
      "A dark hardware section shifts the tone before the close, with KeyVault hardware security, cold-wallet protection and the 35M+ global users figure set against the device.",
      "The commercial ends on the TP lock-up with a seasonal line: Happy Holidays, on-chain.",
    ],
    beats: [
      { time: "0:00", text: "Dark card, a streak of blue light, Send more. Pay zero gas." },
      { time: "0:02", text: "Transfer interface: a USDC amount on a clean card and Confirm Transfer." },
      { time: "0:04", text: "One wallet. Every chain. Currency tokens orbit the TP mark." },
      { time: "0:07", text: "The TP card turns in daylight: Gift. Travel. Spend." },
      { time: "0:11", text: "Dark device section: KeyVault hardware security and cold-wallet protection." },
      { time: "0:13", text: "35M+ global users, then the TP Token Pocket lock-up and seasonal sign-off." },
    ],
    delivered: ["16:9 master, 0:18", "Poster frame"],
  },
  {
    itemId: "motion-logo-animation",
    kicker: "Logo animation",
    summary:
      "A 15 second logo animation for tock: a cube with a countdown flips between focus and rest, then assembles into the wordmark.",
    challenge:
      "Make a new brand name legible and memorable in 15 seconds, with no voiceover to explain it.",
    decisions: [
      "The whole idea is carried by one object: a cube whose face counts down like a timer.",
      "Colour does the handover. Warm red is focus with the counter high; blue is rest with the counter down at 5.",
      "The wordmark is built on screen: to and the cube resolve into tock, with the cube kept as the o.",
      "The film ends on black with the logotype and the line flip to focus, so the logo is the last thing on screen.",
    ],
    beats: [
      { time: "0:00", text: "A cube turns on a dark stage, its face a dark ring." },
      { time: "0:02", text: "Red floor: focus assembles letter by letter as the counter runs down from 25." },
      { time: "0:05", text: "Cut to blue: rest rises beside the cube at 5." },
      { time: "0:09", text: "to and the cube reassemble on black into tock." },
      { time: "0:12", text: "Logotype hold with the tagline flip to focus." },
    ],
    delivered: ["16:9 master, 0:15", "Poster frame"],
  },
];

export function getCaseStudy(itemId: string): CaseStudy | undefined {
  return caseStudies.find((study) => study.itemId === itemId);
}
