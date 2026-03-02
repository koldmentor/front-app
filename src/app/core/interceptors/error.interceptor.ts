import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error) => {
      let errorMessage = 'Error desconocido';

      if (error.status === 0) {
        errorMessage = 'Sin conexion al servidor';
      } else if (error.status === 401) {
        errorMessage = 'No autorizado';
      } else if (error.status === 403) {
        errorMessage = 'Acceso denegado';
      } else if (error.status === 404) {
        errorMessage = 'Recurso no encontrado';
      } else if (error.status >= 500) {
        errorMessage = 'Error del servidor';
      }

      console.error(`[HTTP Error] ${error.status}: ${errorMessage}`, error);
      return throwError(() => ({ status: error.status, message: errorMessage }));
    }),
  );
};
