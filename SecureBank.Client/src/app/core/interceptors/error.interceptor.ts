import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastr = inject(ToastrService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401) { // 401 is handled by auth interceptor
        let errorMessage = 'An unexpected error occurred.';
        
        if (error.error && error.error.message) {
          errorMessage = error.error.message;
        } else if (error.error && error.error.errors && error.error.errors.length > 0) {
          errorMessage = error.error.errors.join('<br>');
        }
        
        toastr.error(errorMessage, 'Error');
      }
      return throwError(() => error);
    })
  );
};
