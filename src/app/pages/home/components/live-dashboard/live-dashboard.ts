import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../services/auth.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-live-dashboard',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './live-dashboard.html',
    styleUrl: './live-dashboard.css'
})
export class LiveDashboard implements OnInit {
    authService = inject(AuthService);
    cdr = inject(ChangeDetectorRef);
    router = inject(Router);
    liveEvents: any[] = [];
    loading = true;

    ngOnInit() {
        this.fetchLiveEvents();
        // Refresh every 30 seconds for "live" feel
        setInterval(() => {
            this.fetchLiveEvents();
        }, 30000);
    }

    fetchLiveEvents() {
        this.loading = true;
        this.authService.getEventsByStatus('LIVE').subscribe({
            next: (res: any) => {
                this.liveEvents = res || [];
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                console.error('Error fetching live events:', err);
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    getRiskLevel(event: any): string {
        const capacityRatio = (event.expectedCrowd / event.maxCapacity) * 100;
        if (capacityRatio <= 40) return 'GREEN';
        if (capacityRatio <= 75) return 'YELLOW';
        return 'RED';
    }

    getRiskLabel(event: any): string {
        const level = this.getRiskLevel(event);
        switch (level) {
            case 'GREEN': return 'LOW RISK';
            case 'YELLOW': return 'MEDIUM RISK';
            case 'RED': return 'HIGH RISK';
            default: return 'NORMAL RISK';
        }
    }

    getRiskColor(event: any): string {
        const level = this.getRiskLevel(event);
        switch (level) {
            case 'RED': return 'bg-red-500 shadow-red-500/50';
            case 'YELLOW': return 'bg-yellow-500 shadow-yellow-500/50';
            case 'GREEN': return 'bg-green-500 shadow-green-500/50';
            default: return 'bg-gray-500 shadow-gray-500/50';
        }
    }

    getRiskBorder(event: any): string {
        const level = this.getRiskLevel(event);
        switch (level) {
            case 'RED': return 'border-red-500/50';
            case 'YELLOW': return 'border-yellow-500/50';
            case 'GREEN': return 'border-green-500/50';
            default: return 'border-gray-600';
        }
    }

    viewDetails(event: any) {
        this.router.navigate(['/event-details'], { state: { event } });
    }
}
