import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { AiService } from '../../../core/services/ai.service';
import { ProfileService } from '../../../core/services/profile.service';
import { Job } from '../../../core/models/job.model';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-job-dialog',
  imports: [MatDialogModule, MatButtonModule, MatChipsModule, MatProgressSpinnerModule, RouterLink],
  templateUrl: './job-dialog.html',
  styleUrl: './job-dialog.scss',
})
export class JobDialog {
  job = inject<Job>(MAT_DIALOG_DATA);
  cv = signal('');
  copied = signal(false);
  private aiService = inject(AiService);
  private profileService = inject(ProfileService);
  isGenerating = this.aiService.isGenerating;
  profileCreated = this.profileService.profileCreated;
  error = this.aiService.error;

  generateCV() {
    this.aiService.generateCV(this.profileService.profile(), this.job).subscribe((text) => {
      this.cv.set(text ?? '');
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
