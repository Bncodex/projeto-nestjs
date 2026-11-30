import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { UpdateUsuarioDto } from './dto/update-usuario.dto.js';
import { Usuario } from './schemas/usuario.schema.js';

// Aula 27: os erros do banco (E11000, CastError...) sobem
// intactos até o MongoExceptionFilter global.
@Injectable()
export class UsuariosService {
  constructor(
    @InjectModel(Usuario.name)
    private readonly usuarioModel: Model<Usuario>,
  ) {}
  async create(dto: CreateUsuarioDto) {
    // create() usa save() por baixo: o hook roda.
    await this.usuarioModel.create(dto);
    // Devolve sem a senha (nem o hash).
    return this.usuarioModel
      .findOne({
        email: dto.email.trim().toLowerCase(),
      })
      .select('-senha -__v');
  }
  findAll() {
    return this.usuarioModel.find().select('-senha -__v').exec();
  }
  async findOne(id: string) {
    const usuario = await this.usuarioModel.findById(id).select('-senha -__v');
    if (!usuario) {
      throw new NotFoundException(`Usuário com ID ${id} não encontrado`);
    }
    return usuario;
  }
  
  // Atenção: findByIdAndUpdate NÃO dispara o hook pre('save').
  // Por isso buscamos o documento, alteramos e usamos save().
  async update(id: string, dto: UpdateUsuarioDto) {
    const usuario = await this.usuarioModel.findById(id);
    if (!usuario) {
      throw new NotFoundException(`Usuário com ID ${id} não encontrado`);
    }
    // Só os campos editáveis (o isModified decide a senha).
    if (dto.nome !== undefined) usuario.nome = dto.nome;
    if (dto.email !== undefined) usuario.email = dto.email;
    if (dto.senha !== undefined) usuario.senha = dto.senha;
    await usuario.save();
    return this.findOne(id);
  }
}
