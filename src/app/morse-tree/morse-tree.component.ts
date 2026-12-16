import {
  Component, OnInit, OnDestroy,
  ChangeDetectionStrategy, ChangeDetectorRef, NgZone, inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { buildMorseTree, lookupMorse, MorseNode } from './morse-tree.model';
import { layoutTree, LayoutNode, nodeSize } from './morse-layout';
import { AchievementsService } from '../achievements/achievements.service';
import { Achievement, CATEGORY_LABELS, AchievementCategory } from '../achievements/achievements.data';
import { PlaybackService, PlaybackEvent } from '../playback/playback.service';

@Component({
  selector: 'app-morse-tree',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './morse-tree.component.html',
  styleUrls: ['./morse-tree.component.css']
})
export class MorseTreeComponent implements OnInit, OnDestroy {

  viewWidth  = 512;
  viewHeight = 530;

  root!: MorseNode;
  layoutNodes: LayoutNode[] = [];

  currentNode!: MorseNode;
  currentCode = '';
  activatedPath = new Set<string>();
  outputText = '';
  isPressed = false;

  // ── Playback ──────────────────────────────────────────────────
  showPlayback = false;
  playbackText = '';
  playbackWpm = 15;

  // ── Achievements ──────────────────────────────────────────────
  showAchievements = false;
  toastMessage: string | null = null;
  practiceTarget: string | null = null;

  get practiceChars(): Array<{ char: string; matched: boolean; current: boolean }> {
    if (!this.practiceTarget) return [];
    const target = this.practiceTarget;
    const typed  = this.outputText;
    return Array.from(target).map((char, i) => ({
      char,
      matched: i < typed.length && typed[i].toUpperCase() === char.toUpperCase(),
      current: i === typed.length,
    }));
  }

  get practiceComplete(): boolean {
    return !!this.practiceTarget &&
      this.outputText.toUpperCase() === this.practiceTarget.toUpperCase();
  }
  readonly categoryLabels = CATEGORY_LABELS;
  readonly categories: AchievementCategory[] = ['digit', 'word', 'long', 'phrase'];
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  private pressStart = 0;
  private resetTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly DASH_THRESHOLD = 250;
  private readonly RESET_DELAY   = 1250;

  private audioCtx: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;

  readonly achievementsService = inject(AchievementsService);
  readonly playbackService     = inject(PlaybackService);

  constructor(private cdr: ChangeDetectorRef, private ngZone: NgZone) {}

  ngOnInit(): void {
    this.root = buildMorseTree();
    this.currentNode = this.root;
    this.activatedPath.add('root');
    this.layoutNodes = layoutTree(this.root, this.viewWidth);

    this.achievementsService.onUnlock = (a: Achievement) => {
      this.ngZone.run(() => {
        this.showToast(`🏆 ${a.label}`);
        this.cdr.markForCheck();
      });
    };

    this.playbackService.onEvent = (e: PlaybackEvent) => {
      this.ngZone.run(() => {
        this.handlePlaybackEvent(e);
        this.cdr.markForCheck();
      });
    };
  }

  ngOnDestroy(): void {
    this.stopTone();
    this.clearResetTimer();
    this.audioCtx?.close();
    this.playbackService.stop();
    this.achievementsService.onUnlock = null;
    this.playbackService.onEvent = null;
  }

  get dotChild(): string {
    return this.currentNode.dot?.letter ?? '';
  }

  get dashChild(): string {
    return this.currentNode.dash?.letter ?? '';
  }

  readonly nodeSize = nodeSize;

  trackById(_: number, n: LayoutNode) { return n.node.id; }
  trackByCategory(_: number, c: string) { return c; }
  trackByAchievement(_: number, a: Achievement) { return a.id; }

  achievementsInCategory(cat: AchievementCategory): Achievement[] {
    return this.achievementsService.achievements.filter(a => a.category === cat);
  }

  // ── Pointer events ────────────────────────────────────────────
  onPointerDown(e: PointerEvent): void {
    if (this.playbackService.isPlaying()) return;
    e.preventDefault();
    (e.target as Element).setPointerCapture(e.pointerId);
    this.pressStart = Date.now();
    this.isPressed = true;
    this.clearResetTimer();
    this.startTone();
    this.cdr.markForCheck();
  }

  onPointerUp(e: PointerEvent): void {
    if (this.playbackService.isPlaying()) return;
    e.preventDefault();
    if (!this.isPressed) return;

    const duration = Date.now() - this.pressStart;
    this.isPressed = false;
    this.stopTone();
    this.advance(duration >= this.DASH_THRESHOLD);
    this.scheduleReset();
    this.cdr.markForCheck();
  }

  advance(isDash: boolean): void {
    const next = isDash ? this.currentNode.dash : this.currentNode.dot;
    if (!next) return;
    this.currentCode += isDash ? '-' : '.';
    this.currentNode = next;
    this.activatedPath.add(next.id);
  }

  scheduleReset(): void {
    this.clearResetTimer();
    this.resetTimer = setTimeout(() => {
      this.ngZone.run(() => {
        this.commitLetter();
        this.cdr.markForCheck();
      });
    }, this.RESET_DELAY);
  }

  commitLetter(): void {
    if (this.currentCode) {
      const letter = lookupMorse(this.currentCode);
      if (letter !== '?') this.outputText += letter;
    }
    this.resetPosition();
    this.achievementsService.checkAndUnlock(this.outputText);
  }

  resetPosition(): void {
    this.currentNode = this.root;
    this.currentCode = '';
    this.activatedPath.clear();
    this.activatedPath.add('root');
  }

  clearOutput(): void {
    this.outputText = '';
    this.clearResetTimer();
    this.stopTone();
    this.isPressed = false;
    this.resetPosition();
    this.cdr.markForCheck();
  }

  addSpace(): void {
    this.commitLetter();
    this.outputText += ' ';
    this.achievementsService.checkAndUnlock(this.outputText);
    this.cdr.markForCheck();
  }

  clearResetTimer(): void {
    if (this.resetTimer !== null) {
      clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
  }

  // ── Audio (manual keying) ─────────────────────────────────────
  private ensureAudio(): void {
    if (!this.audioCtx) {
      this.audioCtx = new AudioContext();
      this.gainNode = this.audioCtx.createGain();
      this.gainNode.gain.value = 0;
      this.gainNode.connect(this.audioCtx.destination);
    }
    if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
  }

  startTone(): void {
    this.ensureAudio();
    if (!this.audioCtx || !this.gainNode) return;
    this.oscillator = this.audioCtx.createOscillator();
    this.oscillator.type = 'sine';
    this.oscillator.frequency.value = 650;
    this.oscillator.connect(this.gainNode);
    this.oscillator.start();
    const now = this.audioCtx.currentTime;
    this.gainNode.gain.cancelScheduledValues(now);
    this.gainNode.gain.setValueAtTime(0, now);
    this.gainNode.gain.linearRampToValueAtTime(0.4, now + 0.01);
  }

  stopTone(): void {
    if (!this.audioCtx || !this.gainNode || !this.oscillator) return;
    const now = this.audioCtx.currentTime;
    this.gainNode.gain.cancelScheduledValues(now);
    this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now);
    this.gainNode.gain.linearRampToValueAtTime(0, now + 0.02);
    const osc = this.oscillator;
    this.oscillator = null;
    setTimeout(() => { try { osc.stop(); } catch { /* already stopped */ } }, 30);
  }

  // ── Playback ──────────────────────────────────────────────────
  get isPlaying(): boolean { return this.playbackService.isPlaying(); }

  startPlayback(): void {
    if (!this.playbackText.trim()) return;
    this.achievementsService.checkAndUnlock(this.playbackText);
    this.playbackService.play(this.playbackText, this.playbackWpm, this.root);
  }

  stopPlayback(): void {
    this.playbackService.stop();
  }

  handlePlaybackEvent(e: PlaybackEvent): void {
    switch (e.kind) {
      case 'letter-advance':
        if (e.nodeId) {
          this.activatedPath.add(e.nodeId);
          const found = this.layoutNodes.find(n => n.node.id === e.nodeId);
          if (found) this.currentNode = found.node;
        }
        this.isPressed = e.isDash === undefined ? false : !e.isDash || e.isDash; // always set pressed
        break;
      case 'tone-on':
        this.isPressed = true;
        break;
      case 'tone-off':
        this.isPressed = false;
        break;
      case 'letter-reset':
      case 'word-gap':
        this.resetPosition();
        this.isPressed = false;
        break;
    }
  }

  loadPracticeTarget(a: Achievement): void {
    this.practiceTarget = a.challenge;
    this.outputText = '';
    this.showAchievements = false;
    this.clearResetTimer();
    this.resetPosition();
    this.cdr.markForCheck();
  }

  dismissPractice(): void {
    this.practiceTarget = null;
    this.cdr.markForCheck();
  }

  // ── Achievements ──────────────────────────────────────────────
  showToast(message: string): void {
    this.toastMessage = message;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.ngZone.run(() => {
        this.toastMessage = null;
        this.cdr.markForCheck();
      });
    }, 2500);
  }

  // ── Template helpers ──────────────────────────────────────────
  isActive(n: LayoutNode): boolean {
    return this.activatedPath.has(n.node.id);
  }

  isCurrent(n: LayoutNode): boolean {
    return n.node === this.currentNode;
  }

  isEdgeActive(n: LayoutNode): boolean {
    if (!n.parentId) return false;
    return this.activatedPath.has(n.parentId) && this.activatedPath.has(n.node.id);
  }

  get currentSymbol(): string {
    return this.currentCode
      .replace(/\./g, '·')
      .replace(/-/g, '—');
  }

  onPlaybackInput(value: string): void {
    this.playbackText = value.toUpperCase();
  }
}
