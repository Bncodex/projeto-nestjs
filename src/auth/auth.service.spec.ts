import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { vi } from 'vitest';
import { AuthService } from './auth.service.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let jwt: JwtService;
  // Service falso: o login é testado sem o banco.
  const usuariosService = {
    validarCredenciais: vi.fn(),
  };
  const SEGREDO = 'segredo-de-teste';
  beforeEach(async () => {
    usuariosService.validarCredenciais.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      // JwtService REAL: o token é assinado de verdade.
      imports: [
        JwtModule.register({
          secret: SEGREDO,
          signOptions: { expiresIn: '1d' },
        }),
      ],
      providers: [
        AuthService,
        {
          provide: UsuariosService,
          useValue: usuariosService,
        },
      ],
    }).compile();
    service = module.get(AuthService);
    jwt = module.get(JwtService);
  });

  it('login deve devolver um access_token com sub e email', async () => {
    usuariosService.validarCredenciais.mockResolvedValue({
      _id: '64f3a1b2c9e0d1f2a3b4c5d6',
      email: 'elisa@empresa.com',
    });
    const { access_token } = await service.login('elisa@empresa.com', 'senha');
    const payload = await jwt.verifyAsync(access_token);
    expect(payload.sub).toBe('64f3a1b2c9e0d1f2a3b4c5d6');
    expect(payload.email).toBe('elisa@empresa.com');
  });
  // Cole ANTES do teste "o token expira em 1 dia" (dentro do describe):
  it('o token leva as roles do usuário (Aula 32)', async () => {
    usuariosService.validarCredenciais.mockResolvedValue({
      _id: 'abc',
      email: 'helena@empresa.com',
      roles: ['admin'],
    });
    const { access_token } = await service.login('a', 'b');
    const payload = await jwt.verifyAsync(access_token);
    expect(payload.roles).toEqual(['admin']);
  });
  it('usuário sem roles gera token com roles vazias', async () => {
    usuariosService.validarCredenciais.mockResolvedValue({
      _id: 'abc',
      email: 'a@a.com',
    });
    const { access_token } = await service.login('a', 'b');
    const payload = await jwt.verifyAsync(access_token);
    expect(payload.roles).toEqual([]);
  });

  it('o token expira em 1 dia (exp - iat = 86400)', async () => {
    usuariosService.validarCredenciais.mockResolvedValue({
      _id: 'abc',
      email: 'a@a.com',
    });
    const { access_token } = await service.login('a', 'b');
    const payload = await jwt.verifyAsync(access_token);
    expect(payload.exp - payload.iat).toBe(86400);
  });

  it('o payload nunca contém a senha', async () => {
    usuariosService.validarCredenciais.mockResolvedValue({
      _id: 'abc',
      email: 'a@a.com',
      senha: '$2b$10$hash',
    });
    const { access_token } = await service.login('a', 'b');
    const payload = await jwt.verifyAsync(access_token);
    expect(JSON.stringify(payload)).not.toContain('senha');
    expect(JSON.stringify(payload)).not.toContain('$2b$');
  });

  it('login deve lançar 401 se as credenciais não conferem', async () => {
    usuariosService.validarCredenciais.mockResolvedValue(null);
    await expect(service.login('x@x.com', 'errada')).rejects.toThrow(
      new UnauthorizedException('E-mail ou senha inválidos'),
    );
  });

  it('um token adulterado é rejeitado pela assinatura', async () => {
    usuariosService.validarCredenciais.mockResolvedValue({
      _id: 'abc',

      email: 'a@a.com',
    });
    const { access_token } = await service.login('a', 'b');
    const [h, p, s] = access_token.split('.');
    const falso = Buffer.from(
      JSON.stringify({
        sub: 'admin',
        email: 'a@a.com',
      }),
    ).toString('base64url');
    await expect(jwt.verifyAsync(`${h}.${falso}.${s}`)).rejects.toThrow(
      'invalid signature',
    );
    expect(p).not.toBe(falso);
  });
});
