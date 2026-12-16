import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { AiService } from '../../../core/services/ai.service';
import { ProfileService } from '../../../core/services/profile.service';
import { Job } from '../../../core/models/job.model';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-job-dialog',
  imports: [MatDialogModule, MatButtonModule, MatChipsModule, MatProgressSpinnerModule, RouterLink],
  templateUrl: './job-dialog.html',
  styleUrl: './job-dialog.scss',
})
export class JobDialog {
  job = inject<Job>(MAT_DIALOG_DATA);
  cv = signal('');
  coverLetter = signal('');
  copied = signal(false);
  private aiService = inject(AiService);
  private profileService = inject(ProfileService);
  generating = signal<'cv' | 'letter' | null>(null);
  error = signal<string | null>(null);
  profileCreated = this.profileService.profileCreated;

  generateCV() {
    this.generating.set('cv');
    this.error.set(null);
    this.aiService
      .generateCV(this.profileService.profile(), this.job)
      .pipe(finalize(() => this.generating.set(null)))
      .subscribe({
        next: (text) => this.cv.set(text),
        error: () => this.error.set('No se pudo generar el documento. Inténtalo de nuevo.'),
      });
  }

  generateCoverLetter() {
    this.aiService
      .generateCoverLetter(this.profileService.profile(), this.job)
      .subscribe((text) => {
        this.coverLetter.set(text ?? '');
      });
  }

  copyCV() {
    navigator.clipboard.writeText(this.cv());
    this.copied.set(true);
    setTimeout(() => {
      this.copied.set(false);
    }, 2000);
  }
}
