import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

/**
 * Guard de autenticação compartilhado (exemplo de utilitário transversal em shared/).
 * No MVP da startup, valida a presença opcional de um header de usuário
 * e injeta um usuário autenticado padrão na requisição.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    request.usuarioAutenticado = {
      id: request.headers['x-user-id'] ?? 'recepcao-clinica',
      perfil: 'OPERADOR',
    };
    return true;
  }
}
