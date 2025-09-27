import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgGridModule } from 'ag-grid-angular';
import { ColDef, GridOptions, GridApi, ICellRendererParams } from 'ag-grid-community';
import { Router } from '@angular/router';

import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { UserPreviewComponent } from '../user-preview/user-preview.component';
import { UserPreview, UserRole, UserStatus } from '../user.types';

type ViewMode = 'cards' | 'table';

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  lastLogin: string;
  createdAt: string;
  updatedAt: string;

  // Optional fields used by the preview modal mapping
  mobile?: string;
  altMobile?: string;
  department?: string;
  location?: string;
  joiningDate?: string;
  permissionSet?: string;
  permissions?: string[];
}

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CommonModule, FormsModule, PageBreadcrumbComponent, AgGridModule, UserPreviewComponent],
  templateUrl: './users-list.component.html',
})
export class UsersListComponent implements OnInit {

  // Hide submit in the preview opened from here
  showSubmit = false;

  // ---------------- UI State ----------------
  view: ViewMode = 'cards';
  q = '';
  fStatus: '' | UserStatus = '';
  fRole: '' | UserRole = '';

  // Reusable preview modal state (shared component)
  showModalSignal = signal(false);
  modalUser: UserPreview | null = null;

  // ---------------- AG Grid ----------------
  gridApi!: GridApi<User>;
  selectedIds: Set<string> = new Set();

  // Source list
  users: User[] = [
    {
      id: 'U-001',
      name: 'Alice Johnson',
      email: 'alice@example.com',
      role: 'Admin',
      status: 'Active',
      lastLogin: '2025-09-14T08:15:00',
      createdAt: '2024-01-12T10:00:00',
      updatedAt: '2025-08-20T09:30:00',
      department: 'IT',
      location: 'HQ - 3F',
      joiningDate: '2023-05-21',
      permissionSet: 'Custom',
      permissions: ['Read', 'Write'],
    },
    {
      id: 'U-002',
      name: 'Bob Smith',
      email: 'bob@example.com',
      role: 'Editor',
      status: 'Active',
      lastLogin: '2025-09-13T18:40:00',
      createdAt: '2024-03-05T14:20:00',
      updatedAt: '2025-07-18T12:15:00',
      department: 'Content',
      location: 'Remote',
      joiningDate: '2024-03-10',
      permissionSet: 'Editor',
      permissions: ['Read'],
    },
    {
      id: 'U-003',
      name: 'Charlie Davis',
      email: 'charlie@example.com',
      role: 'Viewer',
      status: 'Inactive',
      lastLogin: '2025-09-10T12:00:00',
      createdAt: '2023-11-20T08:45:00',
      updatedAt: '2025-06-01T16:50:00',
      department: 'Ops',
      location: 'WH-B',
      joiningDate: '2022-10-01',
      permissionSet: 'Viewer',
      permissions: ['Read'],
    },
    {
      id: 'U-004',
      name: 'Diana Prince',
      email: 'diana@example.com',
      role: 'Editor',
      status: 'Active',
      lastLogin: '2025-09-14T10:30:00',
      createdAt: '2024-06-22T11:10:00',
      updatedAt: '2025-09-01T13:25:00',
      department: 'PR',
      location: 'HQ - 2F',
      joiningDate: '2024-07-01',
      permissionSet: 'Editor',
      permissions: ['Read', 'Write'],
    },
  ];

  /**
   * IMPORTANT:
   * Real filtered array (not a getter) so Angular change detection & async updates are reliable.
   */
  filtered: User[] = [];

  // AG Grid columns including Actions
  columnDefs: ColDef[] = [
    { field: 'id', headerName: 'User ID', sortable: true, checkboxSelection: true },
    { field: 'name', headerName: 'Name', sortable: true },
    { field: 'email', headerName: 'Email', sortable: true },
    { field: 'role', headerName: 'Role', sortable: true, cellClass: p => this.rolePillClass(p.value as UserRole) },
    { field: 'status', headerName: 'Status', sortable: true, cellClass: p => this.statusPillClass(p.value as UserStatus) },
    { field: 'lastLogin', headerName: 'Last Login', sortable: true, valueFormatter: p => new Date(p.value).toLocaleString() },
    { field: 'createdAt', headerName: 'Created At', sortable: true, valueFormatter: p => new Date(p.value).toLocaleString() },
    { field: 'updatedAt', headerName: 'Updated At', sortable: true, valueFormatter: p => new Date(p.value).toLocaleString() },
    {
      headerName: 'Actions',
      width: 120,
      cellRenderer: (params: ICellRendererParams<User>) => {
        const eDiv = document.createElement('div');
        eDiv.classList.add('flex', 'gap-1', 'justify-center');

        // Edit
        const editBtn = document.createElement('button');
        editBtn.className = 'bg-blue-500 text-white p-1 rounded hover:bg-blue-600';
        editBtn.title = 'Edit';
        editBtn.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M15.232 5.232l3.536 3.536M4 16v4h4l11-11-4-4L4 16z"/>
          </svg>`;
        editBtn.addEventListener('click', () => this.editUser(params.data!));
        eDiv.appendChild(editBtn);

        // Delete
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'bg-red-500 text-white p-1 rounded hover:bg-red-600';
        deleteBtn.title = 'Delete';
        deleteBtn.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"/>
          </svg>`;
        deleteBtn.addEventListener('click', () => this.deleteUser(params.data!));
        eDiv.appendChild(deleteBtn);

        // View
        const viewBtn = document.createElement('button');
        viewBtn.className = 'bg-green-500 text-white p-1 rounded hover:bg-green-600';
        viewBtn.title = 'View';
        viewBtn.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
          </svg>`;
        viewBtn.addEventListener('click', () => this.viewUser(params.data!));
        eDiv.appendChild(viewBtn);

        return eDiv;
      },
    },
  ];

  defaultColDef: ColDef = { flex: 1, minWidth: 120, sortable: true, resizable: true };

  gridOptions: GridOptions<User> = {
    rowData: [],
    columnDefs: this.columnDefs,
    rowSelection: 'multiple',
    defaultColDef: this.defaultColDef,
    animateRows: true,
    onGridReady: (params) => this.onGridReady(params),
    onSelectionChanged: () => this.updateSelectedIds(),
  };

  constructor(private router: Router) {}

  ngOnInit(): void {
    // Initial filtered assignment so cards/stats show immediately
    this.recomputeFiltered();
  }

  // ---------------- Filtering logic ----------------
  private recomputeFiltered(): void {
    const qLower = this.q.trim().toLowerCase();

    const next = this.users
      .filter(u => !this.fStatus || u.status === this.fStatus)
      .filter(u => !this.fRole || u.role === this.fRole)
      .filter(u =>
        !qLower ||
        u.id.toLowerCase().includes(qLower) ||
        u.name.toLowerCase().includes(qLower) ||
        u.email.toLowerCase().includes(qLower)
      );

    // Assign a NEW array reference to trigger change detection
    this.filtered = [...next];

    // Keep AG Grid in sync if already ready
    if (this.gridApi) {
      (this.gridApi as any).setRowData(this.filtered);
    }
  }

  get total(): number {
    return this.users.length;
  }

  // ---------------- View toggle ----------------
  setView(v: ViewMode) {
    this.view = v;
  }

  tabBtnClass(active: boolean) {
    return active ? 'btn btn-primary active' : 'btn btn-outline-primary';
  }

  // ---------------- AG Grid helpers ----------------
  onGridReady(params: any) {
    this.gridApi = params.api;
    (this.gridApi as any).setRowData(this.filtered);
  }

  private updateSelectedIds() {
    if (!this.gridApi) return;
    const selectedNodes = this.gridApi.getSelectedNodes();
    this.selectedIds = new Set(selectedNodes.map(n => n.data!.id));
  }

  onQuickFilterChanged() {
    // If you want AG Grid quick filter tied to 'q', keep this;
    // but we also recomputeFiltered to update cards/stats
    if (this.gridApi) {
      (this.gridApi as any).setQuickFilter(this.q.trim().toLowerCase());
    }
    this.recomputeFiltered();
  }

  onFilterChanged() {
    // Recompute filtered data for cards/stats and grid
    this.recomputeFiltered();
  }

  // ---------------- Tailwind pill helpers ----------------
  statusPillClass(status: UserStatus) {
    switch (status) {
      case 'Active':   return 'bg-green-500 text-white px-2 py-1 rounded-full';
      case 'Inactive': return 'bg-red-500 text-white px-2 py-1 rounded-full';
      default:         return '';
    }
  }

  rolePillClass(role: UserRole) {
    switch (role) {
      case 'Admin':   return 'bg-red-600 text-white px-2 py-1 rounded-full';
      case 'Editor':  return 'bg-blue-500 text-white px-2 py-1 rounded-full';
      case 'Viewer':  return 'bg-purple-500 text-white px-2 py-1 rounded-full';
      case 'Manager': return 'bg-orange-500 text-white px-2 py-1 rounded-full';
      case 'User':    return 'bg-green-600 text-white px-2 py-1 rounded-full';
      default:        return '';
    }
  }

  // ---------------- Actions ----------------
  editUser(user: User | UserPreview) {
    this.showSubmit = true;
    // Handle both shapes: User has id; UserPreview has employeeId
    const id = (user as User).id ?? (user as UserPreview).employeeId;
    if (!id) return;
    this.router.navigate(['/adduserform', id]);
  }

  deleteUser(user: User) {
    if (confirm(`Are you sure you want to delete ${user.name}?`)) {
      this.users = this.users.filter(u => u.id !== user.id);
      this.recomputeFiltered();
    }
  }

  viewUser(u: User) {
    // Hide the submit button inside preview opened from here
    this.showSubmit = false;

    this.modalUser = {
      fullName: u.name,
      email: u.email,
      mobile: u.mobile || '',
      altMobile: u.altMobile || '',
      employeeId: u.id,
      department: u.department || '',
      role: u.role,
      location: u.location,
      joiningDate: u.joiningDate || '',
      userStatus: u.status,
      selectedPermissions: u.permissions ?? [],
      permissionSet: u.permissionSet || '',
    } as UserPreview;

    // Open the modal (next tick avoids ExpressionChanged errors)
    setTimeout(() => this.showModalSignal.set(true));
  }

  closeModal() {
    this.showModalSignal.set(false);
    this.modalUser = null;
  }

  // ---------------- Stats (based on filtered) ----------------
  get totalUsers(): number {
    return this.filtered.length;
  }

  get activeUsers(): number {
    return this.filtered.filter(u => u.status === 'Active').length;
  }

  get inactiveUsers(): number {
    return this.filtered.filter(u => u.status === 'Inactive').length;
  }

  // Role breakdown within Active Users
 get roleStats(): { [role: string]: { total: number; active: number; inactive: number } } {
  const stats: { [role: string]: { total: number; active: number; inactive: number } } = {};

  this.filtered.forEach(u => {
    if (!stats[u.role]) {
      stats[u.role] = { total: 0, active: 0, inactive: 0 };
    }

    stats[u.role].total += 1;
    if (u.status === 'Active') {
      stats[u.role].active += 1;
    } else if (u.status === 'Inactive') {
      stats[u.role].inactive += 1;
    }
  });

  return stats;
}

}
