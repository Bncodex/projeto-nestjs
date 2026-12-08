import { rateLimit } from 'express-rate-limit';
// Aula 34: limita as tentativas de login por IP (força bruta).
// A 11a tentativa dentro de 1 minuto recebe 429.
// Fábrica: cada chamada cria um contador novo (útil nos testes).
export const criarLoginRateLimit = () =>
  rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    // Devolve RateLimit-* nos cabeçalhos (padrão atual).
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      message: 'Muitas tentativas de login. Tente novamente em instantes.',
    },
  });
export const loginRateLimit = criarLoginRateLimit();
