import { createHash } from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const CHAVE = 'chave-so-do-laboratorio';
const sub = '6ae1f38731b7330f6159bd0e';

// Dois refresh tokens do MESMO usuário, emitidos em momentos
// diferentes (o iat muda).
const antigo = jwt.sign({ sub, iat: 1700000000 }, CHAVE, {
  expiresIn: '7d',
});

const novo = jwt.sign({ sub, iat: 1700000500 }, CHAVE, {
  expiresIn: '7d',
});

console.log('1) tokens iguais? ', antigo === novo);
console.log(
  '2) 72 primeiros iguais? ',
  antigo.slice(0, 72) === novo.slice(0, 72),
);

console.log(' tamanho do token ', antigo.length);
// bcrypt direto: só olha os 72 primeiros bytes.
const hashDireto = await bcrypt.hash(antigo, 10);
console.log(
  '3) bcrypt direto: token NOVO confere com o hash do ANTIGO?',
  await bcrypt.compare(novo, hashDireto),
);

// SHA-256 antes: o resumo muda se QUALQUER caractere mudar.
const resumo = (t) => createHash('sha256').update(t).digest('hex');
const hashSeguro = await bcrypt.hash(resumo(antigo), 10);
console.log(
  '4) com SHA-256: token NOVO confere com o hash do ANTIGO? ',
  await bcrypt.compare(resumo(novo), hashSeguro),
);

console.log(
  '5) com SHA-256: o ANTIGO confere com o próprio hash? ',
  await bcrypt.compare(resumo(antigo), hashSeguro),
);
