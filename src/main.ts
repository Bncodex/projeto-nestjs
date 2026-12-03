import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { MongoExceptionFilter } from './common/filters/mongo-exception.filter.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Serve os arquivos salvos em ./uploads diretamente via HTTP.
  app.useStaticAssets(join(import.meta.dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });
  // Aula 17: documentação Swagger/OpenAPI, disponível em /docs.
  const config = new DocumentBuilder()
    .setTitle('Backend NestJS - Codificação para Back-End')
    .setDescription('API construída ao longo das aulas do curso SENAI-CRTI.')
    .setVersion('1.0')
    .addTag('produtos')
    // Aula 31: botão "Authorize" para colar o token no /docs.
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);
  // Aula 27: traduz erros do MongoDB/Mongoose em respostas
  // seguras, em toda a aplicação.
  app.useGlobalFilters(new MongoExceptionFilter());
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
