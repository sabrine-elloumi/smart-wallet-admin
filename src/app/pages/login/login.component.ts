import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="login-shell">
      <!-- Left panel: branding -->
      <div class="left-panel">
        <div class="bg-shapes">
          <div class="shape shape-circle"></div>
          <div class="shape shape-diamond"></div>
          <div class="shape shape-ring"></div>
        </div>

        <div class="brand-top">
          <div class="logo">
            <mat-icon>account_balance_wallet</mat-icon>
          </div>
          <div class="brand-meta">
            <div class="brand-name">Smart Finance</div>
            <div class="brand-tag">Wallet Admin</div>
          </div>
        </div>

        <div class="hero">
          <div class="tag">
            <mat-icon>verified</mat-icon>
            <span>Plateforme certifiée Excellia</span>
          </div>

          <h1 class="hero-title">Bienvenue<br/>à bord.</h1>
          <p class="hero-subtitle">
            Pilotez votre plateforme financière intelligente depuis un espace
            unique, moderne et sécurisé.
          </p>

          <!-- Mini dashboard preview card -->
          <div class="preview">
            <div class="preview-head">
              <div class="preview-dots">
                <span></span><span></span><span></span>
              </div>
              <div class="preview-url">app/dashboard</div>
            </div>
            <div class="preview-body">
              <div class="preview-row">
                <div class="mini-card">
                  <div class="mini-icon orange"><mat-icon>group</mat-icon></div>
                  <div>
                    <div class="mini-label">Utilisateurs</div>
                    <div class="mini-value">
                      <span class="count">1 248</span>
                      <span class="delta up">+12%</span>
                    </div>
                  </div>
                </div>
                <div class="mini-card">
                  <div class="mini-icon purple"><mat-icon>receipt_long</mat-icon></div>
                  <div>
                    <div class="mini-label">Transactions</div>
                    <div class="mini-value">
                      <span class="count">8 412</span>
                      <span class="delta up">+5%</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="chart-mock">
                <div class="bar" style="height:30%"></div>
                <div class="bar" style="height:55%"></div>
                <div class="bar" style="height:40%"></div>
                <div class="bar" style="height:80%"></div>
                <div class="bar" style="height:65%"></div>
                <div class="bar" style="height:90%"></div>
                <div class="bar active" style="height:72%"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="footer-brand">
          <span class="dot"></span>
          <span>Tous les systèmes opérationnels</span>
          <span class="sep">·</span>
          <span>Challenge 8</span>
        </div>
      </div>

      <!-- Right panel: form -->
      <div class="right-panel">
        <div class="form-wrap">
          <div class="form-header">
            <div class="form-icon">
              <mat-icon>admin_panel_settings</mat-icon>
            </div>
            <h2>Connexion administrateur</h2>
            <p>Entrez vos identifiants pour accéder au panneau</p>
          </div>

          <form (ngSubmit)="submit()" #f="ngForm" class="form">
            <div class="field">
              <label>Numéro de téléphone</label>
              <div class="input-wrap" [class.focused]="focus === 'phone'">
                <mat-icon class="input-icon">phone_iphone</mat-icon>
                <input
                  type="tel"
                  [(ngModel)]="phoneNumber"
                  name="phoneNumber"
                  placeholder="+216 00 000 000"
                  required
                  autocomplete="username"
                  (focus)="focus = 'phone'"
                  (blur)="focus = null" />
              </div>
            </div>

            <div class="field">
              <div class="field-head">
                <label>Mot de passe</label>
                <span class="field-hint">min. 6 caractères</span>
              </div>
              <div class="input-wrap" [class.focused]="focus === 'pwd'">
                <mat-icon class="input-icon">lock_outline</mat-icon>
                <input
                  [type]="showPassword ? 'text' : 'password'"
                  [(ngModel)]="password"
                  name="password"
                  placeholder="••••••••"
                  required
                  autocomplete="current-password"
                  (focus)="focus = 'pwd'"
                  (blur)="focus = null" />
                <button
                  type="button"
                  class="eye-btn"
                  (click)="showPassword = !showPassword">
                  <mat-icon>{{ showPassword ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </div>
            </div>

            @if (error()) {
              <div class="alert error">
                <mat-icon>error_outline</mat-icon>
                <span>{{ error() }}</span>
              </div>
            }

            <button
              class="submit-btn"
              type="submit"
              [disabled]="loading() || !f.valid">
              @if (loading()) {
                <mat-spinner diameter="22" class="btn-spinner"></mat-spinner>
                <span>Connexion...</span>
              } @else {
                <span>Se connecter</span>
                <mat-icon>arrow_forward</mat-icon>
              }
            </button>

            <div class="demo-hint">
              <div class="demo-label">
                <mat-icon>info</mat-icon>
                <span>Compte de démonstration</span>
              </div>
              <div class="demo-creds">
                <div class="cred">
                  <span class="cred-label">Téléphone</span>
                  <code>+21600000000</code>
                </div>
                <div class="cred">
                  <span class="cred-label">Mot de passe</span>
                  <code>Admin123</code>
                </div>
              </div>
            </div>
          </form>

          <div class="form-footer">
            <mat-icon>shield</mat-icon>
            <span>Connexion chiffrée · JWT sécurisé</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
      overflow: hidden;
    }

    .login-shell {
      height: 100vh;
      display: flex;
      background: #f8fafc;
    }

    /* === Left panel (new style: clean + preview card) === */
    .left-panel {
      flex: 1.1;
      padding: 44px 56px 40px;
      color: white;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      background:
        radial-gradient(ellipse 120% 80% at 20% 10%, rgba(99, 102, 241, 0.35), transparent 60%),
        radial-gradient(ellipse 100% 60% at 80% 100%, rgba(245, 158, 11, 0.18), transparent 60%),
        linear-gradient(160deg, #0b1028 0%, #111539 40%, #1c1749 100%);
    }

    .bg-shapes {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
    }

    .shape {
      position: absolute;
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .shape-circle {
      width: 340px;
      height: 340px;
      border-radius: 50%;
      top: -120px;
      right: -80px;
      background: radial-gradient(circle at 30% 30%, rgba(245, 158, 11, 0.12), transparent 70%);
    }

    .shape-diamond {
      width: 140px;
      height: 140px;
      transform: rotate(45deg);
      bottom: 40px;
      right: 60px;
      border-radius: 24px;
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), transparent);
    }

    .shape-ring {
      width: 260px;
      height: 260px;
      border-radius: 50%;
      bottom: -100px;
      left: -60px;
      border-width: 2px;
      border-style: dashed;
      border-color: rgba(255, 255, 255, 0.06);
    }

    .brand-top {
      display: flex;
      align-items: center;
      gap: 14px;
      position: relative;
      z-index: 1;
    }

    .logo {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      background: linear-gradient(135deg, #f59e0b, #d97706);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 24px rgba(245, 158, 11, 0.35);
    }

    .logo mat-icon {
      color: white;
      font-size: 26px;
      width: 26px;
      height: 26px;
    }

    .brand-meta { line-height: 1.2; }

    .brand-name {
      font-size: 17px;
      font-weight: 800;
      color: white;
      letter-spacing: -0.3px;
    }

    .brand-tag {
      font-size: 10px;
      color: rgba(255, 255, 255, 0.55);
      text-transform: uppercase;
      letter-spacing: 1.2px;
      margin-top: 2px;
    }

    .hero {
      max-width: 560px;
      position: relative;
      z-index: 1;
    }

    .tag {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 7px 13px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.8);
      margin-bottom: 24px;
    }

    .tag mat-icon {
      color: #10b981;
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .hero-title {
      font-size: 54px;
      font-weight: 900;
      line-height: 1;
      letter-spacing: -2px;
      margin: 0 0 16px 0;
      color: white;
    }

    .hero-subtitle {
      font-size: 15px;
      line-height: 1.6;
      color: rgba(255, 255, 255, 0.6);
      margin: 0 0 32px 0;
      max-width: 420px;
    }

    /* === Preview card (dashboard mockup) === */
    .preview {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      backdrop-filter: blur(20px);
      overflow: hidden;
      max-width: 480px;
      box-shadow:
        0 20px 40px -20px rgba(0, 0, 0, 0.6),
        inset 0 1px 0 rgba(255, 255, 255, 0.08);
    }

    .preview-head {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 16px;
      background: rgba(255, 255, 255, 0.03);
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }

    .preview-dots {
      display: flex;
      gap: 6px;
    }

    .preview-dots span {
      width: 9px;
      height: 9px;
      border-radius: 50%;
    }

    .preview-dots span:nth-child(1) { background: #ef4444; }
    .preview-dots span:nth-child(2) { background: #f59e0b; }
    .preview-dots span:nth-child(3) { background: #10b981; }

    .preview-url {
      flex: 1;
      text-align: center;
      font-size: 10px;
      color: rgba(255, 255, 255, 0.4);
      font-family: 'SF Mono', Monaco, monospace;
    }

    .preview-body {
      padding: 18px;
    }

    .preview-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 18px;
    }

    .mini-card {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 11px;
    }

    .mini-icon {
      width: 34px;
      height: 34px;
      border-radius: 9px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .mini-icon mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .mini-icon.orange { background: rgba(245, 158, 11, 0.2); color: #fbbf24; }
    .mini-icon.purple { background: rgba(139, 92, 246, 0.2); color: #c4b5fd; }

    .mini-label {
      font-size: 10px;
      color: rgba(255, 255, 255, 0.5);
      text-transform: uppercase;
      letter-spacing: 0.4px;
      font-weight: 600;
    }

    .mini-value {
      display: flex;
      align-items: baseline;
      gap: 6px;
      margin-top: 2px;
    }

    .count {
      font-size: 15px;
      font-weight: 800;
      color: white;
    }

    .delta {
      font-size: 9px;
      font-weight: 700;
      padding: 2px 5px;
      border-radius: 4px;
    }

    .delta.up {
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
    }

    .chart-mock {
      display: flex;
      align-items: flex-end;
      gap: 8px;
      height: 80px;
      padding: 0 4px;
      position: relative;
    }

    .chart-mock::before {
      content: '';
      position: absolute;
      inset: auto 0 0 0;
      height: 1px;
      background: rgba(255, 255, 255, 0.08);
    }

    .bar {
      flex: 1;
      background: linear-gradient(180deg, rgba(245, 158, 11, 0.5), rgba(245, 158, 11, 0.15));
      border-radius: 4px 4px 0 0;
      transition: all 0.3s;
    }

    .bar.active {
      background: linear-gradient(180deg, #f59e0b, #d97706);
      box-shadow: 0 0 12px rgba(245, 158, 11, 0.4);
    }

    .footer-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11px;
      color: rgba(255, 255, 255, 0.4);
      position: relative;
      z-index: 1;
    }

    .footer-brand .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
      animation: pulse 2s ease-in-out infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .footer-brand .sep {
      opacity: 0.4;
    }

    /* === Right panel === */
    .right-panel {
      flex: 0.9;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px;
      position: relative;
      z-index: 1;
    }

    .form-wrap {
      width: 100%;
      max-width: 440px;
      background: rgba(255, 255, 255, 0.98);
      backdrop-filter: blur(20px);
      padding: 44px 40px 36px;
      border-radius: 24px;
      box-shadow:
        0 30px 60px -15px rgba(15, 23, 42, 0.5),
        0 0 0 1px rgba(255, 255, 255, 0.1);
      animation: slideIn 0.6s cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .form-header {
      text-align: center;
      margin-bottom: 32px;
    }

    .form-icon {
      width: 64px;
      height: 64px;
      border-radius: 18px;
      background: linear-gradient(135deg, #4338ca, #312e81);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      box-shadow: 0 10px 30px -8px rgba(49, 46, 129, 0.5);
    }

    .form-icon mat-icon {
      color: white;
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .form-header h2 {
      font-size: 22px;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 6px 0;
      letter-spacing: -0.4px;
    }

    .form-header p {
      font-size: 13px;
      color: #94a3b8;
      margin: 0;
    }

    .form {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .field { display: flex; flex-direction: column; gap: 8px; }

    .field-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .field label {
      font-size: 12px;
      font-weight: 700;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }

    .field-hint {
      font-size: 10px;
      color: #94a3b8;
      font-weight: 500;
    }

    .input-wrap {
      display: flex;
      align-items: center;
      background: #f8fafc;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      padding: 0 12px;
      height: 52px;
      transition: all 0.2s;
    }

    .input-wrap.focused {
      background: white;
      border-color: #4338ca;
      box-shadow: 0 0 0 4px rgba(67, 56, 202, 0.1);
    }

    .input-icon {
      color: #94a3b8;
      font-size: 20px;
      width: 20px;
      height: 20px;
      margin-right: 10px;
    }

    .input-wrap.focused .input-icon {
      color: #4338ca;
    }

    .input-wrap input {
      flex: 1;
      border: none;
      background: transparent;
      outline: none;
      font-size: 14px;
      font-family: inherit;
      color: #0f172a;
      font-weight: 500;
    }

    .input-wrap input::placeholder {
      color: #cbd5e1;
      font-weight: 400;
    }

    .eye-btn {
      background: none;
      border: none;
      cursor: pointer;
      color: #94a3b8;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px;
    }

    .eye-btn:hover { color: #4338ca; }

    .eye-btn mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .alert {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 14px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 600;
      animation: shake 0.4s ease-in-out;
    }

    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-6px); }
      75% { transform: translateX(6px); }
    }

    .alert.error {
      background: #fef2f2;
      color: #991b1b;
      border: 1px solid #fecaca;
    }

    .alert mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }

    .submit-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      height: 52px;
      border: none;
      border-radius: 12px;
      background: linear-gradient(135deg, #4338ca, #312e81);
      color: white;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.25s;
      box-shadow: 0 10px 30px -10px rgba(67, 56, 202, 0.6);
      letter-spacing: 0.3px;
      font-family: inherit;
    }

    .submit-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 16px 40px -10px rgba(67, 56, 202, 0.7);
    }

    .submit-btn:active:not(:disabled) {
      transform: translateY(0);
    }

    .submit-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .submit-btn mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      transition: transform 0.2s;
    }

    .submit-btn:hover mat-icon {
      transform: translateX(3px);
    }

    .btn-spinner ::ng-deep circle {
      stroke: white !important;
    }

    .demo-hint {
      background: linear-gradient(135deg, #eef2ff, #e0e7ff);
      border: 1px dashed #a5b4fc;
      border-radius: 12px;
      padding: 14px 16px;
      margin-top: 4px;
    }

    .demo-label {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 10px;
      font-weight: 700;
      color: #4338ca;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 10px;
    }

    .demo-label mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .demo-creds {
      display: flex;
      gap: 12px;
    }

    .cred {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .cred-label {
      font-size: 9px;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      font-weight: 600;
    }

    .cred code {
      background: white;
      padding: 5px 8px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      color: #312e81;
      font-family: 'SF Mono', Monaco, monospace;
      border: 1px solid #c7d2fe;
    }

    .form-footer {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-size: 11px;
      color: #94a3b8;
      margin-top: 28px;
      padding-top: 20px;
      border-top: 1px solid #f1f5f9;
    }

    .form-footer mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
      color: #10b981;
    }

    /* === Responsive === */
    @media (max-width: 1100px) {
      .hero-title { font-size: 38px; }
      .left-panel { padding: 40px; }
    }

    @media (max-width: 900px) {
      .left-panel { display: none; }
      .right-panel { flex: 1; }
    }

    @media (max-width: 500px) {
      .form-wrap {
        padding: 32px 24px 28px;
        border-radius: 20px;
      }
      .demo-creds { flex-direction: column; gap: 8px; }
    }
  `],
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  phoneNumber = '';
  password = '';
  showPassword = false;
  focus: 'phone' | 'pwd' | null = null;
  loading = signal(false);
  error = signal<string | null>(null);

  submit(): void {
    if (!this.phoneNumber || !this.password) return;

    this.loading.set(true);
    this.error.set(null);

    this.auth.login(this.phoneNumber, this.password).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        const msg =
          err?.error?.message ||
          err?.message ||
          'Identifiants incorrects ou accès refusé';
        this.error.set(msg);
      },
    });
  }
}
