import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { ApiService } from '../../core/api.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { UserDetailComponent } from './user-detail.component';

interface UserDto {
  id: string;
  phoneNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  active: boolean;
  createdAt: string;
  profileType?: string;  // Premium, Gros dépensier actif, Client régulier, Client occasionnel
}

interface Page<T> {
  content: T[];
  totalElements: number;
  number: number;
  size: number;
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatChipsModule,
  ],
  template: `
    <div class="page">
      <div class="header">
        <div>
          <h1 class="page-title">Utilisateurs</h1>
          <p class="page-subtitle">Gérer les comptes utilisateurs de la plateforme</p>
        </div>
        <div class="count-badge">
          <mat-icon>group</mat-icon>
          <span>{{ total() }} au total</span>
        </div>
      </div>

      <div class="card table-card">
        <div class="table-toolbar">
          <mat-form-field appearance="outline" class="search">
            <mat-label>Rechercher</mat-label>
            <input
              matInput
              type="text"
              [(ngModel)]="search"
              (input)="applyFilter()"
              placeholder="Nom, prénom, téléphone, email, profil..." />
            <mat-icon matPrefix>search</mat-icon>
          </mat-form-field>

          <button mat-stroked-button (click)="reload()">
            <mat-icon>refresh</mat-icon>
            Actualiser
          </button>
        </div>

        @if (loading()) {
          <div class="loading"><mat-spinner diameter="30"></mat-spinner></div>
        } @else {
          <table mat-table [dataSource]="dataSource" class="users-table">
            <ng-container matColumnDef="user">
              <th mat-header-cell *matHeaderCellDef>Utilisateur</th>
              <td mat-cell *matCellDef="let u">
                <div class="user-cell">
                  <div class="avatar">{{ initials(u) }}</div>
                  <div>
                    <div class="name">{{ u.firstName }} {{ u.lastName }}</div>
                    <div class="phone">{{ u.phoneNumber }}</div>
                  </div>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef>Email</th>
              <td mat-cell *matCellDef="let u">{{ u.email || '—' }}</td>
            </ng-container>

            <ng-container matColumnDef="profileType">
              <th mat-header-cell *matHeaderCellDef>Type client</th>
              <td mat-cell *matCellDef="let u">
                <span class="profile-badge" [class]="getProfileClass(u.profileType)">
                  {{ getProfileLabel(u.profileType) }}
                </span>
              </td>
            </ng-container>

            <ng-container matColumnDef="role">
              <th mat-header-cell *matHeaderCellDef>Rôle</th>
              <td mat-cell *matCellDef="let u">
                <span class="role" [class.admin]="u.role === 'ADMIN'">{{ u.role }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Statut</th>
              <td mat-cell *matCellDef="let u">
                <span class="status" [class.active]="u.active" [class.blocked]="!u.active">
                  <span class="dot"></span>
                  {{ u.active ? 'Actif' : 'Bloqué' }}
                </span>
              </td>
            </ng-container>

            <ng-container matColumnDef="createdAt">
              <th mat-header-cell *matHeaderCellDef>Inscrit le</th>
              <td mat-cell *matCellDef="let u">{{ formatDate(u.createdAt) }}</td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="actions-col">Actions</th>
              <td mat-cell *matCellDef="let u" class="actions-col">
                <button mat-icon-button [matMenuTriggerFor]="menu">
                  <mat-icon>more_vert</mat-icon>
                </button>
                <mat-menu #menu="matMenu">
                  @if (u.active) {
                    <button mat-menu-item (click)="block(u)">
                      <mat-icon style="color:#f59e0b">block</mat-icon>
                      <span>Bloquer</span>
                    </button>
                  } @else {
                    <button mat-menu-item (click)="unblock(u)">
                      <mat-icon style="color:#10b981">check_circle</mat-icon>
                      <span>Débloquer</span>
                    </button>
                  }
                  <button mat-menu-item (click)="remove(u)" [disabled]="u.role === 'ADMIN'">
                    <mat-icon style="color:#ef4444">delete</mat-icon>
                    <span>Supprimer</span>
                  </button>
                </mat-menu>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr
              mat-row
              *matRowDef="let row; columns: columns"
              class="clickable"
              (click)="openDetail(row, $event)"></tr>
          </table>

          <mat-paginator
            [length]="total()"
            [pageSize]="pageSize"
            [pageSizeOptions]="[10, 20, 50]"
            [pageIndex]="pageIndex"
            (page)="onPage($event)">
          </mat-paginator>
        }
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 1400px; }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
    }

    .count-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #e0e7ff;
      color: #4338ca;
      padding: 8px 14px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 700;
    }

    .count-badge mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .table-card { padding: 0; overflow: hidden; }

    .table-toolbar {
      display: flex;
      gap: 12px;
      padding: 18px 20px;
      border-bottom: 1px solid var(--border);
      align-items: center;
    }

    .search { flex: 1; max-width: 400px; }

    .loading {
      display: flex;
      justify-content: center;
      padding: 60px 0;
    }

    .users-table { width: 100%; }

    .user-cell {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 0;
    }

    .avatar {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: linear-gradient(135deg, #4338ca, #312e81);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 12px;
    }

    .name { font-weight: 700; color: var(--text); font-size: 13px; }
    .phone { font-size: 11px; color: var(--text-muted); font-family: monospace; }

    .profile-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      text-align: center;
    }
    .profile-badge.premium { background: #fef3c7; color: #d97706; }
    .profile-badge.gros { background: #fee2e2; color: #dc2626; }
    .profile-badge.regulier { background: #d1fae5; color: #059669; }
    .profile-badge.occasionnel { background: #e0e7ff; color: #4338ca; }
    .profile-badge.default { background: #f1f5f9; color: #64748b; }

    .role {
      font-size: 11px;
      font-weight: 700;
      background: #f1f5f9;
      color: var(--text-secondary);
      padding: 3px 10px;
      border-radius: 6px;
      text-transform: uppercase;
    }

    .role.admin {
      background: #fef3c7;
      color: #d97706;
    }

    .status {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 20px;
    }

    .status.active {
      background: #d1fae5;
      color: #065f46;
    }

    .status.blocked {
      background: #fee2e2;
      color: #991b1b;
    }

    .status .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
    }

    .actions-col { width: 60px; text-align: center; }

    tr.clickable { cursor: pointer; transition: background 0.15s; }
    tr.clickable:hover { background: #f8fafc; }
  `],
})
export class UsersComponent implements OnInit {
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  columns = ['user', 'email', 'profileType', 'role', 'status', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<UserDto>([]);
  loading = signal(true);
  total = signal(0);
  pageSize = 20;
  pageIndex = 0;
  search = '';
  private allRows: UserDto[] = [];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api
      .get<Page<UserDto>>('/admin/users', { page: this.pageIndex, size: this.pageSize })
      .subscribe({
        next: (page) => {
          this.allRows = page.content;
          this.dataSource.data = this.allRows;
          this.total.set(page.totalElements);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  reload(): void {
    this.search = '';
    this.pageIndex = 0;
    this.load();
  }

  onPage(e: PageEvent): void {
    this.pageIndex = e.pageIndex;
    this.pageSize = e.pageSize;
    this.load();
  }

  applyFilter(): void {
    const q = this.search.toLowerCase().trim();
    if (!q) {
      this.dataSource.data = this.allRows;
      return;
    }
    this.dataSource.data = this.allRows.filter((u) =>
      [u.firstName, u.lastName, u.phoneNumber, u.email, u.profileType]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(q))
    );
  }

  initials(u: UserDto): string {
    return ((u.firstName?.charAt(0) || '') + (u.lastName?.charAt(0) || '')).toUpperCase() || '?';
  }

  formatDate(d: string): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  getProfileClass(profile?: string): string {
    switch (profile) {
      case 'Premium': return 'premium';
      case 'Gros dépensier actif': return 'gros';
      case 'Client régulier': return 'regulier';
      case 'Client occasionnel': return 'occasionnel';
      default: return 'default';
    }
  }

  getProfileLabel(profile?: string): string {
    switch (profile) {
      case 'Premium': return '⭐ Premium';
      case 'Gros dépensier actif': return '💰 Gros dépensier';
      case 'Client régulier': return '📊 Client régulier';
      case 'Client occasionnel': return '🔄 Occasionnel';
      default: return '—';
    }
  }

  block(u: UserDto): void {
    this.confirm(`Bloquer ${u.firstName} ${u.lastName} ?`, 'Bloquer').subscribe((ok) => {
      if (!ok) return;
      this.api.put(`/admin/users/${u.id}/block`).subscribe({
        next: () => {
          this.snack.open('Utilisateur bloqué', 'OK', { duration: 2500 });
          this.load();
        },
        error: () => this.snack.open('Erreur', 'OK', { duration: 2500 }),
      });
    });
  }

  unblock(u: UserDto): void {
    this.api.put(`/admin/users/${u.id}/unblock`).subscribe({
      next: () => {
        this.snack.open('Utilisateur débloqué', 'OK', { duration: 2500 });
        this.load();
      },
      error: () => this.snack.open('Erreur', 'OK', { duration: 2500 }),
    });
  }

  openDetail(u: UserDto, event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target.closest('button') || target.closest('.mat-mdc-menu-trigger')) {
      return;
    }
    this.dialog.open(UserDetailComponent, {
      data: { userId: u.id },
      width: '640px',
      maxWidth: '90vw',
      panelClass: 'user-detail-dialog',
    });
  }

  remove(u: UserDto): void {
    this.confirm(
      `Supprimer définitivement ${u.firstName} ${u.lastName} et toutes ses données ?`,
      'Supprimer'
    ).subscribe((ok) => {
      if (!ok) return;
      this.api.delete(`/admin/users/${u.id}`).subscribe({
        next: () => {
          this.snack.open('Utilisateur supprimé', 'OK', { duration: 2500 });
          this.load();
        },
        error: () => this.snack.open('Erreur lors de la suppression', 'OK', { duration: 2500 }),
      });
    });
  }

  private confirm(message: string, action: string) {
    return this.dialog
      .open(ConfirmDialogComponent, { data: { message, action }, width: '420px' })
      .afterClosed();
  }
}