import { ApiProperty } from '@nestjs/swagger';
export class ValidarUsuarioDto {
  @ApiProperty({ example: 'diego.alves@empresa.com' })
  email: string;
  @ApiProperty({ example: 'senai123' })
  senha: string;
}
