import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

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
