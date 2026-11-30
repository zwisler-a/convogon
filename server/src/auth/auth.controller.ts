import {Body, Controller, Post, UnauthorizedException} from '@nestjs/common';
import {AuthService} from './auth.service';
import {ApiBody, ApiOperation, ApiResponse} from "@nestjs/swagger";
import {RegisterDto} from "./dto/register.dto";

@Controller('auth')
export class AuthController {
    constructor(private readonly userService: AuthService) {
    }

    @Post('login')
    async login(@Body('email') email: string) {
        try {
            return await this.userService.signIn(email);
        } catch (e) {
            throw new UnauthorizedException();
        }
    }

    @ApiOperation({
        summary: 'Register a new account',
        operationId: 'register',
    })
    @ApiResponse({status: 201, description: 'Account created, login mail sent.'})
    @ApiResponse({status: 400, description: 'Invalid input or terms not accepted.'})
    @ApiResponse({status: 409, description: 'Email already registered.'})
    @ApiBody({type: RegisterDto})
    @Post('register')
    async register(@Body() account: RegisterDto) {
        return this.userService.register(account);
    }
}
