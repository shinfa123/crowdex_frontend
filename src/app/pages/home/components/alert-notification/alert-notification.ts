import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertService } from '../../../../services/alert.service';
import { AuthService } from '../../../../services/auth.service';
import { Alert } from '../../../../models/alert';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-alert-notification',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './alert-notification.html',
  styleUrl: './alert-notification.css'
})
export class AlertNotification implements OnInit {
  alertService = inject(AlertService);
  authService = inject(AuthService);
  cdr = inject(ChangeDetectorRef);
  sanitizer = inject(DomSanitizer);

  alerts: Alert[] = [];
  isLoading = true;
  
  selectedAlert: Alert | null = null;
  showPopup = false;

  ngOnInit() {
    this.loadAlerts();
  }

  loadAlerts() {
    this.isLoading = true;
    const userId = this.authService.getUserId();
    this.alertService.getAllAlerts(userId).subscribe({
      next: (res) => {
        // filter out deleted logically
        this.alerts = (res || []).filter(a => a.isActive !== false);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load alerts', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getRiskColor(risk: string | undefined): string {
    if (!risk) return 'bg-gray-500/20 text-gray-300';
    switch (risk.toUpperCase()) {
      case 'HIGH': return 'bg-red-500/20 text-red-500 border border-red-500/30';
      case 'MEDIUM': return 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30';
      case 'LOW': return 'bg-green-500/20 text-green-500 border border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  }

  openAlertPopup(alertItem: Alert) {
    this.selectedAlert = alertItem;
    this.showPopup = true;

    if (!alertItem.isOpen) {
      alertItem.isOpen = true;
      this.alertService.saveAlert(alertItem).subscribe({
        next: () => {
           // updated successfully
           this.cdr.detectChanges();
           this.alertService.notifyAlertUpdated(); // Sync left menu badge
        },
        error: (err) => {
          console.error('Failed to update alert status', err);
          alertItem.isOpen = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  closePopup() {
    this.showPopup = false;
    this.selectedAlert = null;
  }

  getVenueMapUrl(alert: Alert): SafeResourceUrl | null {
    const lat = alert.event?.venue?.latitude;
    const lon = alert.event?.venue?.longitude;
    if (lat == null || lon == null) return null;
    const url = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.01},${lat - 0.01},${lon + 0.01},${lat + 0.01}&layer=mapnik&marker=${lat},${lon}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  getGoogleMapsUrl(alert: Alert): string | null {
    const lat = alert.event?.venue?.latitude;
    const lon = alert.event?.venue?.longitude;
    if (lat == null || lon == null) return null;
    return `https://www.google.com/maps?q=${lat},${lon}`;
  }

  shareLocation(alertData: Alert) {
    const lat = alertData.event?.venue?.latitude;
    const lon = alertData.event?.venue?.longitude;
    const venueName = alertData.event?.venue?.venueName || 'Venue';
    const eventName = alertData.event?.eventName || 'Event';
    if (lat == null || lon == null) {
      window.alert('Venue coordinates not available.');
      return;
    }
    const mapsUrl = `https://www.google.com/maps?q=${lat},${lon}`;
    const text = `🚨 EMERGENCY ALERT — ${alertData.riskStatus} Risk\nEvent: ${eventName}\nVenue: ${venueName}\nLocation: ${mapsUrl}`;
    if (navigator.share) {
      navigator.share({ title: `Emergency Alert: ${eventName}`, text, url: mapsUrl });
    } else {
      navigator.clipboard.writeText(text).then(() => {
        this.copiedLocation = true;
        this.cdr.detectChanges();
        setTimeout(() => { this.copiedLocation = false; this.cdr.detectChanges(); }, 2500);
      });
    }
  }

  copiedLocation = false;

  deleteAlert(alertItem: Alert) {
    if (confirm('Are you sure you want to delete this alert?')) {
      alertItem.isActive = false;
      // Optimistically remove from list
      this.alerts = this.alerts.filter(a => a.id !== alertItem.id);

      this.alertService.saveAlert(alertItem).subscribe({
        next: () => {
          // Successfully deleted
          this.cdr.detectChanges();
          this.alertService.notifyAlertUpdated(); // Sync left menu badge
        },
        error: (err) => {
          console.error('Failed to delete alert', err);
          alert('Failed to delete alert');
          this.loadAlerts(); // reload on error
        }
      });
    }
  }
}
