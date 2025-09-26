import { Injectable } from '@nestjs/common';

// Esta es una clase placeholder para que el mock en los tests funcione.
// En una aplicación real, aquí iría la lógica para llamar a la API externa.
@Injectable()
export class TransactionWebClient {
  async executeReverse(request: any): Promise<any> {
    // Lógica de llamada a la API externa con, por ejemplo, Axios o HttpModule
    console.log('Executing reverse payment to external service with data:', request);
    return { status: 'REVERSED_EXTERNALLY' };
  }
}
