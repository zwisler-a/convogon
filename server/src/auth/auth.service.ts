import {BadRequestException, HttpException, HttpStatus, Injectable, UnauthorizedException} from '@nestjs/common';
import {Repository} from 'typeorm';
import {InjectRepository} from '@nestjs/typeorm';
import {JwtService} from '@nestjs/jwt';
import {AccountEntity} from "../account/account.entity";
import {JwtPayloadDto} from "./jwt-payload.dto";
import {MailService} from "../mail/mail.service";
import {mailTemplateHtml, mailTemplateText} from "../constants";
import {RegisterDto, validateRegisterDto} from "./dto/register.dto";

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(AccountEntity) private userRepo: Repository<AccountEntity>,
        private jwtService: JwtService,
        private mailService: MailService,
    ) {
    }

    /** Emails are stored and looked up trimmed and lowercase. */
    static normalizeEmail(mail: string): string {
        return mail.trim().toLowerCase();
    }

    private findByEmail(mail: string) {
        return this.userRepo.findOne({where: {email: AuthService.normalizeEmail(mail)}});
    }

    async signIn(mail: string) {
        if (typeof mail !== 'string') {
            throw new UnauthorizedException();
        }
        const user = await this.findByEmail(mail);
        if (!user) {
            throw new UnauthorizedException();
        }
        const payload: JwtPayloadDto = {
            user_id: user.id,
            role: user.role,
            email: user.email
        };
        const token = this.jwtService.sign(payload);
        await this.mailService.sendMail(user.email, `Login für ConVogon`,
            mailTemplateText(`${process.env.URL ?? 'http://localhost:4200'}/home?token=${token}`),
            mailTemplateHtml(`${process.env.URL ?? 'http://localhost:4200'}/home?token=${token}`)
        );
    }


    async register(account: RegisterDto): Promise<{ id: string }> {
        const error = validateRegisterDto(account);
        if (error) {
            throw new BadRequestException(error);
        }
        const email = AuthService.normalizeEmail(account.email);
        const existing = await this.findByEmail(email);
        if (existing) {
            throw new HttpException('Email already registered', HttpStatus.CONFLICT);
        }

        const user = this.userRepo.create({
            email,
            firstName: account.firstName.trim(),
            lastName: account.lastName.trim(),
            acceptedCodeOfConduct: account.acceptCodeOfConduct,
            acceptedDataPrivacy: account.acceptDataPrivacy,
        });
        await this.userRepo.save(user);
        await this.signIn(email);
        return {id: user.id};
    }

    async getUserOrFail(id: string) {
        return this.userRepo.findOneOrFail({where: {id}, relations: {personas: true}});
    }
}
