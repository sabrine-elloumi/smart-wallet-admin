import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from '../core/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  badge?: string;
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
  ],
  template: `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="logo">
            <mat-icon>account_balance_wallet</mat-icon>
          </div>
          <div class="brand-text">
            <div class="brand-title">Smart Finance</div>
            <div class="brand-subtitle">Admin Panel</div>
          </div>
        </div>

        <div class="section-label">Principal</div>
        <nav class="nav">
          <a
            *ngFor="let item of items"
            [routerLink]="item.route"
            routerLinkActive="active"
            class="nav-link">
            <div class="nav-icon">
              <mat-icon>{{ item.icon }}</mat-icon>
            </div>
            <span class="nav-label">{{ item.label }}</span>
            <span class="nav-badge" *ngIf="item.badge">{{ item.badge }}</span>
            <span class="nav-indicator"></span>
          </a>
        </nav>

        <div class="section-label">Compte</div>
        <button class="nav-link logout" (click)="logout()">
          <div class="nav-icon">
            <mat-icon>logout</mat-icon>
          </div>
          <span class="nav-label">Déconnexion</span>
        </button>

        <div class="sidebar-footer">
          <div class="user-card">
            <div class="avatar">{{ initials }}</div>
            <div class="user-info">
              <div class="user-name">{{ user()?.firstName }} {{ user()?.lastName }}</div>
              <div class="user-role">
                <span class="role-dot"></span>
                Administrateur
              </div>
            </div>
          </div>
          <div class="version">v1.0 · Challenge 8 Excellia</div>
        </div>
      </aside>

      <main class="main">
        <header class="topbar">
          <div class="topbar-left">
            <div class="breadcrumb">
              <mat-icon>home</mat-icon>
              <span class="sep">/</span>
              <span class="current">Tableau de bord</span>
            </div>
          </div>

          <div class="topbar-right">
            <button class="icon-btn" title="Notifications">
              <mat-icon>notifications_none</mat-icon>
              <span class="dot"></span>
            </button>

            <div class="divider"></div>

            <button mat-button [matMenuTriggerFor]="userMenu" class="user-btn">
              <div class="avatar-sm">{{ initials }}</div>
              <div class="user-meta">
                <div class="user-name">{{ user()?.firstName }}</div>
                <div class="user-role">Admin</div>
              </div>
              <mat-icon class="chevron">expand_more</mat-icon>
            </button>

            <mat-menu #userMenu="matMenu" xPosition="before">
              <button mat-menu-item (click)="logout()">
                <mat-icon style="color:#ef4444">logout</mat-icon>
                <span>Déconnexion</span>
              </button>
            </mat-menu>
          </div>
        </header>

        <div class="page-content">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .shell {
      display: flex;
      height: 100vh;
      background: var(--bg);
    }

    .sidebar {
      width: 260px;
      flex-shrink: 0;
      background: linear-gradient(180deg, #312e81 0%, #1e1b4b 100%);
      color: white;
      display: flex;
      flex-direction: column;
      padding: 24px 16px 16px;
      position: relative;
      overflow: hidden;
    }

    .sidebar::before {
      content: '';
      position: absolute;
      width: 300px;
      height: 300px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(245, 158, 11, 0.08), transparent 70%);
      top: -150px;
      right: -150px;
      pointer-events: none;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 8px 24px;
      margin-bottom: 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      position: relative;
      z-index: 1;
    }

    .logo {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: linear-gradient(135deg, #f59e0b, #d97706);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
    }

    .logo mat-icon {
      color: white;
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .brand-text { line-height: 1.2; }

    .brand-title {
      font-size: 15px;
      font-weight: 800;
      color: white;
      letter-spacing: -0.2px;
    }

    .brand-subtitle {
      font-size: 10px;
      color: rgba(255, 255, 255, 0.55);
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin-top: 2px;
    }

    .section-label {
      font-size: 10px;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.4);
      text-transform: uppercase;
      letter-spacing: 0.8px;
      padding: 0 12px 8px;
      position: relative;
      z-index: 1;
    }

    .nav {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-bottom: 24px;
      position: relative;
      z-index: 1;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 11px 12px;
      border-radius: 10px;
      color: rgba(255, 255, 255, 0.75);
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
      position: relative;
      border: none;
      background: transparent;
      cursor: pointer;
      width: 100%;
      text-align: left;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      font-family: inherit;
    }

    .nav-link:hover {
      background: rgba(255, 255, 255, 0.06);
      color: white;
    }

    .nav-link:hover .nav-icon {
      background: rgba(255, 255, 255, 0.1);
    }

    .nav-link.active {
      background: linear-gradient(90deg, rgba(245, 158, 11, 0.18), rgba(245, 158, 11, 0.05));
      color: white;
    }

    .nav-link.active .nav-icon {
      background: linear-gradient(135deg, #f59e0b, #d97706);
      color: white;
      box-shadow: 0 4px 10px rgba(245, 158, 11, 0.35);
    }

    .nav-link.active .nav-indicator {
      opacity: 1;
    }

    .nav-icon {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      background: rgba(255, 255, 255, 0.05);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
      flex-shrink: 0;
    }

    .nav-icon mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .nav-label {
      flex: 1;
    }

    .nav-badge {
      background: #f59e0b;
      color: white;
      font-size: 10px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 10px;
    }

    .nav-indicator {
      position: absolute;
      right: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 3px;
      height: 20px;
      background: #f59e0b;
      border-radius: 3px 0 0 3px;
      opacity: 0;
      transition: opacity 0.2s;
    }

    .nav-link.logout {
      color: rgba(255, 255, 255, 0.7);
      margin-bottom: 0;
    }

    .nav-link.logout:hover {
      background: rgba(239, 68, 68, 0.15);
      color: #fca5a5;
    }

    .nav-link.logout:hover .nav-icon {
      background: rgba(239, 68, 68, 0.2);
      color: #fca5a5;
    }

    .sidebar-footer {
      margin-top: auto;
      padding-top: 16px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      position: relative;
      z-index: 1;
    }

    .user-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 12px;
      margin-bottom: 12px;
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .avatar {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: linear-gradient(135deg, #4338ca, #6366f1);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 13px;
      color: white;
      flex-shrink: 0;
    }

    .user-info { flex: 1; min-width: 0; }

    .user-info .user-name {
      font-size: 12px;
      font-weight: 700;
      color: white;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .user-info .user-role {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 10px;
      color: rgba(255, 255, 255, 0.55);
      margin-top: 2px;
    }

    .role-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
    }

    .version {
      font-size: 9px;
      color: rgba(255, 255, 255, 0.35);
      text-align: center;
      letter-spacing: 0.3px;
    }

    .main {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .topbar {
      height: 68px;
      background: white;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 28px;
      flex-shrink: 0;
    }

    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      color: var(--text-muted);
    }

    .breadcrumb mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .breadcrumb .sep { color: var(--text-muted); }

    .breadcrumb .current {
      color: var(--text);
      font-weight: 700;
    }

    .topbar-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .icon-btn {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-secondary);
      position: relative;
      transition: all 0.15s;
    }

    .icon-btn:hover {
      background: #f8fafc;
      color: var(--primary);
      border-color: var(--primary-light);
    }

    .icon-btn .dot {
      position: absolute;
      top: 9px;
      right: 9px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #ef4444;
      border: 2px solid white;
    }

    .divider {
      width: 1px;
      height: 28px;
      background: var(--border);
    }

    .user-btn {
      display: flex !important;
      align-items: center;
      gap: 10px;
      padding: 4px 12px 4px 4px !important;
      height: 44px !important;
      border-radius: 10px !important;
    }

    .avatar-sm {
      width: 36px;
      height: 36px;
      border-radius: 9px;
      background: linear-gradient(135deg, #4338ca, #312e81);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 12px;
    }

    .user-meta { text-align: left; line-height: 1.2; }

    .user-meta .user-name {
      font-size: 13px;
      font-weight: 700;
      color: var(--text);
    }

    .user-meta .user-role {
      font-size: 10px;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .chevron {
      color: var(--text-muted);
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .page-content {
      flex: 1;
      overflow-y: auto;
      padding: 28px 32px;
    }
  `],
})
export class LayoutComponent {
  private auth = inject(AuthService);

  user = this.auth.user;
  pageTitle = '';

  items: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Utilisateurs', icon: 'group', route: '/users' },
    { label: 'Catégories', icon: 'category', route: '/categories' },
    { label: 'Logs d\'audit', icon: 'history', route: '/audit' },
    { label: 'Monitoring IA', icon: 'smart_toy', route: '/ai' },
    { label: 'Analyse 45k transactions', icon: 'analytics', route: '/historical' },
  ];

  get initials(): string {
    const u = this.user();
    if (!u) return '?';
    const f = (u.firstName || '').charAt(0);
    const l = (u.lastName || '').charAt(0);
    return (f + l).toUpperCase() || u.phoneNumber.slice(-2);
  }

  logout(): void {
    this.auth.logout();
  }
}
