export type Tone = 'night' | 'dusk' | 'desert' | 'snow' | 'sea' | 'people' | 'red' | 'city'
export interface PhSpec { tone: Tone; label: string; src?: string }
export type StatementToken = string | { img: PhSpec } | { script: string } | { count: number; unit: string }
export interface Sky {
  id: string; name: string; country: string; coords: string
  bortle: number; sqm: number; alt: number; nights: number
  season: string; text: string; ph: PhSpec; seed: number
}
export interface Step { n: string; title: string; ph: PhSpec; text: string }
export interface Note { q: string; who: string; from: string; site: string; month: string; year: string }
export interface CallUseCase { title: string; detail: string; feature: string; site: string }

export const brand = { name: 'MyTime', mark: '◐', issues: 'https://github.com/SQUADRON-LEADER/MYTIME/issues', cta: 'Start a call' }
export const nav = [
  { label: 'Features', href: '#why' }, { label: 'Call quality', href: '#skies' },
  { label: 'How it works', href: '#week' }, { label: 'Live sessions', href: '#departures' },
]
export const loader = { from: 9, to: 1, caption: 'Call quality', line: 'Connecting your people' }
export const hero = {
  titleTop: 'Make time', titleBottom: 'face to face',
  body: 'A free video call for work, family and friends, right in your browser. Start a room in seconds, bring everyone in with one link, and make distance feel smaller.',
  scrollHint: 'Scroll to explore MyTime',
}

export const why: { statement: StatementToken[]; scatterIntro: string; scatterBody: string; photos: PhSpec[] } = {
  statement: [
    'One link brings your people together, wherever they are.',
    { img: { tone: 'city', label: 'City glow', src: 'img/city-glow.webp' } },
    'Start a clear video call with up to',
    { count: 12, unit: 'people in the room.' },
    'No downloads. No ',
    { script: 'missed moments.' },
  ],
  scatterIntro: 'From quick check-ins to the conversations that matter, ',
  scatterBody: 'MyTime gives everyone a clear view, an easy way to share, and a chance to stay part of the moment. Open a video call and bring the whole team together.',
  photos: [
    { tone: 'red', label: 'Red torch, tent', src: 'img/frame-red-torch.webp' },
    { tone: 'dusk', label: 'Last light, ridge', src: 'img/frame-ridge.webp' },
    { tone: 'people', label: 'Tea at 03:00', src: 'img/frame-tea.webp' },
    { tone: 'night', label: 'Tripods', src: 'img/frame-tripods.webp' },
    { tone: 'desert', label: 'Salt flat', src: 'img/frame-salt-flat.webp' },
    { tone: 'people', label: 'Blankets', src: 'img/frame-blankets.webp' },
    { tone: 'dusk', label: 'Van, blue hour', src: 'img/frame-van.webp' },
    { tone: 'red', label: 'Logbook', src: 'img/frame-logbook.webp' },
    { tone: 'night', label: 'Dome open', src: 'img/frame-dome.webp' },
    { tone: 'snow', label: 'Frost on lens', src: 'img/frame-frost.webp' },
  ],
}

export const skies: { title: [string, string]; list: Sky[] } = {
  title: ['Everything you need', 'to feel together'],
  list: [
    { id: 'video', name: 'HD video', country: '', coords: '', bortle: 720, sqm: 48.0, alt: 12, nights: 1, season: '', text: 'Video up to 720p, depending on your camera and connection. Smooth video keeps the conversation natural, whether it is a quick hello or an all-hands call.', ph: { tone: 'desert', label: 'Atacama plateau at night', src: 'img/sky-atacama.webp' }, seed: 11 },
    { id: 'audio', name: 'Clear audio', country: '', coords: '', bortle: 720, sqm: 48.0, alt: 12, nights: 1, season: '', text: 'Hear every voice without the background getting in the way. Thoughtful noise reduction keeps the focus on the people in the room.', ph: { tone: 'dusk', label: 'Dunes under star trails', src: 'img/sky-namibrand.webp' }, seed: 23 },
    { id: 'share', name: 'Screen share', country: '', coords: '', bortle: 720, sqm: 48.0, alt: 12, nights: 1, season: '', text: 'Walk through a deck, document or design together. Share your screen and keep the discussion moving without switching tools.', ph: { tone: 'snow', label: 'Lake and peaks at night', src: 'img/sky-aoraki.webp' }, seed: 37 },
    { id: 'rooms', name: 'Call rooms', country: '', coords: '', bortle: 720, sqm: 48.0, alt: 12, nights: 1, season: '', text: 'Create a room, send one link, and bring up to twelve people together. No complicated setup before the conversation can begin.', ph: { tone: 'sea', label: 'Domes above the cloud sea', src: 'img/sky-lapalma.webp' }, seed: 41 },
    { id: 'privacy', name: 'Room tools', country: '', coords: '', bortle: 720, sqm: 48.0, alt: 12, nights: 1, season: '', text: 'Run a poll, sketch on a shared whiteboard, raise a hand or start a countdown. Anyone with the link can join, so share it only with people you want there.', ph: { tone: 'night', label: 'Frozen lake, aurora', src: 'img/sky-jasper.webp' }, seed: 53 },
  ],
}

export const week: { title: string; titleEm: string; steps: Step[] } = {
  title: 'From hello to', titleEm: 'see you soon',
  steps: [
    { n: '01', title: 'Start a room', ph: { tone: 'dusk', label: 'Van on a dirt road at dusk', src: 'img/week-01.webp' }, text: 'Open MyTime and create a call. Your room is ready in seconds, with a single link to share.' },
    { n: '02', title: 'Invite everyone in', ph: { tone: 'red', label: 'An eye adjusting to the dark', src: 'img/week-02.webp' }, text: 'Send the link to your team, friends or family. They can join without a complicated setup or a long list of steps.' },
    { n: '03', title: 'See every face', ph: { tone: 'night', label: 'Dome open, telescope', src: 'img/week-03.webp' }, text: 'Clear video and audio make it easier to follow the conversation and feel present with the whole room.' },
    { n: '04', title: 'Share the moment', ph: { tone: 'people', label: 'Camera on a star tracker', src: 'img/week-04.webp' }, text: 'Show a presentation, walk through a document or share what you are working on without leaving the call.' },
    { n: '05', title: 'Make time again', ph: { tone: 'desert', label: 'Star trails over the ridge at dawn', src: 'img/week-05.webp' }, text: 'Wrap up when you are ready. Your room is easy to find again whenever it is time to catch up.' },
  ],
}

export const notes: { title: string; hint: string; caption: string; list: Note[] } = {
  title: 'Good calls, real words', hint: 'Scroll, drag or use the arrow keys',
  caption: 'A few words from people about the video calls that brought them together.',
  list: [
    { q: 'One link, and the whole team was in the room.', who: 'Inês', from: 'Lisbon', site: 'Team call', month: 'Mar', year: '2026' },
    { q: 'The audio stayed clear even with everyone joining from somewhere different.', who: 'Tom', from: 'Leeds', site: 'Project review', month: 'Aug', year: '2025' },
    { q: 'We shared the screen and got through the whole walkthrough in one call.', who: 'Aiko', from: 'Osaka', site: 'Workshop', month: 'May', year: '2026' },
    { q: 'My kids finally got to meet their grandparents face to face.', who: 'Marcus', from: 'Chicago', site: 'Family room', month: 'Jan', year: '2026' },
    { q: 'It felt less like another meeting and more like being together.', who: 'Lena', from: 'Berlin', site: 'Catch-up', month: 'Jun', year: '2025' },
    { q: 'We were sharing ideas before anyone had to ask how to join.', who: 'Kofi', from: 'Accra', site: 'Team call', month: 'Sep', year: '2025' },
    { q: 'The call was simple to start, and the conversation did the rest.', who: 'Sara', from: 'Madrid', site: 'Weekly sync', month: 'Jul', year: '2024' },
    { q: 'Screen sharing made the tricky part easy to explain.', who: 'Dev', from: 'Pune', site: 'Working session', month: 'Jul', year: '2025' },
    { q: 'Twelve people, one room, and everyone got heard.', who: 'Noor', from: 'Amman', site: 'All hands', month: 'Apr', year: '2026' },
    { q: 'We finished the call feeling more connected than when we started.', who: 'Elliot', from: 'London', site: 'Catch-up', month: 'Feb', year: '2025' },
    { q: 'It was the easiest way for our whole group to get together.', who: 'Yara', from: 'São Paulo', site: 'Group call', month: 'Jun', year: '2026' },
    { q: 'Booked the next team check-in before we signed off.', who: 'Jonas', from: 'Oslo', site: 'Team call', month: 'Aug', year: '2024' },
  ],
}

export const callUseCases: { title: string; titleEm: string; rows: CallUseCase[] } = {
  title: 'Made for every', titleEm: 'kind of call',
  rows: [
    { title: 'Team sync', detail: 'Daily stand-ups and project check-ins', feature: 'HD video · Clear audio', site: 'video' },
    { title: 'Screen walkthrough', detail: 'Present a deck or work through a document', feature: 'Screen sharing', site: 'share' },
    { title: 'Family catch-up', detail: 'Make time for the people you miss', feature: 'HD video · Clear audio', site: 'audio' },
    { title: 'Group brainstorm', detail: 'Keep everyone in the conversation', feature: 'Up to 12 people', site: 'rooms' },
    { title: 'One-to-one', detail: 'A simple link for a focused conversation', feature: 'Quick room setup', site: 'privacy' },
    { title: 'Working session', detail: 'Talk through the details as you go', feature: 'Screen share · Chat', site: 'share' },
    { title: 'Friends catch-up', detail: 'Bring your people together from anywhere', feature: 'HD video · Chat', site: 'video' },
    { title: 'Team wrap-up', detail: 'Leave with the next steps agreed', feature: 'Up to 12 people', site: 'rooms' },
  ],
}

export const closing: {
  word: string; category: string; definition: string
  title: string[]; clocks: { name: string; tz: string }[]; links: { label: string; href: string }[]
} = {
  word: 'MyTime', category: 'VIDEO CALLING',
  definition: 'Bring your team, family and friends together face to face, from wherever they are.',
  title: ['See you face', 'to face'],
  clocks: [
    { name: 'New York', tz: 'America/New_York' }, { name: 'London', tz: 'Europe/London' },
    { name: 'Singapore', tz: 'Asia/Singapore' }, { name: 'Sydney', tz: 'Australia/Sydney' },
  ],
  links: [
    { label: 'Features', href: '#why' },
    { label: 'Help', href: 'https://github.com/SQUADRON-LEADER/MYTIME/blob/main/docs/TROUBLESHOOTING.md' },
    { label: 'About', href: 'https://github.com/SQUADRON-LEADER/MYTIME#readme' },
    { label: 'Privacy', href: 'https://github.com/SQUADRON-LEADER/MYTIME/blob/main/docs/PRIVACY.md' },
  ],
}