import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { Alert } from '../models/alert';

@Injectable({
    providedIn: 'root'
})
export class AlertService {
    private apiUrl = 'http://localhost:8080/alerts';

    // Observable to notify when alert counts change
    private alertUpdatedSource = new Subject<void>();
    alertUpdated$ = this.alertUpdatedSource.asObservable();

    constructor(private http: HttpClient) { }

    notifyAlertUpdated() {
        this.alertUpdatedSource.next();
    }

    getAllAlerts(userId: number): Observable<Alert[]> {
        return this.http.get<Alert[]>(`${this.apiUrl}/getallalert/${userId}`);
    }

    updateAlert(alert: Alert): Observable<Alert> {
        // Fallback or generic update endpoint for isOpen and isActive
        return this.http.post<Alert>(`${this.apiUrl}/update`, alert);
    }
    
    saveAlert(alert: Alert): Observable<Alert> {
        return this.http.post<Alert>(`${this.apiUrl}/save`, alert);
    }
    
    // An alternative if the backend actually uses a specific delete endpoint
    deleteAlert(alertId: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/delete/${alertId}`, { responseType: 'text' });
    }
}
