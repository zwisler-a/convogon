import {Component} from '@angular/core';
import {FormBuilder, FormsModule, ReactiveFormsModule, Validators} from "@angular/forms";
import {MatButton} from "@angular/material/button";
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle} from "@angular/material/card";
import {MatError, MatInput, MatLabel} from "@angular/material/input";
import {AuthService} from '../auth.service';
import {MatSnackBar} from '@angular/material/snack-bar';
import {Router, RouterLink} from '@angular/router';
import {ROUTES} from '../../app.routes';
import {MatFormField} from '@angular/material/form-field';
import {MatCheckbox} from '@angular/material/checkbox';
import {ValidationErrors} from '../../shared/validation-errors/validation-errors';
import {RegisterDto} from '../../../api';

const NAME_MAX_LENGTH = 200;

@Component({
  selector: 'app-register',
  imports: [
    FormsModule,
    MatButton,
    MatCard,
    MatCardContent,
    MatCardHeader,
    MatCardTitle,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
    MatCheckbox,
    RouterLink,
    ValidationErrors
  ],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  form;

  disableRegister = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {
    this.form = this.fb.nonNullable.group({
      firstName: ['', [Validators.required, Validators.maxLength(NAME_MAX_LENGTH)]],
      lastName: ['', [Validators.required, Validators.maxLength(NAME_MAX_LENGTH)]],
      email: ['', [Validators.required, Validators.email]],
      acceptDataPrivacy: [false, Validators.requiredTrue],
      acceptCodeOfConduct: [false, Validators.requiredTrue],
    });
  }

  register(ev: Event) {
    ev.preventDefault();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.disableRegister = true;
    const account: RegisterDto = this.form.getRawValue();
    this.authService.register(account).subscribe({
      next: () => {
        this.snackBar.open('Account wurde registriert', 'OK');
        this.router.navigate(['/' + ROUTES.LOGIN_SEND]);
      },
      error: () => this.disableRegister = false,
      complete: () => this.disableRegister = false,
    });
  }

  protected readonly ROUTES = ROUTES;
}
