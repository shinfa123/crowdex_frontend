import { Component, EventEmitter, Output, Input, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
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
    userList: any[] = [];

    eventObj: any = {
        eventName: '',
        eventType: '',
        eventDate: '',
        startTime: '',
        endTime: '',
        expectedCrowd: null,
        maxCapacity: null,
        monitoringEnabled: false,
        venue: null,
        status: '',
        userIds: []
    };

    // Cross-field error flags
    pastDateError = false;
    endTimeError = false;
    capacityError = false;
    crossFieldErrors: string[] = [];
    formSubmitAttempted = false;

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
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                console.error('Error fetching venues:', err);
            }
        });

        // If editing, populate form
        if (this.eventData) {
            this.eventObj = { ...this.eventData };
            if (!this.eventObj.userIds) {
                this.eventObj.userIds = [];
            }
            this.cdr.detectChanges();
        }

        // Fetch users for assignment
        this.authService.getAdminUsers().subscribe({
            next: (res: any) => {
                console.log('User List for Event:', res);
                if (Array.isArray(res)) {
                    this.userList = res;
                } else if (res && res.data && Array.isArray(res.data)) {
                    this.userList = res.data;
                } else {
                    this.userList = [];
                }
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                console.error('Error fetching users:', err);
            }
        });
    }

    toggleUserSelection(userId: any) {
        if (!this.eventObj.userIds) {
            this.eventObj.userIds = [];
        }
        const idx = this.eventObj.userIds.indexOf(userId);
        if (idx > -1) {
            this.eventObj.userIds.splice(idx, 1);
        } else {
            this.eventObj.userIds.push(userId);
        }
    }

    // Compare function for venue dropdown to properly select venue in edit mode
    compareVenues(v1: any, v2: any): boolean {
        return v1 && v2 ? v1.id === v2.id : v1 === v2;
    }

    /** Run cross-field validations and update error flags. Returns true if all pass. */
    validateCrossFields(): boolean {
        this.crossFieldErrors = [];

        // 1. Date must not be in the past
        this.pastDateError = false;
        if (this.eventObj.eventDate) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const selected = new Date(this.eventObj.eventDate);
            if (selected < today) {
                this.pastDateError = true;
                this.crossFieldErrors.push('Date cannot be in the past.');
            }
        }

        // 2. End time must be after start time
        this.endTimeError = false;
        if (this.eventObj.startTime && this.eventObj.endTime) {
            if (this.eventObj.endTime <= this.eventObj.startTime) {
                this.endTimeError = true;
                this.crossFieldErrors.push('End time must be after start time.');
            }
        }

        // 3. Max capacity must be >= expected crowd
        this.capacityError = false;
        const crowd = Number(this.eventObj.expectedCrowd);
        const capacity = Number(this.eventObj.maxCapacity);
        if (crowd > 0 && capacity > 0 && capacity < crowd) {
            this.capacityError = true;
            this.crossFieldErrors.push('Max capacity must be ≥ expected crowd.');
        }

        return this.crossFieldErrors.length === 0;
    }

    onCreate(form: NgForm) {
        this.formSubmitAttempted = true;

        // Mark all fields as touched to trigger template validation messages
        Object.values(form.controls).forEach(ctrl => ctrl.markAsTouched());

        const crossValid = this.validateCrossFields();

        if (form.invalid || !crossValid) {
            return;
        }

        // Ensure userIds is passing correctly
        if (!this.eventObj.userIds) {
            this.eventObj.userIds = [];
        }

        // Keep only valid numbers
        this.eventObj.userIds = this.eventObj.userIds.filter((id: any) => id != null).map(Number);

        console.log('Saving event with venue and users:', this.eventObj);
        this.authService.createEvent(this.eventObj).subscribe({
            next: (res: any) => {
                alert('Event Saved Successfully');
                this.cancel.emit(); // Trigger list refresh in parent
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
