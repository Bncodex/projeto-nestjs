import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

describe('AuthController', () => {
  let controller: AuthController;
  // Service falso: o controller é testado sem JWT nem banco.
  const authService = { login: vi.fn() };
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    }).compile();
    controller = module.get(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
  
  it('login deve repassar e-mail e senha ao service', async () => {
    authService.login.mockResolvedValue({
      access_token: 'token',
    });
    await expect(
      controller.login({
        email: 'a@a.com',
        senha: '123',
      }),
    ).resolves.toEqual({ access_token: 'token' });
    expect(authService.login).toHaveBeenCalledWith('a@a.com', '123');
  });
});
