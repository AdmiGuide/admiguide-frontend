import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  LucideArrowRight,
  LucideFileText,
  LucideHistory,
  LucideUserRound,
} from '@lucide/angular';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LucideArrowRight,
    LucideFileText,
    LucideHistory,
    LucideUserRound,
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  private readonly route = inject(ActivatedRoute);

  // Identifiant et token reçus dans le lien de vérification.
  private readonly uid = this.route.snapshot.paramMap.get('uid');
  private readonly token = this.route.snapshot.paramMap.get('token');

  // Détermine si le composant est ouvert en mode vérification.
  readonly isVerificationMode = !!(this.uid && this.token);

  // États de l'interface.
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly successMessage = signal('');
  readonly showResend = signal(false);
  readonly isResending = signal(false);

  // Formulaire de connexion.
  readonly loginForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  constructor() {
    const state = this.router.currentNavigation()?.extras.state;

    // Après la création d'un compte.
    if (state?.['registrationEmail']) {
      this.loginForm.controls.email.setValue(
        state['registrationEmail'],
      );

      this.successMessage.set(
        'Votre compte a été créé. Veuillez confirmer votre adresse e-mail avant de vous connecter.',
      );

      this.showResend.set(true);
    }

    // Après la vérification de l'adresse email.
    if (state?.['emailVerified']) {
      this.successMessage.set(
        'Votre adresse e-mail a été vérifiée avec succès. Vous pouvez maintenant vous connecter.',
      );
    }
  }

// Confirme l'adresse email de l'utilisateur.
  verifyEmail(): void {
    if (!this.uid || !this.token || this.isLoading()) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService.verifyEmail(this.uid, this.token).subscribe({
      next: () => {
        this.isLoading.set(false);

        this.router.navigate(['/connexion'], {
          replaceUrl: true,
          state: { emailVerified: true },
        });
      },

      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(
          error.error?.detail ||
            'Impossible de vérifier votre adresse e-mail.',
        );

        this.showResend.set(true);
        this.isLoading.set(false);
      },
    });
  }

  // Demande un nouveau lien de vérification.
  resendVerificationEmail(): void {
    const emailControl = this.loginForm.controls.email;

    if (emailControl.invalid || this.isResending()) {
      emailControl.markAsTouched();
      return;
    }

    this.isResending.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.authService
      .resendVerificationEmail(emailControl.value.trim())
      .subscribe({
        next: (response) => {
          this.successMessage.set(response.detail);
          this.isResending.set(false);
        },

        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(
            error.status === 429
              ? 'Trop de demandes. Veuillez réessayer plus tard.'
              : 'Impossible de renvoyer le lien. Veuillez réessayer.',
          );

          this.isResending.set(false);
        },
      });
  }

  // Connecte l'utilisateur puis redirige vers son espace.
  login(): void {
    if (this.loginForm.invalid || this.isLoading()) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: (user) => {
        // L'administrateur accède directement à son espace.
        if (user.role === 'admin') {
          this.router.navigate(['/admin']);
          return;
        }

        // L'utilisateur normal accède à son historique.
        this.router.navigate(['/espace/historique']);
      },

      error: (error: HttpErrorResponse) => {
        console.error('Erreur de connexion :', error);

        if (error.status === 0) {
          this.errorMessage.set(
            'Impossible de contacter le serveur.',
          );

        } else if (error.error?.code === 'email_not_verified') {
          this.errorMessage.set(
            'Veuillez confirmer votre adresse e-mail avant de vous connecter.',
          );

          // Affiche la possibilité de renvoyer le lien.
          this.showResend.set(true);

        } else if (error.status === 401) {
          this.errorMessage.set(
            'Adresse e-mail ou mot de passe incorrect.',
          );

        } else {
          this.errorMessage.set(
            error.error?.detail ||
              error.error?.message ||
              'Une erreur est survenue lors de la connexion.',
          );
        }

        this.isLoading.set(false);
      },
    });
  }
}