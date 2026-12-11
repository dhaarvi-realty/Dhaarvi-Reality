/**
 * CLIENT REVIEW: the short guides on /plots and /commercial. General and
 * factual on purpose: no thresholds, rates, prices or legal numbers. Add one
 * only when it is verified from an official source, and cite that source in
 * a comment beside it.
 *
 * Names used, all checked against the authorities' own sites:
 * - HMDA (Hyderabad Metropolitan Development Authority), DTCP (Directorate of
 *   Town and Country Planning, Telangana) and GHMC (Greater Hyderabad
 *   Municipal Corporation) approve layouts, each within its own jurisdiction.
 * - TS RERA: the Telangana State Real Estate Regulatory Authority, under the
 *   Real Estate (Regulation and Development) Act, 2016 (rera.telangana.gov.in).
 */
export type GuidePoint = { title: string; text: string };
export type CategoryGuide = { title: [string, string]; intro: string; points: GuidePoint[] };

export const plotGuide: CategoryGuide = {
  title: ["What to check", "before buying a plot."],
  intro: "A short checklist our team goes through with you for every layout. Ask for each document, and have a lawyer review the title before you pay an advance.",
  points: [
    {
      title: "Layout approval and LP number",
      text: "The layout should be approved by the authority for its location: HMDA, DTCP or GHMC. Note the layout permit (LP) number on the approval and check the plot is shown on the approved plan.",
    },
    {
      title: "TS RERA registration",
      text: "Many plotted layouts must be registered with TS RERA. Where it applies, ask for the registration number and look it up on the TS RERA website.",
    },
    {
      title: "Clear title and encumbrance certificate",
      text: "Ask for the title documents that trace ownership to the seller, and an encumbrance certificate (EC) showing registered transactions on the land, such as sales and mortgages.",
    },
    {
      title: "Road width and access",
      text: "Check the width of the road in front of the plot and how the layout reaches the main road, on the approved plan and on site.",
    },
    {
      title: "Facing",
      text: "Note which direction the plot faces. It shapes how a house can be planned, and many buyers have a preference.",
    },
    {
      title: "Layout amenities",
      text: "See what the layout provides and what is already built: internal roads, drainage, water and power lines, street lights, and the parks and open spaces on the approved plan.",
    },
  ],
};

export const commercialGuide: CategoryGuide = {
  title: ["Understanding", "a commercial lease."],
  intro: "The terms that decide what a space really costs. Ask for each one in writing before you sign.",
  points: [
    {
      title: "Bare shell, warm shell or furnished",
      text: "A bare shell is the structure and basic services; you plan and pay for the interiors. A warm shell usually adds finished floors, ceilings, lighting, air-conditioning and washrooms. A furnished space comes ready to use. What each term includes varies, so ask for the specification.",
    },
    {
      title: "Carpet area and built-up area",
      text: "Carpet area is the usable floor inside the walls. Built-up area adds the walls, and super built-up (chargeable) area adds a share of common areas such as lobbies. Ask which area the rent is quoted on.",
    },
    {
      title: "Deposit, maintenance and lock-in",
      text: "Ask how much the security deposit is and when it is refunded, what the monthly maintenance covers and how it is charged, how long the lock-in is and the notice period after it, and how the rent changes each year.",
    },
  ],
};
