import {ApiProperty} from "@nestjs/swagger";

export const NAME_MAX_LENGTH = 200;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class RegisterDto {
    @ApiProperty({example: 'user@example.com'})
    email: string;
    @ApiProperty({example: 'Jon', maxLength: NAME_MAX_LENGTH})
    firstName: string;
    @ApiProperty({example: 'Doe', maxLength: NAME_MAX_LENGTH})
    lastName: string;
    @ApiProperty({description: 'Must be true'})
    acceptDataPrivacy: boolean;
    @ApiProperty({description: 'Must be true'})
    acceptCodeOfConduct: boolean;
}

/**
 * No global ValidationPipe / class-validator is set up, so the request body is untrusted
 * as-is. Returns an error message, or null if the payload is valid.
 */
export function validateRegisterDto(dto: Partial<RegisterDto> | undefined): string | null {
    if (!dto) {
        return 'Missing body';
    }
    if (typeof dto.email !== 'string' || !EMAIL_PATTERN.test(dto.email.trim())) {
        return 'Invalid email';
    }
    for (const field of ['firstName', 'lastName'] as const) {
        const value = dto[field];
        if (typeof value !== 'string' || value.trim().length === 0 || value.length > NAME_MAX_LENGTH) {
            return `Invalid ${field}`;
        }
    }
    // Strict comparison: a string like "false" must not count as consent.
    if (dto.acceptDataPrivacy !== true || dto.acceptCodeOfConduct !== true) {
        return 'Code of Conduct or Data privacy is not accepted';
    }
    return null;
}
