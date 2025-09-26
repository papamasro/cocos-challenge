import { HttpException, HttpStatus } from "@nestjs/common";
export class InsufficientSharesException extends HttpException { constructor() { super('Insufficient shares to place sell order', HttpStatus.BAD_REQUEST); } }
