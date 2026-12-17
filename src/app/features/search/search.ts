import { Component, inject, OnInit, signal } from '@angular/core';
import { JobsService } from '../../core/services/jobs.service';
import { Job, Platform } from '../../core/models/job.model';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { JobCard } from './job-card/job-card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { JobDialog } from './job-dialog/job-dialog';

@Component({
  selector: 'app-search',
  imports: [
    MatInputModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatButtonModule,
    MatDialogModule,
    FormsModule,
    JobCard,
  ],
  templateUrl: './search.html',
  styleUrl: './search.scss',
})
export class Search implements OnInit {
  readonly dialog = inject(MatDialog);
  protected jobsService = inject(JobsService);
  loading = this.jobsService.loading;
  filteredJobs = this.jobsService.filteredJobs;
  hasResults = this.jobsService.hasResults;
  selectedPlatforms = this.jobsService.selectedPlatforms;
  searchQuery = '';
  platforms: { id: Platform; name: string }[] = [
    { id: 'linkedin', name: 'LinkedIn' },
    { id: 'infojobs', name: 'InfoJobs' },
    { id: 'indeed', name: 'Indeed' },
    { id: 'tecnoempleo', name: 'Tecnoempleo' },
    { id: 'glassdoor', name: 'Glassdoor' },
  ];

  ngOnInit(): void {
    this.jobsService.search();
  }

  onSearch() {
    this.jobsService.setQuery(this.searchQuery);
    this.jobsService.search();
  }

  onJobSelected(job: Job) {
    this.openDialog(job);
  }

  openDialog(job: Job) {
    this.dialog.open(JobDialog, {
      data: job,
      width: '700px',
    });
  }
}
