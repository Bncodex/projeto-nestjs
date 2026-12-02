import { ApiProperty } from '@nestjs/swagger';
export class LoginDto {
  @ApiProperty({ example: 'elisa.prado@empresa.com' })
  email: string;
  @ApiProperty({ example: 'minhaSenha789' })
  senha: string;
}
