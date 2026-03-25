import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { AlertService } from '../../services/alert.service';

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
  alertService = inject(AlertService);

  event: any;
  annotatedImage: string | null = null;
  isUploading = false;
  uploadError: string | null = null;

  isCalculatingRisk = false;
  showRiskDashboard = false;

  analysisMode: 'density' | 'panic' = 'density';
  analysisResults: any = null;

  switchMode(mode: 'density' | 'panic') {
    this.analysisMode = mode;
    this.annotatedImage = null;
    this.analysisResults = null;
    this.uploadError = null;
    this.showRiskDashboard = false;
  }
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

    console.log(`Sending POST request to ${apiUrl}...`);

    this.http.post(apiUrl, formData).subscribe({
      next: (response: any) => {
        console.log('✅ API Response received in Next block:', response);
        this.isUploading = false;
        if (response) {
          this.annotatedImage = response.annotated_image_base64;
          this.analysisResults = {
            peopleCount: response.people_count ?? response.average_people_count ?? 0,
            densityScore: response.density_score ?? response.average_density_score ?? 0,
            movementScore: response.movement_score ?? 0,
            riskLevel: response.risk_level ?? 'Green'
          };
        } else {
          this.uploadError = 'Analysis complete, but no results returned.';
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('❌ API Error in Error block:', error);
        this.isUploading = false;
        this.uploadError = error.message || 'Failed to analyze the visual. Ensure the analysis API is running.';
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

    if (this.event.maxCapacity > 0) {
      if (this.analysisMode === 'density') {
        // Calculate the risk score 'R' = Attendance / Max Capacity
        this.calculatedRiskScore = this.event.actualCrowd / this.event.maxCapacity;

        if (this.calculatedRiskScore <= 0.70) {
          this.calculatedRiskLevel = 'Green'; // Safe
        } else if (this.calculatedRiskScore > 0.70 && this.calculatedRiskScore <= 1.00) {
          this.calculatedRiskLevel = 'Yellow'; // Warning
        } else {
          this.calculatedRiskLevel = 'Red'; // Danger
        }
      } else if (this.analysisMode === 'panic') {
        // Panic Equation: Weighted combination of Density (40%) and Movement (60%)
        const densityFactor = Math.min(this.event.actualCrowd / this.event.maxCapacity, 1.0);
        const movementFactor = this.analysisResults.movementScore || 0;

        this.calculatedRiskScore = (densityFactor * 0.4) + (movementFactor * 0.6);

        if (this.calculatedRiskScore < 0.40) {
          this.calculatedRiskLevel = 'Green'; // Low Panic
        } else if (this.calculatedRiskScore >= 0.40 && this.calculatedRiskScore < 0.70) {
          this.calculatedRiskLevel = 'Yellow'; // Medium Panic
        } else {
          this.calculatedRiskLevel = 'Red'; // High Panic
        }
      }
    }

    this.authService.createEvent(this.event).subscribe({
      next: (updatedEvent) => {
        this.isCalculatingRisk = false;
        this.event = updatedEvent;
        this.showRiskDashboard = true;

        if (this.calculatedRiskLevel === 'Yellow' || this.calculatedRiskLevel === 'Red') {
            const riskStatusMap: { [key: string]: string } = {
               'Yellow': 'MEDIUM',
               'Red': 'HIGH'
            };
            const riskStatus = riskStatusMap[this.calculatedRiskLevel];
            const alertPayload = {
               event: { id: this.event.id },
               user: { id: this.authService.getUserId() },
               riskStatus: riskStatus,
               message: `Automatically detected ${riskStatus} risk level due to ${this.analysisMode} analysis of ${this.event.eventName}. Risk Score: ${(this.calculatedRiskScore! * 100).toFixed(1)}%`,
               isOpen: false,
               isActive: true
            };
            this.alertService.saveAlert(alertPayload).subscribe({
                next: () => console.log('Risk alert successfully saved to backend'),
                error: (err) => console.error('Failed to save risk alert', err)
            });
        }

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
