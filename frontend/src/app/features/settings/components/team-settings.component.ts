import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthStore } from '../../../core/stores/auth.store';
import { PhModalComponent } from '../../../shared/components/ui/ph-modal/ph-modal.component';
import { PhAlertComponent } from '../../../shared/components/ui/ph-alert/ph-alert.component';
import { PhToastService } from '../../../shared/components/ui/ph-toast/ph-toast.component';

type TeamRole = 'admin' | 'manager' | 'marketer';
type MemberStatus = 'active' | 'pending' | 'disabled';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  avatarUrl?: string;
  status: MemberStatus;
  lastActive?: string;
}

interface Invitation {
  email: string;
  sentAt: string;
}

interface InviteForm {
  email: string;
  role: TeamRole;
}

@Component({
  selector: 'app-team-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, PhModalComponent, PhAlertComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Error Alert -->
      @if (error()) {
        <ph-alert type="error" [title]="'Chyba'">
          <div class="flex items-center justify-between">
            <span>{{ error() }}</span>
            <button
              type="button"
              class="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg transition-colors"
              (click)="error.set(null)"
            >
              Zavrrit
            </button>
          </div>
        </ph-alert>
      }

      <!-- Header -->
      <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 class="text-lg font-semibold text-white">Clenove tymu</h2>
            <p class="text-secondary-400 text-sm mt-1">
              Spravujte pristupy a role clenu vaseho tymu
            </p>
          </div>
          <button
            type="button"
            (click)="showInviteModal.set(true)"
            class="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Pozvat clena
          </button>
        </div>
      </div>

      <!-- Team Members List -->
      <div class="bg-secondary-800 rounded-xl border border-secondary-700 overflow-hidden">
        @if (loading()) {
          <div class="p-8 text-center">
            <div class="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto"></div>
            <p class="text-secondary-400 mt-4">Nacitam tym...</p>
          </div>
        } @else if (members().length === 0) {
          <!-- Empty State -->
          <div class="p-12 text-center">
            <div class="w-16 h-16 bg-secondary-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <h3 class="text-white font-semibold text-lg mb-2">Zadni clenove tymu</h3>
            <p class="text-secondary-400 mb-6">
              Pozvete cleny vaseho tymu pro spolupraci na obsahu.
            </p>
            <button
              type="button"
              (click)="showInviteModal.set(true)"
              class="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
            >
              Pozvat prvniho clena
            </button>
          </div>
        } @else {
          <!-- Desktop Table -->
          <div class="hidden md:block overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="text-secondary-400 text-sm border-b border-secondary-700">
                  <th class="text-left py-4 px-6">Clen</th>
                  <th class="text-left py-4 px-6">Role</th>
                  <th class="text-left py-4 px-6">Status</th>
                  <th class="text-left py-4 px-6">Posledni aktivita</th>
                  <th class="text-right py-4 px-6">Akce</th>
                </tr>
              </thead>
              <tbody>
                @for (member of members(); track member.id) {
                  <tr class="border-b border-secondary-700/50 hover:bg-secondary-700/30 transition-colors">
                    <td class="py-4 px-6">
                      <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                          @if (member.avatarUrl) {
                            <img [src]="member.avatarUrl" [alt]="member.name" class="w-full h-full rounded-lg object-cover" />
                          } @else {
                            <span class="text-white font-bold text-sm">{{ getInitials(member.name) }}</span>
                          }
                        </div>
                        <div>
                          <p class="text-white font-medium">{{ member.name }}</p>
                          <p class="text-secondary-400 text-sm">{{ member.email }}</p>
                        </div>
                      </div>
                    </td>
                    <td class="py-4 px-6">
                      <select
                        [ngModel]="member.role"
                        (ngModelChange)="updateRole(member, $event)"
                        [disabled]="member.id === currentUserId()"
                        class="px-3 py-1.5 bg-secondary-700 border border-secondary-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      >
                        <option value="admin">Administrator</option>
                        <option value="manager">Manazer</option>
                        <option value="marketer">Marketer</option>
                      </select>
                    </td>
                    <td class="py-4 px-6">
                      <span class="px-2 py-1 rounded-full text-xs font-medium" [ngClass]="getStatusClasses(member.status)">
                        {{ getStatusLabel(member.status) }}
                      </span>
                    </td>
                    <td class="py-4 px-6 text-secondary-400 text-sm">
                      {{ member.lastActive ? formatDate(member.lastActive) : 'Nikdy' }}
                    </td>
                    <td class="py-4 px-6 text-right">
                      @if (member.id !== currentUserId()) {
                        <button
                          type="button"
                          (click)="openMemberActions(member)"
                          class="p-2 text-secondary-400 hover:text-white hover:bg-secondary-700 rounded-lg transition-colors"
                        >
                          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                          </svg>
                        </button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Mobile Cards -->
          <div class="md:hidden divide-y divide-secondary-700/50">
            @for (member of members(); track member.id) {
              <div class="p-4">
                <div class="flex items-start justify-between mb-3">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                      @if (member.avatarUrl) {
                        <img [src]="member.avatarUrl" [alt]="member.name" class="w-full h-full rounded-lg object-cover" />
                      } @else {
                        <span class="text-white font-bold text-sm">{{ getInitials(member.name) }}</span>
                      }
                    </div>
                    <div>
                      <p class="text-white font-medium">{{ member.name }}</p>
                      <p class="text-secondary-400 text-sm">{{ member.email }}</p>
                    </div>
                  </div>
                  @if (member.id !== currentUserId()) {
                    <button
                      type="button"
                      (click)="openMemberActions(member)"
                      class="p-2 text-secondary-400 hover:text-white"
                    >
                      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                      </svg>
                    </button>
                  }
                </div>
                <div class="flex items-center justify-between">
                  <span class="px-2 py-1 rounded-full text-xs font-medium" [ngClass]="getStatusClasses(member.status)">
                    {{ getStatusLabel(member.status) }}
                  </span>
                  <span class="text-secondary-400 text-sm">{{ getRoleLabel(member.role) }}</span>
                </div>
              </div>
            }
          </div>
        }
      </div>

      <!-- Pending Invitations -->
      @if (pendingInvitations().length > 0) {
        <div class="bg-secondary-800 rounded-xl border border-secondary-700 p-6">
          <h3 class="text-white font-semibold mb-4">Cekajici pozvanky</h3>
          <div class="space-y-3">
            @for (invitation of pendingInvitations(); track invitation.email) {
              <div class="flex items-center justify-between p-4 bg-secondary-700/50 rounded-lg">
                <div>
                  <p class="text-white">{{ invitation.email }}</p>
                  <p class="text-secondary-400 text-sm">Odeslano {{ formatDate(invitation.sentAt) }}</p>
                </div>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    (click)="resendInvitation(invitation.email)"
                    [disabled]="resendingInvite() === invitation.email"
                    class="px-3 py-1 text-primary-400 hover:text-primary-300 text-sm disabled:opacity-50"
                  >
                    @if (resendingInvite() === invitation.email) {
                      Odesilam...
                    } @else {
                      Znovu odeslat
                    }
                  </button>
                  <button
                    type="button"
                    (click)="cancelInvitation(invitation.email)"
                    class="px-3 py-1 text-danger-400 hover:text-danger-300 text-sm"
                  >
                    Zrusit
                  </button>
                </div>
              </div>
            }
          </div>
        </div>
      }

      <!-- Invite Modal -->
      <ph-modal
        [isOpen]="showInviteModal()"
        title="Pozvat clena tymu"
        size="md"
        [showFooter]="true"
        (closeEvent)="closeInviteModal()"
      >
        <div class="space-y-4">
          <div>
            <label for="inviteEmail" class="block text-slate-400 text-sm mb-2">Email</label>
            <input
              type="email"
              [(ngModel)]="inviteForm.email"
              id="inviteEmail"
              placeholder="jan.novak@firma.cz"
              class="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
              [class.border-red-500]="inviteError()"
            />
            @if (inviteError()) {
              <p class="mt-1 text-sm text-red-400">{{ inviteError() }}</p>
            }
          </div>
          <div>
            <label for="inviteRole" class="block text-slate-400 text-sm mb-2">Role</label>
            <select
              [(ngModel)]="inviteForm.role"
              id="inviteRole"
              class="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            >
              <option value="marketer">Marketer</option>
              <option value="manager">Manazer</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
          <div class="bg-slate-700/50 rounded-lg p-4">
            <h4 class="text-white font-medium mb-2">Opravneni role</h4>
            <ul class="text-slate-400 text-sm space-y-1">
              @switch (inviteForm.role) {
                @case ('marketer') {
                  <li>- Zobrazeni a editace prirazeneho obsahu</li>
                  <li>- Schvalovani a zamitani obsahu</li>
                  <li>- Zadny pristup k nastaveni</li>
                }
                @case ('manager') {
                  <li>- Vsechna opravneni marketera</li>
                  <li>- Sprava person a temat</li>
                  <li>- Pristup k tymovym nastavenim</li>
                }
                @case ('admin') {
                  <li>- Plny pristup ke vsem funkcim</li>
                  <li>- Sprava clenu tymu</li>
                  <li>- Pristup k fakturaci</li>
                }
              }
            </ul>
          </div>
        </div>
        <div footer class="flex gap-3">
          <button
            type="button"
            (click)="closeInviteModal()"
            class="px-4 py-2 text-slate-400 hover:text-white transition-colors"
          >
            Zrusit
          </button>
          <button
            type="button"
            (click)="sendInvitation()"
            [disabled]="!inviteForm.email || sendingInvite()"
            class="px-6 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            @if (sendingInvite()) {
              <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Odesilam...</span>
            } @else {
              <span>Odeslat pozvanku</span>
            }
          </button>
        </div>
      </ph-modal>

      <!-- Member Actions Modal -->
      <ph-modal
        [isOpen]="!!selectedMember()"
        [title]="selectedMember()?.name || ''"
        size="sm"
        (closeEvent)="selectedMember.set(null)"
      >
        @if (selectedMember(); as member) {
          <p class="text-slate-400 text-sm mb-4">{{ member.email }}</p>
          <div class="space-y-2">
            @if (member.status === 'active') {
              <button
                type="button"
                (click)="deactivateMember(member)"
                class="w-full px-4 py-3 text-left text-warning-400 hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-3"
              >
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
                Deaktivovat ucet
              </button>
            } @else {
              <button
                type="button"
                (click)="activateMember(member)"
                class="w-full px-4 py-3 text-left text-success-400 hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-3"
              >
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Aktivovat ucet
              </button>
            }
            <button
              type="button"
              (click)="confirmRemoveMember(member)"
              class="w-full px-4 py-3 text-left text-danger-400 hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-3"
            >
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Odebrat z tymu
            </button>
          </div>
        }
      </ph-modal>

      <!-- Remove Confirmation Modal -->
      <ph-modal
        [isOpen]="showRemoveConfirm()"
        title="Odebrat clena"
        size="sm"
        [showFooter]="true"
        (closeEvent)="showRemoveConfirm.set(false)"
      >
        @if (memberToRemove(); as member) {
          <p class="text-slate-300">
            Opravdu chcete odebrat <strong class="text-white">{{ member.name }}</strong> z tymu?
          </p>
          <p class="text-slate-400 text-sm mt-2">
            Tento uzivatel ztrati pristup ke vsem projektum a datum.
          </p>
        }
        <div footer class="flex gap-3">
          <button
            type="button"
            (click)="showRemoveConfirm.set(false)"
            class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
          >
            Zrusit
          </button>
          <button
            type="button"
            (click)="removeMember()"
            [disabled]="removingMember()"
            class="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg transition-colors"
          >
            @if (removingMember()) {
              Odstranuji...
            } @else {
              Odebrat
            }
          </button>
        </div>
      </ph-modal>
    </div>
  `,
})
export class TeamSettingsComponent implements OnInit {
  private authStore = inject(AuthStore);
  private toastService = inject(PhToastService);

  loading = signal(true);
  members = signal<TeamMember[]>([]);
  pendingInvitations = signal<Invitation[]>([]);
  currentUserId = signal<string>('');

  showInviteModal = signal(false);
  sendingInvite = signal(false);
  resendingInvite = signal<string | null>(null);
  selectedMember = signal<TeamMember | null>(null);
  showRemoveConfirm = signal(false);
  memberToRemove = signal<TeamMember | null>(null);
  removingMember = signal(false);

  error = signal<string | null>(null);
  inviteError = signal<string | null>(null);

  inviteForm: InviteForm = {
    email: '',
    role: 'marketer',
  };

  ngOnInit(): void {
    this.currentUserId.set(this.authStore.user()?.id || '');
    this.loadTeam();
  }

  private async loadTeam(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      // Mock data for demo
      await new Promise((resolve) => setTimeout(resolve, 500));

      this.members.set([
        {
          id: '1',
          name: 'Jan Novak',
          email: 'jan.novak@firma.cz',
          role: 'admin',
          status: 'active',
          lastActive: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'Marie Svobodova',
          email: 'marie.svobodova@firma.cz',
          role: 'manager',
          status: 'active',
          lastActive: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '3',
          name: 'Petr Dvorak',
          email: 'petr.dvorak@firma.cz',
          role: 'marketer',
          status: 'active',
          lastActive: new Date(Date.now() - 172800000).toISOString(),
        },
      ]);

      this.pendingInvitations.set([
        { email: 'novy.clen@firma.cz', sentAt: new Date(Date.now() - 86400000).toISOString() },
      ]);
    } catch {
      this.error.set('Nepodarilo se nacist tym. Zkuste to znovu.');
    } finally {
      this.loading.set(false);
    }
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getStatusClasses(status: MemberStatus): string {
    const classes: Record<MemberStatus, string> = {
      active: 'bg-success-600/20 text-success-400',
      pending: 'bg-warning-600/20 text-warning-400',
      disabled: 'bg-secondary-600/50 text-secondary-400',
    };
    return classes[status];
  }

  getStatusLabel(status: MemberStatus): string {
    const labels: Record<MemberStatus, string> = {
      active: 'Aktivni',
      pending: 'Cekajici',
      disabled: 'Neaktivni',
    };
    return labels[status];
  }

  getRoleLabel(role: TeamRole): string {
    const labels: Record<TeamRole, string> = {
      admin: 'Administrator',
      manager: 'Manazer',
      marketer: 'Marketer',
    };
    return labels[role];
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / 86400000);

    if (days === 0) return 'Dnes';
    if (days === 1) return 'Vcera';
    if (days < 7) return `Pred ${days} dny`;

    return date.toLocaleDateString('cs-CZ', {
      day: 'numeric',
      month: 'short',
    });
  }

  async updateRole(member: TeamMember, role: TeamRole): Promise<void> {
    try {
      // API call would go here
      const updatedMembers = this.members().map((m) =>
        m.id === member.id ? { ...m, role } : m
      );
      this.members.set(updatedMembers);
      this.toastService.success(`Role pro ${member.name} byla zmenena`);
    } catch {
      this.toastService.error('Nepodarilo se zmenit roli');
    }
  }

  closeInviteModal(): void {
    this.showInviteModal.set(false);
    this.inviteForm = { email: '', role: 'marketer' };
    this.inviteError.set(null);
  }

  async sendInvitation(): Promise<void> {
    if (!this.inviteForm.email) return;

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.inviteForm.email)) {
      this.inviteError.set('Neplatny format emailu');
      return;
    }

    // Check if already invited
    if (this.pendingInvitations().some((i) => i.email === this.inviteForm.email)) {
      this.inviteError.set('Tento email uz byl pozvan');
      return;
    }

    // Check if already a member
    if (this.members().some((m) => m.email === this.inviteForm.email)) {
      this.inviteError.set('Tento uzivatel uz je clenem tymu');
      return;
    }

    this.sendingInvite.set(true);
    this.inviteError.set(null);

    try {
      // API call would go here
      await new Promise((resolve) => setTimeout(resolve, 1000));

      this.pendingInvitations.update((invites) => [
        ...invites,
        { email: this.inviteForm.email, sentAt: new Date().toISOString() },
      ]);

      this.toastService.success(`Pozvanka byla odeslana na ${this.inviteForm.email}`);
      this.closeInviteModal();
    } catch {
      this.inviteError.set('Nepodarilo se odeslat pozvanku. Zkuste to znovu.');
    } finally {
      this.sendingInvite.set(false);
    }
  }

  async resendInvitation(email: string): Promise<void> {
    this.resendingInvite.set(email);

    try {
      // API call would go here
      await new Promise((resolve) => setTimeout(resolve, 1000));
      this.toastService.success(`Pozvanka byla znovu odeslana na ${email}`);
    } catch {
      this.toastService.error('Nepodarilo se znovu odeslat pozvanku');
    } finally {
      this.resendingInvite.set(null);
    }
  }

  cancelInvitation(email: string): void {
    this.pendingInvitations.update((invites) =>
      invites.filter((i) => i.email !== email)
    );
    this.toastService.info('Pozvanka byla zrusena');
  }

  openMemberActions(member: TeamMember): void {
    this.selectedMember.set(member);
  }

  async activateMember(member: TeamMember): Promise<void> {
    const updatedMembers = this.members().map((m) =>
      m.id === member.id ? { ...m, status: 'active' as const } : m
    );
    this.members.set(updatedMembers);
    this.selectedMember.set(null);
    this.toastService.success(`Ucet pro ${member.name} byl aktivovan`);
  }

  async deactivateMember(member: TeamMember): Promise<void> {
    const updatedMembers = this.members().map((m) =>
      m.id === member.id ? { ...m, status: 'disabled' as const } : m
    );
    this.members.set(updatedMembers);
    this.selectedMember.set(null);
    this.toastService.warning(`Ucet pro ${member.name} byl deaktivovan`);
  }

  confirmRemoveMember(member: TeamMember): void {
    this.memberToRemove.set(member);
    this.selectedMember.set(null);
    this.showRemoveConfirm.set(true);
  }

  async removeMember(): Promise<void> {
    const member = this.memberToRemove();
    if (!member) return;

    this.removingMember.set(true);

    try {
      // API call would go here
      await new Promise((resolve) => setTimeout(resolve, 1000));

      this.members.update((members) => members.filter((m) => m.id !== member.id));
      this.showRemoveConfirm.set(false);
      this.memberToRemove.set(null);
      this.toastService.success(`${member.name} byl odebran z tymu`);
    } catch {
      this.toastService.error('Nepodarilo se odebrat clena');
    } finally {
      this.removingMember.set(false);
    }
  }
}
