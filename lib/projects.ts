export type Block =
  | { p: string }
  | { h: string }
  | { ul: string[] }
  | { dl: [string, string][] }
  | { img: string; alt: string; caption?: string; phone?: boolean }
  | { row: { img: string; alt: string }[]; caption?: string }
  | { quote: string }
  | { note: string }
  | { link: string; label: string };

export type Section = { id: string; title: string; blocks: Block[] };

export type Project = {
  slug: string;
  title: string;
  short: string;
  blurb: string;
  /** Name used in the page lists, the large red page title, and the black line under the hero. */
  name: string;
  home: string;
  heading: string;
  headline?: string;
  category: string;
  role: string;
  when: string;
  cover: string;
  coverAlt: string;
  meta: [string, string][];
  files: { label: string; href: string }[];
  sections: Section[];
};

const s = (id: string, title: string, ...blocks: Block[]): Section => ({ id, title, blocks });

export const projects: Project[] = [
  {
    slug: 'trace',
    title: 'Trace: an AR wayfinding app',
    short: 'Trace',
    blurb: 'Indoor wayfinding that helps people feel sure of where they are. A 2D map first, AR as an option, and step-free routes built in.',
    name: "Trace: An AR Wayfinding App",
    heading: "TRACE",
    headline: "Trace: Indoor Wayfinding Case Study",
    home: "Trace is an indoor wayfinding app that helps people feel sure of where they are, and that they’re heading the right way, inside buildings they don’t know. It puts a 2D map first, keeps AR as an option, and adds voice directions so you don’t have to hold your phone up. Step-free routes, ramp access, and elevator warnings are built in for people who can’t take the stairs.",
    category: 'UX / UI · Mobile',
    role: 'Research, information architecture, wireframes, hi-fi design',
    when: 'May 2025 – Sep 2026',
    cover: 'trace-screens',
    coverAlt: 'Three Trace phone screens: a destination card with step-free and stairs routes, a 2D map with a route, and AR arrows down a hallway.',
    meta: [
      ['Role', 'UX/UI designer (solo project)'],
      ['Timeline', 'May 2025 – September 2026'],
      ['Platform', 'iOS concept with an admin side'],
      ['Deliverables', 'Research model, four personas, site map, 26 low-fi wireframes, hi-fi screens'],
    ],
    files: [
      { label: 'Site map (Figma)', href: 'https://www.figma.com/design/n71ieBKLNdpyEdme9fxqaa/Trace-Sitemap' },
      { label: 'Low-fi wireframes (Figma)', href: 'https://www.figma.com/design/UqD44bsJ0wN7hKo3Rnpwjt/LowFi-Core-Screens-Trace' },
      { label: 'Affinity map (FigJam)', href: 'https://www.figma.com/board/wrLN5SKBekD2BiU36QlgkN/Affinity-Map---Trace' },
      { label: 'Secondary research', href: 'https://docs.google.com/document/d/1FzgliYrMcjayE76ERT71RRXuOm5i7EVp0p06ooBh7sk' },
    ],
    sections: [
      s('overview', 'Project Snapshot',
        { p: 'Trace started as an AR-first navigation app. My research moved it to a map-first design that confirms your location, works without holding a phone up, and keeps AR as an option.' }),
      s('problem', 'Problem Statement',
        { p: 'People in unfamiliar buildings mostly start walking and look for help only when they’re unsure. Maps and AR arrows tell them which way to turn. They rarely say where you are, whether you’re on track, or how to recover when you’re not.' },
        { p: 'That gap costs the most when being lost costs the most: a patient looking for a clinic, a wheelchair user who needs the right entrance, a visitor in someone else’s office. Many of them can’t hold a phone up.' },
        { quote: 'How do we give people reliable confidence, at the moments they’re unsure, that they’re heading the right way, without asking them to give up their hands, attention or dignity to get it?' }),
      s('research', 'Research',
        { p: 'I researched before designing, and let the research argue with the concept.' },
        { dl: [
          ['Spatial cognition', 'People rely on landmarks and confirmation cues. Guidance works best when it is sparse and placed at decision points.'],
          ['AR navigation', 'AR can speed people up and lower anxiety, but the evidence is thin and indoor positioning isn’t solved.'],
          ['Accessibility', 'AR camera views expose nothing to a screen reader, and holding a phone up isn’t possible for everyone.'],
          ['Competitors', 'In public materials, none of the products reviewed showed landmark-based instructions or “you’ve gone too far” cues.'],
          ['Organizations', 'No single person owns the whole map, so upkeep likely matters more than creation.'],
        ] },
        { h: 'Research model' },
        { note: 'The interviews, survey and observations behind this model are simulated, not collected from real people. I used it to stress-test hypotheses and shape personas. Testing with real people comes next.' },
        { p: 'The model pushed back on the starting idea. It moved the problem from “show people a route” to “confirm where they are.”' }),
      s('principles', 'Principles',
        { dl: [
          ['Help at the moment of doubt', 'A glanceable next-instruction card, then get out of the way.'],
          ['Confirm before you direct', 'A “you are here” marker, arrival confirmation and an off-route state.'],
          ['Work without camera, hands, sound or sight', '2D first, text-first directions, optional voice and haptics.'],
          ['Accuracy before spectacle', 'AR falls back to 2D when it can’t be trusted.'],
          ['Keep a human within reach', 'Shared pins, message a friend, report a problem.'],
          ['Design the upkeep', 'An admin dashboard for landmarks, closures and elevator outages.'],
        ] }),
      s('people', 'Who it’s for',
        { p: 'Four provisional personas, built from the research model and still to be checked against real people.' },
        { dl: [
          ['Alex, 26, marketing associate', 'Visits client offices. Needs fast, clear steps and easy recovery from a wrong turn.'],
          ['Priya, 21, college student', 'Large campus. Needs to reach class on time and share a location to meet friends.'],
          ['James, 34, graphic designer', 'Uses a screen reader and a cane. Needs accurate audio and feedback at every decision point.'],
          ['Margaret, 68, retired teacher', 'Uses a walker. Needs step-free routes, elevator status and simple instructions.'],
        ] }),
      s('architecture', 'Architecture',
        { p: 'The site map groups Trace into nine sections. Navigate is the core; the sections around it cover meeting a friend, recovering from a mistake, accessibility and keeping maps current. Fallback and error states sit next to the pages they protect.' },
        { p: 'I wireframed 26 screens before choosing a visual direction. Eight are edge states, because failure moments mattered as much as the happy path.' }),
      s('iterations', 'Iterations',
        { p: 'The design changed twice, and both changes came from one question: does the person have to hold their phone up?' },
        { dl: [
          ['v1 · AR first', 'The original brief. If AR is the primary mode, every AR failure becomes an app failure.'],
          ['v2 · 2D first', 'The map became the main canvas. AR became optional, with a clear way back.'],
          ['v3 · Voice', 'A speaker button for spoken directions, so the phone can stay down. The written instruction stays on screen.'],
        ] }),
      s('final', 'Final design',
        { p: 'Join an organization by pin or QR code, pick a room, choose a step-free or stairs route, then follow it in 2D or AR. Both views share one layout, so switching feels like changing the view, not the app.' },
        { img: 'trace-orgs', alt: 'Four onboarding screens: organizations list, add organization pin, building list, and room search.', caption: 'Joining an organization and finding a room.' },
        { img: 'trace-annotated', alt: 'All seven key screens with handwritten red annotations explaining each control.', caption: 'Annotated flow.' }),
      s('outcomes', 'Outcomes and limits',
        { p: 'The main outcome is a changed product with a traceable path from research to screens. I don’t have usability results yet, so I’m not claiming any.' },
        { ul: [
          'No usability testing yet, and no WCAG audit.',
          'AR and indoor positioning are untested.',
          'Hi-fi screens cover onboarding, route options, 2D and AR. Shared pins, recovery and admin exist as wireframes.',
        ] },
        { h: 'Next' },
        { ul: [
          'Replace the research model with real interviews.',
          'Usability-test three journeys: find a place, find a friend, recover from a wrong turn.',
          'Test voice and haptics with people who use screen readers or canes.',
        ] }),
      s('reflection', 'Reflection',
        { ul: [
          'Let the research argue with the concept.',
          'Design the baseline first. A 2D map that always works made AR safe to include.',
        ] }),
    ],
  },
  {
    slug: 'national-gallery-of-art',
    title: 'National Gallery of Art: AI training program',
    short: 'National Gallery of Art',
    blurb: 'A ten-week internship: staff interviews, a five-tier AI maturity framework, and a training site that meets people at their own level.',
    name: "The National Gallery of Art: AI Training Program",
    heading: "The National Gallery of Art",
    headline: "AI Training Program",
    home: "At the National Gallery of Art, I spent ten weeks as a digital services intern designing an AI training program for the Technology & Digital Services department. I interviewed staff and cataloged how they already use AI. From that I built a five-tier AI maturity framework, then turned it into a training website, with a sitemap, wireframes, and final designs. The program meets people at their own level, from cautious beginner to the person who deploys AI across the museum’s systems.",
    category: 'UX research · Web',
    role: 'Research, framework, IA, wireframes, final design',
    when: 'Jun – Aug 2026',
    cover: 'nga-ui',
    coverAlt: 'Four screens of the NGA AI training site: homepage, self-assessment, learning dashboard and FAQ.',
    meta: [
      ['Role', 'Digital Services Intern, Technology & Digital Services'],
      ['Timeline', 'June 1 – August 10, 2026'],
      ['Team', 'Independent designer and researcher, supervised by Emily Black'],
      ['Deliverables', 'Use case analysis, five-tier framework, team norms, site map, 14 low-fi wireframes, final designs'],
    ],
    files: [
      { label: 'Site map (Figma)', href: 'https://www.figma.com/design/DBX3r0CfPX7XmIuACXm0iY/NGA-TDS-AI-Training-Program--Sitemap' },
      { label: 'Affinity map (FigJam)', href: 'https://www.figma.com/board/BHfsnaxSsxC5uGh8S9rdVE/NGA-Affinity-Map' },
    ],
    sections: [
      s('overview', 'Project Snapshot',
        { p: 'In ten weeks I designed an AI training program for the museum’s Technology & Digital Services department, grounded in staff interviews and a registry of the AI use cases already happening there.' },
        { p: 'I also prototyped how AI agents could coordinate tasks and share information between teams. This case study focuses on the training program.' }),
      s('problem', 'Problem Statement',
        { p: 'Staff already use AI every day, but each person does it alone, with different tools, personal safeguards and no shared standard.' },
        { dl: [
          ['No shared standard', 'All eight interviewees use AI daily or near-daily. Human review was a personal habit, not a team rule.'],
          ['Uneven access', 'Which tools people could use depended on their team.'],
          ['Nowhere to share', 'Everyone built a private system of chats and notes, so useful context left with its owner.'],
        ] },
        { quote: 'How might we help staff at very different levels of AI experience build skills, confidence and safe habits through one program?' }),
      s('research', 'Research',
        { dl: [
          ['8 staff interviews', 'Eight roles, from technical lead to director of data and analytics.'],
          ['Use case registry', 'Nearly 40 entries, each recording a human oversight step.'],
          ['4 follow-on interviews', 'How AI should work in meetings and shared documents, giving eight proposed team norms.'],
        ] }),
      s('insights', 'Key insights',
        { p: 'Individual AI use is already mature. The gaps are shared standards, tool access, and workflows that connect systems.' },
        { ul: [
          'Several people asked for the same thing: an AI that works across calendars, email, notes and ticketing.',
          'Verification scales with technical risk.',
          'Team-level use lags individual use.',
          'Concerns are shared: hallucination, skill atrophy, privacy, bias, environmental impact and jobs.',
        ] }),
      s('people', 'Five tiers',
        { p: 'The AI Personas Framework sorts staff into five tiers, each with a persona, so one program can serve very different starting points.' },
        { img: 'nga-personas', alt: 'Five illustrated persona cards: No Access, Explorer, Analyst, Builder, Operator.' },
        { p: 'I recommended starting with Explorers moving up to Analysts: likely the largest group, already curious, and where wins are easiest to see.' }),
      s('architecture', 'Architecture',
        { p: 'Six sections follow one loop: assess, learn, apply, share. Each part answers something heard in research.' },
        { dl: [
          ['One path can’t serve five starting points', 'A self-assessment places each person, and each tier gets its own path.'],
          ['Review habits are personal', 'Shared norms apply to every tier.'],
          ['Trust builds by testing small', 'A Practice Lab offers low-risk exercises on real work.'],
          ['Context lives in private systems', 'A shared prompt and workflow library.'],
        ] },
        { p: 'I wireframed 14 screens: 11 desktop pages covering the learner journey and 3 mobile screens.' }),
      s('final', 'Final design',
        { img: 'nga-ui', alt: 'Final homepage, self-assessment, learning dashboard and FAQ.' },
        { ul: [
          'Museum identity first: the wordmark, serif headings and generous white space.',
          'Color maps the tiers, so the framework is visible at a glance.',
          'Encouragement over pressure: a progress ring and small weekly tasks.',
          'A safe place for basic questions, for learners who worry about looking behind.',
        ] }),
      s('limits', 'Limits and next steps',
        { ul: [
          'One department and small numbers; this shows how one team works, not the whole museum.',
          'Interviewees were experienced users, so the two lowest tiers are least grounded.',
          'Experience levels are self-reported, and the team norms are proposals not yet validated.',
        ] },
        { p: 'Next: pilot with Explorers, test the self-assessment with real staff, and name owners for privacy, security and bias questions.' }),
      s('reflection', 'Reflection',
        { ul: [
          'Let the research set the structure.',
          'Design for trust as much as usability.',
          'Say where the evidence is thin.',
        ] }),
    ],
  },
  {
    slug: 'point-of-departure',
    title: 'Point of Departure: is your ride coming?',
    short: 'Point of Departure',
    blurb: 'A brand identity and a no-download trip page for a Virginia charter ride company, so a 3 AM passenger knows the ride is still on.',
    name: "Point of Departure",
    heading: "Point of Departure",
    headline: "Is your ride coming?",
    home: 'A brand identity and a no-download trip page for a Virginia charter ride company, so a 3 AM passenger knows the ride is still on.',
    category: 'Brand identity · UX / UI',
    role: 'Client interview, identity, concept, prototype, testing',
    when: 'Fall 2026',
    cover: 'pod-social',
    coverAlt: 'Point of Departure social post in deep brown: “We’ll be there.” with a photo of a driver.',
    meta: [
      ['Role', 'Designer (ART 3565, Virginia Tech)'],
      ['Client', 'Point of Departure, a charter ride company. Concept only; not delivered or launched.'],
      ['Deliverables', 'Visual identity, trip-page prototype, two rounds of testing'],
    ],
    files: [{ label: 'Clickable prototype (Figma)', href: 'https://www.figma.com/proto/u7VuVXGLdjw8kLJEM3PlvB/HiFis-POD' }],
    sections: [
      s('client', 'The client',
        { p: 'Point of Departure began with student airport rides. When rideshare took that volume, it moved to charters for Virginia Tech departments, students and parents, weddings, conferences and airport travelers.' },
        { p: 'In my interview, the owner described riders who don’t want a stranger picking them up at 3 AM. Reliability and communication are the business.' }),
      s('identity', 'Identity',
        { p: 'A warm palette of deep brown, earth, sage, gray-green, ivory and muted blue, set in Dagny Pro. The road in the mark later became the product’s progress bar.' },
        { p: 'Contrast was checked first: deep brown on ivory is 15.3:1. Sage on ivory is 3.3:1, so sage is used for shapes, never body text.' },
        { img: 'pod-van', alt: 'Brown passenger van with the Point of Departure logo.', caption: 'Vehicle mockup.' },
        { img: 'pod-cards', alt: 'Business cards die-cut in the shape of a van.', caption: 'Die-cut business cards.' }),
      s('problem', 'Problem Statement',
        { p: 'Shannon is a persona built from the owner’s customer worries: a retired professor who flies out early. Will the ride cancel? Who is picking me up? Is it still on tonight?' },
        { quote: '“I just want to know that my ride is actually going to show up.” — Shannon (persona)' }),
      s('concept', 'One link, no app',
        { dl: [
          ['Status in words', 'A card that says “Still on,” not a tracking dot to decode.'],
          ['A page, not a download', 'It opens from the link in the confirmation email.'],
          ['A named backup', 'The next driver is named two days out.'],
        ] },
        { row: [
          { img: 'pod-wire-stillon', alt: 'Grayscale wireframe: trip to Roanoke Airport, still on, with a step list.' },
          { img: 'pod-wire-changed', alt: 'Grayscale wireframe: your driver has changed, Sam is taking over.' },
        ], caption: 'Round 1, grayscale first.' }),
      s('testing', 'Testing',
        { p: 'Round 2: five testers, six tasks. Average ease was 6.3 out of 7 across 30 scores. Messaging the driver scored lowest, at 4.8.' },
        { ul: [
          '4 of 5 asked to change “Message us.” Two could not find the button.',
          '3 of 5 wanted stronger hierarchy and bolder key facts.',
          'After a driver swap, some screens still showed the old driver.',
        ] },
        { h: 'What changed' },
        { dl: [
          ['“Message us” → “Message Sam”', 'The button names who you reach.'],
          ['“Meet your new driver”', 'After a swap, the card says so, and Sam appears on every screen after.'],
          ['Bold key facts', 'Pickup time and status stand out.'],
        ] }),
      s('final', 'Final design',
        { row: [
          { img: 'pod-arrived-final', alt: 'Hi-fi screen: Sam has arrived, with driver details, trip timeline and a safety note.' },
          { img: 'pod-youve-arrived', alt: 'Hi-fi screen: you’ve arrived, family notified, rate your driver.' },
        ] },
        { p: 'Status is the headline, so color is never the only signal. Driver, vehicle and plate sit in one place, and the safety message is in plain words.' }),
      s('ai', 'Where AI helped',
        { dl: [
          ['Mine', 'The owner interview, brand identity, persona, concept, backup-driver idea, road idea, and running all five tests.'],
          ['Claude’s', 'First drafts of wireframes and hi-fi screens from my direction, the testing protocol and the pitch deck. I built the final screens in Figma.'],
        ] }),
    ],
  },
  {
    slug: 'weather-gov',
    title: 'Weather.gov redesign (NOAA)',
    short: 'Weather.gov',
    blurb: 'Untangling a government weather site: information architecture, a consistent component system, and clearer paths to alerts.',
    name: "NOAA (National Oceanic and Atmospheric Administration)",
    heading: "WEATHER.GOV",
    home: 'Untangling a government weather site: information architecture, a consistent component system, and clearer paths to alerts.',
    category: 'Web redesign · IA',
    role: 'Information architecture, design system, landing and news pages',
    when: '',
    cover: 'noaa-after-home',
    coverAlt: 'Redesigned National Weather Service homepage with a navy navigation bar and temperature map.',
    meta: [
      ['Scope', 'Landing page, footer, news page, sitemap'],
      ['Goal', 'Remove redundant links while following brand guidelines'],
    ],
    files: [
      { label: 'Clickable prototype (Figma)', href: 'https://www.figma.com/proto/NN3alV5LneTMbN0RnpAfKx/Weather.gov-Redesign--Handoff-?node-id=347-1098' },
      { label: 'Sitemap (FigJam)', href: 'https://www.figma.com/board/pxtGq7cxBqw9PXQs0ERVvZ/weather.gov-IA--Handoff-' },
    ],
    sections: [
      s('problem', 'Problem Statement',
        { p: 'Weather.gov is the official site of the U.S. National Weather Service: forecasts, warnings, radar, climate information and safety resources, for everyone from casual users to emergency responders.' },
        { p: 'Years of incremental updates left it hard to use:' },
        { ul: [
          'Duplicate links scattered across sections, especially the footer.',
          'An inconsistent visual system that felt outdated and overwhelming.',
          'Accessibility issues that matter most in emergencies.',
        ] }),
      s('architecture', 'Architecture',
        { p: 'First, untangle the structure. I built a sitemap that consolidates repeated links and groups content into Weather, Safety, News, Education, Resources and About.' }),
      s('system', 'Design system',
        { ul: [
          'A color palette aligned with government accessibility standards.',
          'Modular cards for forecasts, alerts and events.',
          'Consistent type and spacing for readability.',
        ] }),
      s('flows', 'Key flows',
        { dl: [
          ['Local forecasts', 'Search made prominent, so a forecast is one or two clicks away.'],
          ['Alerts', 'Grouped under a single “Active Alerts” section.'],
          ['Safety', 'Hazards organized into clear categories.'],
        ] }),
      s('before-after', 'Before and after',
        { h: 'Homepage' },
        { img: 'noaa-before-home', alt: 'Before: dense original weather.gov homepage.', caption: 'Before' },
        { img: 'noaa-after-home', alt: 'After: redesigned homepage with a large temperature map.', caption: 'After' },
        { h: 'Footer' },
        { img: 'noaa-before-footer', alt: 'Before: footer with many columns of links.', caption: 'Before' },
        { img: 'noaa-after-footer', alt: 'After: navy footer with four clear link groups.', caption: 'After' },
        { h: 'News' },
        { img: 'noaa-before-news', alt: 'Before: news page as a long text list.', caption: 'Before' },
        { img: 'noaa-after-news', alt: 'After: article discovery with filters and featured articles.', caption: 'After' }),
      s('learned', 'What I learned',
        { ul: [
          'Removing content is as important as designing new content.',
          'Accessibility has to be foundational, not added later.',
          'People trust what is clear and consistent.',
        ] }),
    ],
  },
  {
    slug: 'pre-faint',
    title: 'Pre-Faint Interface',
    short: 'Pre-Faint',
    blurb: 'A team concept that pairs a heart monitor with a phone, warns people before they faint, and alerts trusted contacts if they don’t respond.',
    name: "Pre-Faint Interface",
    heading: "Pre-Faint Interface",
    home: 'A team concept that pairs a heart monitor with a phone, warns people before they faint, and alerts trusted contacts if they don’t respond.',
    category: 'HCI · Mobile and wearable',
    role: 'Design lead on a team of five',
    when: 'Fall 2026',
    cover: 'pf-cover',
    coverAlt: 'Three Pre-Faint screens: connecting a wearable, the home screen with live heart rate, and choosing a condition.',
    meta: [
      ['Course', 'CS 3724, Human-Computer Interaction'],
      ['My role', 'Design lead: site map, prototype, interface theme'],
      ['Team', 'Shreya Deshpande, Yuli Cai, Sabina Borjes, Ximena Gomez De Dios, Eva Ellis'],
      ['Status', 'Student concept. Not a medical device and not clinically tested.'],
    ],
    files: [],
    sections: [
      s('problem', 'Problem Statement',
        { p: 'When someone is about to faint, thinking and fine movement drop quickly. Small icons, deep menus and multi-step confirmations stop working.' },
        { p: 'Our team designed for warning, response and help: a wearable detects a change, the system evaluates it, the person is warned, and trusted contacts are notified if there is no response.' }),
      s('research', 'What we learned',
        { p: 'We used interviews, a survey, personas and literature research. The pool of eligible people was small, so these are early signals.' },
        { ul: [
          'People cared less about their raw heart rate than about what it meant for them, so trends show what is good, average or bad.',
          'Not everyone wanted it. One concern was that being monitored could make a person feel exposed, so the interface has to be subtle.',
        ] }),
      s('design', 'Design',
        { p: 'Calm blue, large targets and one clear action per step. Setup connects the wearable, records the person’s condition and adds emergency contacts.' },
        { row: [
          { img: 'pf-wearable', alt: 'Connect your wearable over Bluetooth, in three steps.' },
          { img: 'pf-profile', alt: 'Medical profile with name, age and emergency contacts.' },
          { img: 'pf-condition', alt: 'Choose diagnoses, medications and warning signs.' },
          { img: 'pf-home', alt: 'Home screen with live heart rate and last warning.' },
        ], caption: 'High-fidelity screens.' }),
      s('open', 'Open questions',
        { ul: [
          'How accurate is the wearable, and what happens when an alert is missed?',
          'How do we protect privacy when location is shared?',
          'Can people tell a warning from an emergency? Usability testing would answer this.',
        ] }),
    ],
  },
];

export const playground = [
  {
    id: 'arabic-type',
    name: "Arabic Type Design Spreads",
    heading: "Arabic Typography Book Spreads",
    home: "This is a class project, and our task was to make a pattern out of Arabic type, and make a spread.",
    img: 'arabic',
    alt: "Poster-like page of brown geometric Arabic lettering patterns, titled Arabic Type.",
    title: 'Arabic typography book spreads',
    text: 'A class project: choose an Arabic typeface, build a pattern from it, reflect on a lecture, develop a grid and design culturally respectful spreads.',
    links: [
      { label: 'Final spreads (PDF)', href: 'https://drive.google.com/file/d/1y9ITW9yVaDSIAhgycDhGWC9IP7YJembB/view' },
      { label: 'Project page', href: 'https://shreyadeshp.cargo.site/arabic-typeography' },
    ],
  },
  {
    id: 'book-spread',
    name: "Book Spread Animation",
    heading: "Book Spread Animation",
    home: "This project was made at my CMU summer program, and was made based around one of my favorite quotes.",
    img: 'book',
    alt: "Isometric illustration of stairs and arches in teal and orange with the words It’s a Climb.",
    title: '“It’s a Climb” book spread and Puzzle typeface',
    text: 'Made in a summer program at Carnegie Mellon. I designed Puzzle, a display face inspired by bubble letters and childhood puzzles: sketched in Procreate, vectorized in Illustrator and generated in FontForge. Feedback led me to squarer letters and more open counters so O and D read apart.',
    links: [{ label: 'Project page', href: 'https://shreyadeshp.cargo.site/typeface-exploration' }],
  },
  {
    id: 'spectral',
    name: "Spectral Exploration",
    heading: "Spectral Exploration",
    home: "In this class project, we were tasked to choose a font and design an entire website around it. The website had to match the style and energy of the font, while also educating the user about it.",
    img: 'spectral',
    alt: "A phone showing the Spectral type website: looping lines around the word Spectral.",
    title: 'Spectral exploration',
    text: 'A website built around Spectral, a serif by Production Type. Classmate testing found the scrolling direction confusing and some buttons broken. My takeaway: what feels intuitive to you may not feel intuitive to others.',
    links: [
      { label: 'Final mockup (Figma)', href: 'https://www.figma.com/proto/uXbncIJ5KG6v4HJCs0zQDp/Untitled?node-id=1-3&starting-point-node-id=1%3A3' },
      { label: 'Wireframes (Figma)', href: 'https://www.figma.com/design/uXbncIJ5KG6v4HJCs0zQDp/Untitled?node-id=0-1' },
    ],
  },
];

export const explanatory = {
  id: 'explanatory-ai',
  name: 'Explanatory AI',
  text: 'From August 2025 to March 2026 I interned at Explanatory AI, an agentic artificial intelligence start up company. Some things that I was tasked with include the wireframing, design of the landing page, and prototyping and testing the AI models.',
  img: 'xai',
  alt: 'Explanatory AI landing page: white headline on black, “Transform raw data into actionable insights”.',
};

/** What each picture card says. Keep the line to one short sentence. */
export const cards: Record<string, { title: string; tag: string; line: string }> = {
  trace: { title: 'Trace', tag: 'Mobile app', line: 'Indoor wayfinding with step-free routes.' },
  'national-gallery-of-art': { title: 'National Gallery of Art', tag: 'Internship', line: 'AI training for museum staff.' },
  'point-of-departure': { title: 'Point of Departure', tag: 'Brand + web', line: 'Ride updates for charter passengers.' },
  'weather-gov': { title: 'NOAA Redesign', tag: 'Website', line: 'Clearer paths to weather alerts.' },
  'pre-faint': { title: 'Pre-Faint Interface', tag: 'Team concept', line: 'Warns people before they faint.' },
  'explanatory-ai': { title: 'Explanatory AI', tag: 'Internship', line: 'Landing page design and AI testing.' },
  'arabic-type': { title: 'Arabic Type Spreads', tag: 'Print', line: 'Patterns built from an Arabic typeface.' },
  'book-spread': { title: 'Book Spread Animation', tag: 'Motion', line: 'Made at a Carnegie Mellon summer program.' },
  spectral: { title: 'Spectral Exploration', tag: 'Web + type', line: 'A website built around one typeface.' },
};
