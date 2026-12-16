import { Injectable, signal } from '@angular/core';
import { MorseNode } from '../morse-tree/morse-tree.model';

// Letters A-Z and digits 0-9
const MORSE_TABLE: Record<string, string> = {
  A:'.-',   B:'-...', C:'-.-.', D:'-..', E:'.',   F:'..-.',
  G:'--.',  H:'....', I:'..',   J:'.---',K:'-.-',  L:'.-..',
  M:'--',   N:'-.',   O:'---',  P:'.--.',Q:'--.-', R:'.-.',
  S:'...',  T:'-',    U:'..-',  V:'...-',W:'.--',  X:'-..-',
  Y:'-.--', Z:'--..',
  '0':'-----','1':'.----','2':'..---','3':'...--','4':'....-',
  '5':'.....','6':'-....','7':'--...','8':'---..','9':'----.'
};

export interface PlaybackEvent {
  kind: 'tone-on' | 'tone-off' | 'letter-advance' | 'letter-reset' | 'word-gap';
  isDash?: boolean;
  nodeId?: string;
}

@Injectable({ providedIn: 'root' })
export class PlaybackService {

  readonly isPlaying = signal(false);

  private audioCtx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private oscillator: OscillatorNode | null = null;
  private stopRequested = false;
  private activePromise: Promise<void> | null = null;

  // Component wires this up to update the tree visual
  onEvent: ((e: PlaybackEvent) => void) | null = null;

  async play(text: string, wpm: number, root: MorseNode): Promise<void> {
    this.stop();
    this.stopRequested = false;
    this.isPlaying.set(true);
    this.ensureAudio();

    const dot  = Math.round(1200 / wpm);
    const dash = dot * 3;
    const sym  = dot;      // inter-symbol gap
    const ltr  = dot * 3;  // inter-letter gap
    const wrd  = dot * 7;  // inter-word gap

    this.activePromise = (async () => {
      const words = text.toUpperCase().split(/\s+/).filter(Boolean);

      for (let wi = 0; wi < words.length; wi++) {
        if (this.stopRequested) break;
        if (wi > 0) {
          this.emit({ kind: 'word-gap' });
          await this.sleep(wrd);
        }

        const word = words[wi];
        for (let li = 0; li < word.length; li++) {
          if (this.stopRequested) break;
          if (li > 0) await this.sleep(ltr);

          const ch = word[li];
          const code = MORSE_TABLE[ch];
          if (!code) continue;

          // Walk the tree for this letter
          let node: MorseNode | null = root;
          this.emit({ kind: 'letter-reset' });

          for (let si = 0; si < code.length; si++) {
            if (this.stopRequested) break;
            if (si > 0) await this.sleep(sym);

            const isDash = code[si] === '-';
            node = isDash ? node!.dash : node!.dot;
            if (!node) break;

            this.emit({ kind: 'letter-advance', isDash, nodeId: node.id });
            this.emit({ kind: 'tone-on' });
            this.startTone();
            await this.sleep(isDash ? dash : dot);
            this.stopTone();
            this.emit({ kind: 'tone-off' });
          }
        }
      }

      this.emit({ kind: 'letter-reset' });
      this.isPlaying.set(false);
    })();

    await this.activePromise;
  }

  stop(): void {
    this.stopRequested = true;
    this.stopTone();
    this.isPlaying.set(false);
    this.emit({ kind: 'letter-reset' });
  }

  private emit(e: PlaybackEvent): void {
    this.onEvent?.(e);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => {
      const start = Date.now();
      const check = () => {
        if (this.stopRequested) { resolve(); return; }
        if (Date.now() - start >= ms) { resolve(); return; }
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    });
  }

  private ensureAudio(): void {
    if (!this.audioCtx) {
      this.audioCtx = new AudioContext();
      this.gainNode = this.audioCtx.createGain();
      this.gainNode.gain.value = 0;
      this.gainNode.connect(this.audioCtx.destination);
    }
    if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
  }

  private startTone(): void {
    if (!this.audioCtx || !this.gainNode) return;
    this.oscillator?.stop();
    this.oscillator = this.audioCtx.createOscillator();
    this.oscillator.type = 'sine';
    this.oscillator.frequency.value = 650;
    this.oscillator.connect(this.gainNode);
    this.oscillator.start();
    const now = this.audioCtx.currentTime;
    this.gainNode.gain.cancelScheduledValues(now);
    this.gainNode.gain.setValueAtTime(0, now);
    this.gainNode.gain.linearRampToValueAtTime(0.4, now + 0.008);
  }

  private stopTone(): void {
    if (!this.audioCtx || !this.gainNode) return;
    const now = this.audioCtx.currentTime;
    this.gainNode.gain.cancelScheduledValues(now);
    this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now);
    this.gainNode.gain.linearRampToValueAtTime(0, now + 0.015);
    const osc = this.oscillator;
    this.oscillator = null;
    if (osc) setTimeout(() => { try { osc.stop(); } catch { /* already stopped */ } }, 25);
  }
}
