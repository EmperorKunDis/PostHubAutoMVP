import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpErrorResponse,
} from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

export const apiInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  let apiReq = req;

  if (req.url.startsWith('/api/')) {
    apiReq = req.clone({
      url: `${environment.apiUrl}${req.url}`,
      withCredentials: true, // Enable cookies for HTTP-only authentication
      setHeaders: {
        'Content-Type': 'application/json',
      },
    });
  }

  return next(apiReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Only log errors in development mode
      if (!environment.production) {
        console.error('API Error:', error);
      }
      return throwError(() => error);
    })
  );
};
