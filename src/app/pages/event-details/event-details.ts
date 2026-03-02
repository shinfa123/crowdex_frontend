import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-event-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './event-details.html',
  styleUrl: './event-details.css'
})
export class EventDetails implements OnInit {
  router = inject(Router);
  http = inject(HttpClient);
  cdr = inject(ChangeDetectorRef);
  authService = inject(AuthService);

  event: any;
  annotatedImage: string | null = null;
  isUploading = false;
  uploadError: string | null = null;

  isCalculatingRisk = false;
  showRiskDashboard = false;

  analysisResults: any = null;
  calculatedRiskScore: number | null = null;
  calculatedRiskLevel: 'Green' | 'Yellow' | 'Red' | null = null;
  waffleBlocks: number[] = Array.from({ length: 100 }, (_, i) => i + 1);

  ngOnInit() {
    // Retrieve event details passed from the Dashboard
    this.event = history.state.event;

    // Fallback if accessed directly
    if (!this.event) {
      this.router.navigate(['/home']);
    }
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  triggerFileInput() {
    const fileInput = document.getElementById('cameraVisualsInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  onFileSelected(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.uploadFile(file);
    }
  }

  uploadFile(file: File) {
    this.isUploading = true;
    this.uploadError = null;
    this.annotatedImage = null;
    this.analysisResults = null;
    this.showRiskDashboard = false;

    const formData = new FormData();
    formData.append('file', file);

    const apiUrl = file.type.startsWith('video/')
      ? 'http://localhost:8000/analyze-video'
      : 'http://localhost:8000/analyze';

    this.http.post(apiUrl, formData).subscribe({
      next: (response: any) => {
        this.isUploading = false;
        if (response) {
          this.annotatedImage = response.annotated_image_base64;
          this.analysisResults = {
            peopleCount: response.people_count,
            densityScore: response.density_score,
            movementScore: response.movement_score,
            riskLevel: response.risk_level
          };
        } else {
          this.uploadError = 'Analysis complete, but no results returned.';
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error uploading file for analysis', error);
        this.isUploading = false;
        this.uploadError = 'Failed to analyze the visual. Ensure the analysis API is running.';
        this.cdr.detectChanges();
      }
    });
  }

  calculateRisk() {
    if (!this.event || !this.analysisResults) return;

    this.isCalculatingRisk = true;

    // Update the event's actualCrowd with the analyzed people count
    this.event.actualCrowd = this.analysisResults.peopleCount;

    // Calculate maxCapacity based on venue dimensions (Length * Width * 2)
    if (this.event.venue && this.event.venue.length && this.event.venue.width) {
      const calculatedMaxCapacity = Math.floor(this.event.venue.length * this.event.venue.width * 2);
      this.event.maxCapacity = calculatedMaxCapacity;
    }

    // Calculate the risk score 'R' = Attendance / Max Capacity
    if (this.event.maxCapacity > 0) {
      this.calculatedRiskScore = this.event.actualCrowd / this.event.maxCapacity;

      if (this.calculatedRiskScore <= 0.70) {
        this.calculatedRiskLevel = 'Green';
      } else if (this.calculatedRiskScore > 0.70 && this.calculatedRiskScore <= 1.00) {
        this.calculatedRiskLevel = 'Yellow';
      } else {
        this.calculatedRiskLevel = 'Red';
      }
    }

    this.authService.createEvent(this.event).subscribe({
      next: (updatedEvent) => {
        this.isCalculatingRisk = false;
        this.event = updatedEvent;
        this.showRiskDashboard = true;
        // Optionally show success notification here
        alert('Event risk and capacity updated successfully!');
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error updating event details', error);
        this.isCalculatingRisk = false;
        alert('Failed to update event details.');
        this.cdr.detectChanges();
      }
    });
  }
}
