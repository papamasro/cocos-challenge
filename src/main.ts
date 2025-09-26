import { NestFactory } from '@nestjs/core';
import { AppModule } from './modules/app.module';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './infrastructure/common/filters/http-exception.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { CustomLogger } from './infrastructure/common/logger/custom-logger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    // --- CAMBIO CLAVE 1 ---
    // Le decimos a NestJS que NO cree su logger por defecto.
    logger: false,
    // bufferLogs se asegurará de que los mensajes de arranque se guarden
    // hasta que nuestro logger personalizado esté listo.
    bufferLogs: true,
  });

  // --- CAMBIO CLAVE 2 ---
  // Ahora, al llamar a useLogger, estamos estableciendo el ÚNICO logger de la aplicación.
  app.useLogger(app.get(CustomLogger));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));

  const config = new DocumentBuilder()
    .setTitle('Cocos Challenge API (TypeORM)')
    .setDescription('API para la gestión de un portfolio de activos financieros. Permite consultar portfolios, buscar activos y enviar órdenes al mercado.')
    .setVersion('1.0')
    .addServer('http://localhost:3000', 'Local Development Server')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  await app.listen(3000);
  
  // Usamos nuestra propia instancia de logger para los mensajes finales.
  const logger = app.get(CustomLogger);
  logger.setContext('Bootstrap');
  logger.log(`🚀 Application is running on: ${await app.getUrl()}`);
  logger.log(`📚 Swagger documentation available at: ${await app.getUrl()}/api-docs`);
}
bootstrap();
