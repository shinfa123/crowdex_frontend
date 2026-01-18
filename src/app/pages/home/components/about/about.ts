import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-about',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './about.html',
    styleUrl: './about.css'
})
export class About {
    projectDetails = {
        name: 'CrowdeX',
        version: '1.0.0',
        description: 'Advanced Crowd Management and Analysis System designed for large-scale events and public venues.',
        features: [
            {
                title: 'Live Event Dashboard',
                description: 'Real-time monitoring of active events with risk-based color coding and automated crowd analysis.',
                icon: 'fas fa-chart-line'
            },
            {
                title: 'Event Management',
                description: 'Simplified event scheduling, capacity planning, and status tracking.',
                icon: 'fas fa-calendar-alt'
            },
            {
                title: 'Venue Configuration',
                description: 'Interactive map-based venue management with integrated coordinate selection and area calculation.',
                icon: 'fas fa-map-marked-alt'
            },
            {
                title: 'User Access Control',
                description: 'Role-based access control (RBAC) to ensure secure management for Administrators and Organizers.',
                icon: 'fas fa-shield-alt'
            }
        ],
        techStack: [
            { name: 'Angular 18', type: 'Frontend Framework' },
            { name: 'Tailwind CSS', type: 'Styling' },
            { name: 'Leaflet', type: 'Maps & GIS' },
            { name: 'Spring Boot', type: 'Backend API' },
            { name: 'JWT', type: 'Security & Auth' }
        ]
    };
}
