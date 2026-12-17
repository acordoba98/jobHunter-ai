import { computed, Injectable, signal } from '@angular/core';
import { EMPTY_PROFILE, UserProfile } from '../models/job.model';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private readonly STORAGE_KEY = 'jh-profile';

  private _profile = signal<UserProfile>(this.loadProfile());
  readonly profile = this._profile.asReadonly();

  readonly profileCreated = computed(() => {
    const p = this._profile();
    return !!p.name.trim() && !!p.title.trim() && !!p.baseCV.trim() && !!p.email.trim();
  });

  save(profile: UserProfile): void {
    this._profile.set(profile);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(profile));
  }

  private loadProfile(): UserProfile {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved == null) return { ...EMPTY_PROFILE };
    try {
      return { ...EMPTY_PROFILE, ...JSON.parse(saved) };
    } catch {
      return { ...EMPTY_PROFILE };
    }
  }
}
