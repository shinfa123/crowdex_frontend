import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserRole, UserRoleLabel } from '../models/user-role.enum';

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private apiUrl = 'http://localhost:8080';

    constructor(private http: HttpClient) { }

    login(data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/authenticate`, data);
    }

    signup(data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/signup`, data);
    }

    getAdminUsers(): Observable<any> {
        return this.http.get(`${this.apiUrl}/getAdminUserList`);
    }

    deleteUser(id: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/events/deleteuser/${id}`, { responseType: 'text' });
    }

    getAllEvents(): Observable<any> {
        const userId = this.getUserId();
        return this.http.get(`${this.apiUrl}/events/getallevents/${userId}`);
    }

    createEvent(data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/events/create`, data);
    }

    deleteEvent(eventId: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/events/delete/${eventId}`, { responseType: 'text' });
    }

    getAllVenue(): Observable<any> {
        return this.http.get(`${this.apiUrl}/venues/getallvenues`);
    }

    createVenue(data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/venues/create`, data);
    }

    deleteVenue(id: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/events/venue/${id}`, { responseType: 'text' });
    }

    getEventsByStatus(status: string): Observable<any> {
        const userId = this.getUserId();
        return this.http.get(`${this.apiUrl}/events/status/${userId}/${status}`);
    }

    // ── Token ────────────────────────────────────────────────────────────────
    setToken(token: string) {
        localStorage.setItem('jwtToken', token);
    }

    getToken(): string | null {
        return localStorage.getItem('jwtToken');
    }

    clearToken() {
        localStorage.removeItem('jwtToken');
    }

    // ── User Session Info ─────────────────────────────────────────────────────
    setUserInfo(username: string, role: number, userId?: number) {
        localStorage.setItem('username', username);
        localStorage.setItem('userRole', String(role));
        if (userId) {
            localStorage.setItem('userId', String(userId));
        }
    }

    getUsername(): string {
        return localStorage.getItem('username') || 'User';
    }

    getUserRole(): number {
        return Number(localStorage.getItem('userRole')) || UserRole.Admin;
    }

    getUserId(): number {
        return Number(localStorage.getItem('userId')) || 0;
    }

    getUserRoleLabel(): string {
        const role = this.getUserRole() as UserRole;
        return UserRoleLabel[role] || 'Unknown';
    }

    clearUserInfo() {
        localStorage.removeItem('username');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userId');
    }
}
