
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.token();

  // Temporary debugging
  console.log('API Request:', req.url);
  console.log('JWT token exists:', !!token);

  if (!token) {
    console.error('JWT token is missing!');
    return next(req);
  }

  const authenticatedRequest = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  console.log('Authorization header attached:',
    authenticatedRequest.headers.has('Authorization'));

  return next(authenticatedRequest);
};
