import { Component, EventEmitter, Output, Input, OnInit, inject, AfterViewInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../services/auth.service';
import * as L from 'leaflet';

@Component({
    selector: 'app-create-venue',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './create-venue.html',
    styleUrl: './create-venue.css'
})
export class CreateVenue implements OnInit, AfterViewInit {
    authService = inject(AuthService);
    private cdr = inject(ChangeDetectorRef);
    private ngZone = inject(NgZone);
    @Output() cancel = new EventEmitter<void>();
    @Input() venueData: any = null;

    venueObj: any = {
        venueName: '',
        location: '',
        totalCapacity: 0,
        numberOfGates: 0,
        active: true,
        length: 0.0,
        width: 0.0,
        longitude: null,
        latitude: null
    };

    // Leaflet map and marker
    private map: L.Map | null = null;
    private marker: L.Marker | null = null;

    ngOnInit() {
        if (this.venueData) {
            this.venueObj = { ...this.venueData };
        }
    }

    ngAfterViewInit() {
        // Initialize map after view is ready
        setTimeout(() => {
            this.initializeMap();
        }, 100);
    }

    initializeMap() {
        // Default center (New York) or use existing coordinates
        const lat = this.venueObj.latitude ? parseFloat(this.venueObj.latitude) : 40.7128;
        const lng = this.venueObj.longitude ? parseFloat(this.venueObj.longitude) : -74.0060;

        // Use higher zoom (15) if editing existing venue, lower zoom (12) if creating new
        const zoomLevel = (this.venueObj.latitude && this.venueObj.longitude) ? 15 : 12;

        // Initialize the map
        this.map = L.map('venue-map').setView([lat, lng], zoomLevel);

        // Add OpenStreetMap tiles (free, no API key needed)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(this.map);

        // Add marker if coordinates exist
        if (this.venueObj.latitude && this.venueObj.longitude) {
            this.addMarker(lat, lng);
        }

        // Add click event to map
        this.map.on('click', (e: L.LeafletMouseEvent) => {
            // Run inside Angular's zone to ensure change detection works
            this.ngZone.run(() => {
                const clickedLat = e.latlng.lat;
                const clickedLng = e.latlng.lng;

                console.log('Map clicked at:', clickedLat, clickedLng);

                this.venueObj.latitude = clickedLat;
                this.venueObj.longitude = clickedLng;

                this.addMarker(clickedLat, clickedLng);

                // Force change detection
                this.cdr.detectChanges();
            });
        });
    }

    addMarker(lat: number, lng: number) {
        // Remove existing marker if any
        if (this.marker) {
            this.marker.remove();
        }

        // Create custom icon (fixes the default marker icon issue)
        const customIcon = L.icon({
            iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
            iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
            shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        });

        // Add new marker
        this.marker = L.marker([lat, lng], { icon: customIcon }).addTo(this.map!);
    }

    updateMapFromCoordinates() {
        if (this.venueObj.latitude && this.venueObj.longitude) {
            const lat = parseFloat(this.venueObj.latitude);
            const lng = parseFloat(this.venueObj.longitude);

            if (!isNaN(lat) && !isNaN(lng) && this.map) {
                this.map.setView([lat, lng], 12);
                this.addMarker(lat, lng);
            }
        }
    }

    onCreate() {
        this.authService.createVenue(this.venueObj).subscribe({
            next: (res: any) => {
                alert('Venue Created Successfully');
                this.cancel.emit();
            },
            error: (err: any) => {
                console.error('Error creating venue:', err);
                alert('Failed to create venue');
            }
        });
    }

    onCancel() {
        this.cancel.emit();
    }

    ngOnDestroy() {
        // Clean up map when component is destroyed
        if (this.map) {
            this.map.remove();
        }
    }
}
