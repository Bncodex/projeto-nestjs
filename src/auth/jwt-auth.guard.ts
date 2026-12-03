import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Aula 31: o "porteiro". 'jwt' é o nome da JwtStrategy.
// Sem token, com token vencido ou adulterado: 401.
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
