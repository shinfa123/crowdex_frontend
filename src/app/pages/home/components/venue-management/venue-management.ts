import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../services/auth.service';
import { CreateVenue } from '../create-venue/create-venue';

@Component({
    selector: 'app-venue-management',
    standalone: true,
    imports: [CommonModule, CreateVenue],
    templateUrl: './venue-management.html',
    styleUrl: './venue-management.css'
})
export class VenueManagement implements OnInit {
    authService = inject(AuthService);
    cd = inject(ChangeDetectorRef);
    venueList: any[] = [];
    showCreateForm = false;
    selectedVenue: any = null;

    ngOnInit() {
        this.getAllVenues();
    }

    getAllVenues() {
        this.authService.getAllVenue().subscribe({
            next: (res: any) => {
                console.log('Venue List API Response:', res);
                // Handle potential wrapped response structure if necessary
                if (Array.isArray(res)) {
                    this.venueList = res;
                } else if (res && res.data && Array.isArray(res.data)) {
                    this.venueList = res.data;
                } else {
                    this.venueList = [];
                }
                this.cd.detectChanges();
            },
            error: (err: any) => {
                console.error('Error fetching venues:', err);
            }
        });
    }

    onCreateVenue() {
        this.selectedVenue = null;
        this.showCreateForm = true;
    }

    onEdit(venue: any) {
        this.selectedVenue = venue;
        this.showCreateForm = true;
    }

    onCancelCreate() {
        this.showCreateForm = false;
        this.selectedVenue = null;
        this.getAllVenues(); // Refresh list
    }
}
