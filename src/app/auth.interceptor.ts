import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const router = inject(Router);
    const token = localStorage.getItem('jwtToken'); // Access directly to avoid dependency issues

    if (token) {
        console.log(`Attaching Token to ${req.url}`);
        const clonedReq = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });

        return next(clonedReq).pipe(
            catchError((error: HttpErrorResponse) => {
                if (error.status === 401 || error.status === 403) {
                    console.error('JWT Token expired or invalid. Redirecting to login...');
                    localStorage.removeItem('jwtToken');
                    router.navigateByUrl('/login');
                }
                return throwError(() => error);
            })
        );
    } else {
        console.warn(`No Token found for ${req.url}`);
    }

    return next(req);
};
