import { Component, EventEmitter, Output, Input, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../services/auth.service';

@Component({
    selector: 'app-create-event',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './create-event.html',
    styleUrl: './create-event.css'
})
export class CreateEvent implements OnInit {
    authService = inject(AuthService);
    private cdr = inject(ChangeDetectorRef);
    @Output() cancel = new EventEmitter<void>();
    @Input() eventData: any = null;

    venueList: any[] = [];

    eventObj: any = {
        eventName: '',
        eventType: '',
        eventDate: '',
        startTime: '',
        endTime: '',
        expectedCrowd: 0,
        maxCapacity: 0,
        monitoringEnabled: false,
        venue: null,
        status: 'PLANNED'
    };

    ngOnInit() {
        // Fetch venues for dropdown
        this.authService.getAllVenue().subscribe({
            next: (res: any) => {
                console.log('Venue List for Event:', res);
                if (Array.isArray(res)) {
                    this.venueList = res;
                } else if (res && res.data && Array.isArray(res.data)) {
                    this.venueList = res.data;
                } else {
                    this.venueList = [];
                }

                // Force change detection to update UI
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                console.error('Error fetching venues:', err);
            }
        });

        // If editing, populate form
        if (this.eventData) {
            this.eventObj = { ...this.eventData };
            // Force change detection after setting edit data
            this.cdr.detectChanges();
        }
    }

    // Compare function for venue dropdown to properly select venue in edit mode
    compareVenues(v1: any, v2: any): boolean {
        return v1 && v2 ? v1.id === v2.id : v1 === v2;
    }

    onCreate() {
        console.log('Saving event with venue:', this.eventObj);
        this.authService.createEvent(this.eventObj).subscribe({
            next: (res: any) => {
                alert('Event Saved Successfully');
                this.cancel.emit(); // This will trigger list refresh in parent
            },
            error: (err: any) => {
                console.error('Error saving event:', err);
                alert('Failed to save event');
            }
        });
    }

    onCancel() {
        this.cancel.emit();
    }
}
