import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const notification = inject(NotificationService);

  return next(req).pipe(
    catchError((error) => {
      let userMessage =
        'Ocorreu um erro inesperado. Tente novamente mais tarde, ou entre em contato pelo nosso email de';
      const backendMsg = error.error?.message || error.message;

      if (error.status === 0) {
        // Erro de rede (CORS, offline, etc.)
        userMessage =
          'Falha de conexão com o servidor. Verifique sua internet.';
      } else {
        // Mapeamento de status HTTP para mensagens amigáveis
        switch (error.status) {
          case 400:
            userMessage = 'Requisição inválida. Verifique os dados enviados.';
            break;
          case 401:
            userMessage = 'Sua sessão expirou. Faça login novamente.';
            // Logout automático
            authService.logout(); // Redireciona para login
            break;
          case 403:
            userMessage =
              'Acesso negado. Você não tem permissão para essa ação.';
            break;
          case 404:
            userMessage = 'Recurso não encontrado.';
            break;
          case 409:
            userMessage = 'Conflito: recurso já existe ou está em uso.';
            break;
          case 500:
            userMessage =
              'Erro interno no servidor. Tente novamente mais tarde.';
            break;
          default:
            // Se o backend enviar uma mensagem, usamos, mas com fallback
            if (backendMsg && typeof backendMsg === 'string') {
              userMessage = backendMsg;
            }
            break;
        }
      }

      // Exibe a notificação (exceto para 401, pois o logout já redireciona)
      if (error.status !== 401) {
        notification.showError(userMessage);
      }

      // Repassa o erro para quem chamou
      return throwError(() => error);
    }),
  );
};
