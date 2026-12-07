import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuariosService } from '../usuarios/usuarios.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
  ) {}
  // Aula 30: Atividade Prática "Fábrica de Tokens".
  async login(email: string, senha: string): Promise<{ access_token: string }> {
    const usuario = await this.usuariosService.validarCredenciais(email, senha);
    // Mensagem única: não revela se errou o e-mail ou a senha.
    if (!usuario) {
      throw new UnauthorizedException('E-mail ou senha inválidos');
    }
    // Payload: sub = quem é o usuário (id); email para conveniência;
    // roles (Aula 32) = os perfis, lidos depois pelo RolesGuard.
    // NUNCA coloque a senha aqui: o payload é só Base64.
    const payload = {
      sub: String(usuario._id),
      email: usuario.email,
      roles: [...(usuario.roles ?? [])],
    };
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}
