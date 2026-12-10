import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ProfileService } from '../../core/services/profile.service';
import { UserProfile } from '../../core/models/job.model';
import { TextFieldModule } from '@angular/cdk/text-field';

@Component({
  selector: 'app-profile',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    TextFieldModule,
  ],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile {
  private fb = inject(FormBuilder);
  private profileService = inject(ProfileService);
  form = this.fb.group({
    name: ['', Validators.required],
    title: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    location: [''],
    baseCV: ['', Validators.required],
  });
  saved = signal(false);

  constructor() {
    const profile = this.profileService.profile();
    this.form.patchValue(profile);
  }

  save() {
    if (this.form.valid) {
      this.profileService.profile.set(this.form.value as UserProfile);
      localStorage.setItem('jh-profile', JSON.stringify(this.form.value));
      this.saved.set(true);
      setTimeout(() => {
        this.saved.set(false);
      }, 2500);
    }
  }
}
