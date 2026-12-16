import { Injectable, signal, computed } from '@angular/core';
import { ACHIEVEMENT_LIST, Achievement } from './achievements.data';

const STORAGE_KEY = 'morse_achievements';

@Injectable({ providedIn: 'root' })
export class AchievementsService {

  private _unlocked = signal<Set<string>>(this.loadFromStorage());

  readonly unlockedIds = computed(() => this._unlocked());
  readonly unlockedCount = computed(() => this._unlocked().size);
  readonly total = ACHIEVEMENT_LIST.length;
  readonly achievements = ACHIEVEMENT_LIST;

  // Callback the component sets to receive toast notifications
  onUnlock: ((achievement: Achievement) => void) | null = null;

  checkAndUnlock(text: string): void {
    const upper = text.toUpperCase();
    const current = this._unlocked();
    let changed = false;

    for (const a of ACHIEVEMENT_LIST) {
      if (!current.has(a.id) && upper.includes(a.challenge)) {
        current.add(a.id);
        changed = true;
        this.onUnlock?.(a);
      }
    }

    if (changed) {
      this._unlocked.set(new Set(current));
      this.saveToStorage(current);
    }
  }

  isUnlocked(id: string): boolean {
    return this._unlocked().has(id);
  }

  private loadFromStorage(): Set<string> {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return new Set();
      return new Set(JSON.parse(raw) as string[]);
    } catch {
      return new Set();
    }
  }

  private saveToStorage(ids: Set<string>): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
    } catch { /* storage unavailable */ }
  }
}
