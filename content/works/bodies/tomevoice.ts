import type { Block } from '../_types';

/**
 * TomeVoice's case-study body. D-067.
 *
 * Every figure here is checkable in the repository: the formats and voices
 * against its README, the history against its tags (v0.2.0 on 23 October 2026,
 * v2.11.2 on 2 December — fifty-three releases), the gaps against its own
 * "Not built yet". If the app changes, change this with it.
 *
 * The pictures are the app's README screenshots, three phones to a plate —
 * see `content/works/tomevoice.ts`.
 */
export const tomevoiceBody: Block[] = [
  {
    type: 'prose',
    heading: 'Every book you already own, read aloud',
    body: "Most people's books are not audiobooks. They are an EPUB from a sale, a PDF a professor sent, a scanned chapter, a web novel three thousand chapters long. Text-to-speech has been on every phone for a decade, and almost nothing hands it a book properly.\n\nTomeVoice does. Open a file, press play, and it reads **sentence by sentence, the spoken word lit as it is said**, with the screen off if you like. No account, no cloud and no server of ours in between: the books never leave the phone.",
  },
  {
    type: 'board',
    caption: 'The library, a book, a web novel — and the free catalogues built in.',
    items: [
      {
        src: '/media/works/tomevoice-opens.webp',
        alt: 'The library as cover tiles, a book’s page with its chapters and voice, and a web novel’s page with 3,231 chapters',
        caption: 'Opens what you have',
      },
      {
        src: '/media/works/tomevoice-catalogues.webp',
        alt: 'Standard Ebooks’ newest titles, the Reading shelf, and Pride and Prejudice read aloud',
        caption: 'Gutenberg and Standard Ebooks',
      },
      {
        src: '/media/works/tomevoice-page.webp',
        alt: 'A chapter on the Papyrus page, the characters given their own voices, and a chapter search',
        caption: 'A page made for reading',
      },
    ],
  },
  {
    type: 'prose',
    heading: 'The voice runs on the phone',
    body: "The phone's own voices work out of the box. On top of them sit **about 180 natural voices in 42 languages** — Piper, plus Kokoro and Kitten for fast phones — run on the device through sherpa-onnx, with no internet once a voice is downloaded.\n\nThat is a real cost, and the app says so: a voice is a 25 to 125 MB download and works the processor about three times harder than a built-in one. So nothing downloads without asking, TomeVoice measures how fast *your* phone runs a voice before you commit to it, and one tap removes it again. Dialogue can take a second voice; each character can have their own.",
  },
  {
    type: 'board',
    caption: 'Reading, Now Playing, and the listening sheet. On its side, the book lies open.',
    items: [
      {
        src: '/media/works/tomevoice-voice.webp',
        alt: 'Red Rising read aloud with the word under the voice highlighted, Now Playing, and the speed, sleep timer and voice settings',
        caption: 'The word under the voice',
      },
      {
        src: '/media/works/tomevoice-sideways.webp',
        alt: 'Now Playing in landscape: the cover beside the page, the sentence being read lit',
        caption: 'Landscape',
      },
    ],
  },
  {
    type: 'quote',
    text: 'No account. No cloud. Your books never leave the phone.',
    attribution: 'TomeVoice README',
  },
  {
    type: 'spec',
    rows: [
      {
        key: 'Opens',
        value: [
          'EPUB, PDF, DjVu, MOBI / AZW3',
          'DOCX, ODT, FB2, RTF, HTML, Markdown, TXT',
          'Scans and photos of pages (OCR)',
          'Web articles and web novels',
        ],
      },
      {
        key: 'Voices',
        value: [
          'The phone’s own',
          '~180 natural voices, 42 languages',
          'Dialogue and per-character voices',
          'EPUB 3 recorded narration',
        ],
      },
      {
        key: 'Export',
        value: ['M4B audiobook with chapters', 'MP3, M4A, WAV', 'Notes and journal as Markdown'],
      },
      {
        key: 'Stack',
        value: ['Flutter and Dart', 'Kotlin', 'sherpa-onnx', 'Tesseract OCR'],
      },
      {
        key: 'Shipped',
        value: ['53 releases since 23 Oct 2026', 'GitHub, GPL-3.0', 'Google Play'],
      },
    ],
  },
  {
    type: 'prose',
    heading: 'A PDF is not a book',
    body: "Reading a PDF aloud naively is how a voice ends up saying **\"Page 42\"** in the middle of a sentence. A PDF is a picture of a page with text scattered on it, so TomeVoice reflows it into paragraphs first: running headers, footers and page numbers are left out, a sentence that runs over the page is joined back up, and a page set in two columns is read down the left one, then the right.\n\nA scanned PDF has no text at all. It opens at once as its pages, and to listen, the pages are read on the phone by Tesseract, several at a time, in the languages you choose — Bengali, Hindi and English are one tap away. Photos of a paper book become a book the same way.",
  },
  {
    type: 'slider',
    items: [
      {
        src: '/media/works/tomevoice-yours.webp',
        alt: 'Settings with the colour themes, your own colours picked by hue, and the designer themes',
        caption: 'Themes, and colours of your own',
      },
      {
        src: '/media/works/tomevoice-companion.webp',
        alt: 'The reading journal at chapter 2, the memory graph of a long web novel, and an AI answer about Frankenstein citing chapter 11',
        caption: 'The journal, the memory graph, the chat',
      },
      {
        src: '/media/works/tomevoice-page.webp',
        alt: 'A chapter on the Papyrus page, the characters given their own voices, and a chapter search',
        caption: 'Papyrus, characters, find a chapter',
      },
    ],
  },
  {
    type: 'prose',
    heading: 'A companion, on your own key',
    body: "A reading journal sits beside every book: how it feels, why, what stood out, what happens next — written at the chapter you are on, kept on the phone, exported as Markdown.\n\nThe AI parts are **off unless you bring your own key**. With one, TomeVoice builds a memory of the book — who is who, a graph of some 1,800 people in a long web novel — and you can ask about it and get an answer that says which chapter it looked in. Without one, nothing is sent anywhere.",
  },
  {
    type: 'prose',
    heading: 'What it cost',
    body: "**Old phones.** A natural voice that is instant on a new phone stutters on a slow 32-bit one, so there are two APKs, a speed test before any download, and the phone's own voice as the default that always works.\n\n**Two builds.** The GitHub build keeps every feature and every voice; the Google Play build is a separate one that meets the store's rules. Keeping two builds of one app honest is ongoing work, not a one-off.\n\n**Fifty-three releases in six weeks** is also the cost of listening: most of them answer something a reader reported.",
  },
  {
    type: 'prose',
    heading: 'Where it does not work yet',
    body: "Android only — there is no iPhone version. Bengali has no natural voice yet, so a Bengali book uses the phone's. Per-character voices are English-only and experimental. Comics (CBZ, CBR), old Word **.doc** files, picture-only DjVu files and playing audiobooks you already own are on the list, not in the app.\n\nThat list is in the README too, under *Not built yet*, because a reader should find out what it cannot do before they try.",
  },
];
