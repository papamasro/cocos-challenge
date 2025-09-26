import { HttpException, HttpStatus } from "@nestjs/common";
export class InsufficientFundsException extends HttpException { constructor() { super('Insufficient funds to place buy order', HttpStatus.BAD_REQUEST); } }
