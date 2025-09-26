// Carga las variables de entorno para que TypeORM pueda conectarse a la BD de Docker
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env' });
