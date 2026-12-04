import { computed, Injectable, signal } from '@angular/core';
import { EMPTY_PROFILE, UserProfile } from '../models/job.model';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  profile = signal<UserProfile>(this.loadProfile());
  profileCreated = computed(() => {
    const p = this.profile();
    return !!p.name.trim() && !!p.title.trim() && !!p.experience.trim() && !!p.email.trim();
  });
  private loadProfile(): UserProfile {
    const saved = localStorage.getItem('jh-profile');
    if (saved == null) return EMPTY_PROFILE;
    try {
      return { ...EMPTY_PROFILE, ...JSON.parse(saved) };
    } catch {
      return EMPTY_PROFILE;
    }
  }
}
