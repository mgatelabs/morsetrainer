export type AchievementCategory = 'digit' | 'word' | 'long' | 'phrase';

export interface Achievement {
  id: string;
  label: string;
  challenge: string; // uppercase, what must appear in output
  category: AchievementCategory;
  hint?: string;
}

export const ACHIEVEMENT_LIST: Achievement[] = [
  // ── Digits ─────────────────────────────────────────────────────
  { id: 'digit-0', label: 'Zero',  challenge: '0', category: 'digit' },
  { id: 'digit-1', label: 'One',   challenge: '1', category: 'digit' },
  { id: 'digit-2', label: 'Two',   challenge: '2', category: 'digit' },
  { id: 'digit-3', label: 'Three', challenge: '3', category: 'digit' },
  { id: 'digit-4', label: 'Four',  challenge: '4', category: 'digit' },
  { id: 'digit-5', label: 'Five',  challenge: '5', category: 'digit' },
  { id: 'digit-6', label: 'Six',   challenge: '6', category: 'digit' },
  { id: 'digit-7', label: 'Seven', challenge: '7', category: 'digit' },
  { id: 'digit-8', label: 'Eight', challenge: '8', category: 'digit' },
  { id: 'digit-9', label: 'Nine',  challenge: '9', category: 'digit' },

  // ── Common words ───────────────────────────────────────────────
  { id: 'word-sos',   label: 'SOS',   challenge: 'SOS',   category: 'word', hint: 'The universal distress call' },
  { id: 'word-v',     label: 'V',     challenge: 'V',     category: 'word', hint: '···— BBC broadcast into occupied Europe, WWII — Beethoven\'s 5th opener' },
  { id: 'word-cq',    label: 'CQ',    challenge: 'CQ',    category: 'word', hint: 'Ham radio general call' },
  { id: 'word-hi',    label: 'HI',    challenge: 'HI',    category: 'word', hint: 'The Morse laugh' },
  { id: 'word-ok',    label: 'OK',    challenge: 'OK',    category: 'word' },
  { id: 'word-hello', label: 'Hello', challenge: 'HELLO', category: 'word' },
  { id: 'word-morse', label: 'Morse', challenge: 'MORSE', category: 'word', hint: 'The man himself' },
  { id: 'word-help',  label: 'Help',  challenge: 'HELP',  category: 'word' },
  { id: 'word-love',  label: 'Love',  challenge: 'LOVE',  category: 'word' },
  { id: 'word-radio', label: 'Radio', challenge: 'RADIO', category: 'word' },
  { id: 'word-code',  label: 'Code',  challenge: 'CODE',  category: 'word' },
  { id: 'word-73',    label: '73',    challenge: '73',    category: 'word', hint: 'Best regards — classic ham radio sign-off' },
  { id: 'word-69',    label: '69',    challenge: '69',    category: 'word', hint: 'Nice' },
  { id: 'word-67',    label: '67',    challenge: '67',    category: 'word', hint: 'Two short of nice' },
  { id: 'word-pi',    label: 'Pi',    challenge: '31415926',  category: 'word', hint: '3.14159265 — first 8 digits of π' },
  { id: 'word-iloveyou', label: 'I Love You', challenge: 'I LOVE YOU', category: 'word', hint: 'Popular novelty keepsake phrase in Morse' },
  { id: 'word-torture',  label: 'Torture',   challenge: 'TORTURE',   category: 'word', hint: 'Cmdr. Jeremiah Denton blinked this in Morse on live TV, 1966' },

  // ── Long/hard words ────────────────────────────────────────────
  {
    id: 'long-supercali',
    label: 'Supercalifragilistic',
    challenge: 'SUPERCALIFRAGILISTICEXPIALIDOCIOUS',
    category: 'long',
    hint: 'Mary Poppins — the whole thing'
  },
  {
    id: 'long-pneumono',
    label: 'Pneumono...',
    challenge: 'PNEUMONOULTRAMICROSCOPICSILICOVOLCANOCONIOSIS',
    category: 'long',
    hint: 'Longest word in a major English dictionary'
  },
  {
    id: 'long-antidis',
    label: 'Antidisestablishmentarianism',
    challenge: 'ANTIDISESTABLISHMENTARIANISM',
    category: 'long',
    hint: 'Opposition to the disestablishment of a state church'
  },
  {
    id: 'long-floccinauci',
    label: 'Floccinaucinihilipilification',
    challenge: 'FLOCCINAUCINIHILIPILIFICATION',
    category: 'long',
    hint: 'The act of estimating something as worthless'
  },
  {
    id: 'long-honorific',
    label: 'Honorificabilitudinitatibus',
    challenge: 'HONORIFICABILITUDINITATIBUS',
    category: 'long',
    hint: 'From Shakespeare\'s Love\'s Labour\'s Lost'
  },

  // ── Famous phrases ─────────────────────────────────────────────
  {
    id: 'phrase-first',
    label: 'What Hath God Wrought',
    challenge: 'WHAT HATH GOD WROUGHT',
    category: 'phrase',
    hint: 'First official telegraph message, 1844'
  },
  {
    id: 'phrase-hello-world',
    label: 'Hello World',
    challenge: 'HELLO WORLD',
    category: 'phrase',
    hint: 'Every programmer\'s first program'
  },
  {
    id: 'phrase-fox',
    label: 'The Quick Brown Fox',
    challenge: 'THE QUICK BROWN FOX',
    category: 'phrase',
    hint: 'Contains every letter of the alphabet'
  },
  {
    id: 'phrase-hamlet',
    label: 'To Be Or Not To Be',
    challenge: 'TO BE OR NOT TO BE',
    category: 'phrase',
    hint: 'Shakespeare\'s Hamlet'
  },
  {
    id: 'phrase-not-drill',
    label: 'This Is Not A Drill',
    challenge: 'THIS IS NOT A DRILL',
    category: 'phrase',
    hint: 'Classic emergency declaration'
  },
  {
    id: 'phrase-halcyon',
    label: 'Halcyon',
    challenge: 'HALCYON',
    category: 'phrase',
    hint: 'Idyllically happy and peaceful'
  },
  {
    id: 'phrase-plus-5',
    label: 'Plus 5',
    challenge: 'PLUS 5',
    category: 'phrase',
    hint: 'Signal report — loud and clear'
  },
  {
    id: 'phrase-finally-confirmed',
    label: 'Finally And Definitely Confirmed',
    challenge: 'FINALLY AND DEFINITELY CONFIRMED',
    category: 'phrase',
    hint: 'No more doubt about it'
  },
];

export const CATEGORY_LABELS: Record<AchievementCategory, string> = {
  digit:  'Digits',
  word:   'Words',
  long:   'Long Words',
  phrase: 'Phrases',
};
