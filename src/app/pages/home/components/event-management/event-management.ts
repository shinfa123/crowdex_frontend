import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../services/auth.service';
import { CreateEvent } from '../create-event/create-event';

@Component({
    selector: 'app-event-management',
    standalone: true,
    imports: [CommonModule, CreateEvent],
    templateUrl: './event-management.html',
    styleUrl: './event-management.css'
})
export class EventManagement implements OnInit {
    authService = inject(AuthService);
    cd = inject(ChangeDetectorRef);
    eventList: any[] = [];
    showCreateForm = false;
    selectedEvent: any = null;

    ngOnInit() {
        this.getAllEvents();
    }

    getAllEvents() {
        this.authService.getAllEvents().subscribe({
            next: (res: any) => {
                console.log('Event List API Response:', res);
                if (Array.isArray(res)) {
                    this.eventList = res;
                } else if (res && res.data && Array.isArray(res.data)) {
                    this.eventList = res.data;
                } else {
                    this.eventList = [];
                }
                this.cd.detectChanges();
            },
            error: (err: any) => {
                console.error('Error fetching events:', err);
            }
        });
    }

    onCreateEvent() {
        this.selectedEvent = null;
        this.showCreateForm = true;
    }

    onEdit(event: any) {
        this.selectedEvent = event;
        this.showCreateForm = true;
    }

    onDelete(event: any) {
        if (confirm(`Are you sure you want to delete the event: ${event.eventName}?`)) {
            this.authService.deleteEvent(event.id).subscribe({
                next: (res: any) => {
                    alert('Event deleted successfully.');
                    this.getAllEvents(); // Refresh list
                },
                error: (err: any) => {
                    console.error('Error deleting event:', err);
                    alert('Failed to delete event. Please try again.');
                }
            });
        }
    }

    onCancelCreate() {
        this.showCreateForm = false;
        this.selectedEvent = null;
        this.getAllEvents(); // Refresh list
    }
}
