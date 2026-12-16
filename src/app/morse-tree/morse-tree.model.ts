// Morse code binary tree structure
// Each node: { letter, dot child, dash child }
// Tree built from standard ITU Morse code

export interface MorseNode {
  letter: string;
  dot: MorseNode | null;
  dash: MorseNode | null;
  id: string;
  depth: number;
  position: number; // index among siblings at this depth
}

// Build the tree from ITU Morse code map
const MORSE_MAP: Record<string, string> = {
  'A': '.-',   'B': '-...', 'C': '-.-.', 'D': '-..',
  'E': '.',    'F': '..-.', 'G': '--.',  'H': '....',
  'I': '..',   'J': '.---', 'K': '-.-',  'L': '.-..',
  'M': '--',   'N': '-.',   'O': '---',  'P': '.--.',
  'Q': '--.-', 'R': '.-.',  'S': '...',  'T': '-',
  'U': '..-',  'V': '...-', 'W': '.--',  'X': '-..-',
  'Y': '-.--', 'Z': '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...',
  '8': '---..', '9': '----.'
};

export function buildMorseTree(): MorseNode {
  const root: MorseNode = { letter: '', dot: null, dash: null, id: 'root', depth: 0, position: 0 };

  for (const [letter, code] of Object.entries(MORSE_MAP)) {
    let node = root;
    for (let i = 0; i < code.length; i++) {
      const symbol = code[i];
      const isLast = i === code.length - 1;
      const pathSoFar = code.slice(0, i + 1);
      if (symbol === '.') {
        if (!node.dot) {
          node.dot = {
            letter: isLast ? letter : '',
            dot: null, dash: null,
            id: pathSoFar,
            depth: i + 1,
            position: 0
          };
        } else if (isLast) {
          node.dot.letter = letter;
        }
        node = node.dot;
      } else {
        if (!node.dash) {
          node.dash = {
            letter: isLast ? letter : '',
            dot: null, dash: null,
            id: pathSoFar,
            depth: i + 1,
            position: 0
          };
        } else if (isLast) {
          node.dash.letter = letter;
        }
        node = node.dash;
      }
    }
  }

  return root;
}

export function lookupMorse(code: string): string {
  for (const [letter, c] of Object.entries(MORSE_MAP)) {
    if (c === code) return letter;
  }
  return '?';
}
