import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { ColDef, GridOptions } from 'ag-grid-community';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { AgGridModule } from 'ag-grid-angular';

interface Alert {
  id: number;
  title: string;
  description: string;
  severity: string;
  state: string;
  device: string;
  location: string;
  currentValueLabel: string;
  thresholdLabel: string;
  createdAt: Date;
}

@Component({
  selector: 'app-alerts-management',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, PageBreadcrumbComponent, AgGridModule],
  templateUrl: './alerts-management.component.html',
})
export class AlertsManagementComponent implements OnInit {

  alerts: Alert[] = []; // Original data
  filtered: Alert[] = []; // Filtered data for display

  q: string = '';
  fSeverity: string = '';
  fState: string = '';
  fLocation: string = '';

  view: 'cards' | 'table' = 'cards';
 rowData = [
    // your sample data
    { title: 'CPU High', severity: 'Critical', state: 'Active', device: 'Server1', location: 'Rack1', currentValueLabel: '95%', thresholdLabel: '90%', createdAt: new Date() },
    { title: 'Temp High', severity: 'Warning', state: 'Active', device: 'Sensor2', location: 'Rack2', currentValueLabel: '45°C', thresholdLabel: '40°C', createdAt: new Date() },
  ];
columnDefs: ColDef[] = [
    { field: 'title', headerName: 'Title', sortable: true, headerClass: 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-sm', cellClass: 'px-4 py-3 dark:bg-gray-900 dark:text-white/90' },
    { field: 'severity', headerName: 'Severity', sortable: true, headerClass: 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-sm', cellClass: 'px-4 py-3 dark:bg-gray-900 dark:text-white/90' },
    { field: 'state', headerName: 'State', sortable: true, headerClass: 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-sm', cellClass: 'px-4 py-3 dark:bg-gray-900 dark:text-white/90' },
    { field: 'device', headerName: 'Device', sortable: true, headerClass: 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-sm', cellClass: 'px-4 py-3 dark:bg-gray-900 dark:text-white/90' },
    { field: 'location', headerName: 'Location', sortable: true, headerClass: 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-sm', cellClass: 'px-4 py-3 dark:bg-gray-900 dark:text-white/90' },
    { field: 'currentValueLabel', headerName: 'Current Value', sortable: true, headerClass: 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-sm', cellClass: 'px-4 py-3 dark:bg-gray-900 dark:text-white/90' },
    { field: 'thresholdLabel', headerName: 'Threshold', sortable: true, headerClass: 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-sm', cellClass: 'px-4 py-3 dark:bg-gray-900 dark:text-white/90' },
    { field: 'createdAt', headerName: 'Created At', sortable: true, headerClass: 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-sm', cellClass: 'px-4 py-3 dark:bg-gray-900 dark:text-white/90' },
    {
      headerName: 'Actions',
      headerClass: 'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-sm',
      cellClass: 'px-4 py-3 dark:bg-gray-900 dark:text-white/90',
      cellRenderer: (params: any) => {
        return `
          <button class="rounded-lg border px-3 py-1.5 border-slate-200 bg-white hover:bg-slate-50
                         dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 btn-acknowledge">
            Acknowledge
          </button>
          <button class="rounded-lg border px-3 py-1.5 border-slate-200 bg-white hover:bg-slate-50
                         dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 btn-resolve">
            Resolve
          </button>
        `;
      }
    }
  ];

gridOptions: GridOptions = {
    defaultColDef: {
      resizable: true,
      sortable: true, // only sorting, no filters
      cellClass: 'px-4 py-3 text-sm',
    },
    rowHeight: 48,
    headerHeight: 48,
    getRowClass: params => 'hover:bg-slate-50/50 dark:hover:bg-slate-800/60 divide-y divide-slate-100 dark:divide-slate-700',
};

  constructor() {}

  ngOnInit(): void {
    this.loadAlerts();
  }

  loadAlerts() {
    // Sample data
    this.alerts = [
      {
        id: 1,
        title: 'CPU Overload',
        description: 'CPU usage crossed 90%',
        severity: 'Critical',
        state: 'Active',
        device: 'Server 1',
        location: 'New York',
        currentValueLabel: '95%',
        thresholdLabel: '90%',
        createdAt: new Date()
      },
      {
        id: 2,
        title: 'Disk Space Low',
        description: 'Disk space < 10%',
        severity: 'Warning',
        state: 'Acknowledged',
        device: 'Server 2',
        location: 'London',
        currentValueLabel: '8%',
        thresholdLabel: '10%',
        createdAt: new Date()
      }
    ];

    this.applyFilters();
  }

  // applyFilters() {
  //   this.filtered = this.alerts.filter(alert =>
  //     (this.q ? alert.title.toLowerCase().includes(this.q.toLowerCase()) || alert.description.toLowerCase().includes(this.q.toLowerCase()) : true) &&
  //     (this.fSeverity ? alert.severity === this.fSeverity : true) &&
  //     (this.fState ? alert.state === this.fState : true) &&
  //     (this.fLocation ? alert.location.toLowerCase().includes(this.fLocation.toLowerCase()) : true)
  //   );
  // }

applyFilters() {
  const query = this.q?.trim().toLowerCase();

  // List of fields to include in free-text search
  const searchFields: (keyof Alert)[] = ['title', 'description', 'severity', 'state', 'location', 'device', 'currentValueLabel', 'thresholdLabel'];

  this.filtered = this.alerts.filter(alert => {
    if (!query) return true;

    return searchFields.some(field => 
      alert[field]?.toString().toLowerCase().includes(query)
    );
  });
}



  clearFilters() {
    this.q = '';
    this.fSeverity = '';
    this.fState = '';
    this.fLocation = '';
    this.applyFilters();
  }

  severityBadge(sev: string) {
    switch (sev) {
      case 'Critical': return 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100';
      case 'Warning': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-700 dark:text-yellow-100';
      case 'Info': return 'bg-blue-100 text-blue-800 dark:bg-blue-700 dark:text-blue-100';
      default: return '';
    }
  }

  stateBadge(state: string) {
    switch (state) {
      case 'Active': return 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100';
      case 'Acknowledged': return 'bg-purple-100 text-purple-800 dark:bg-purple-700 dark:text-purple-100';
      case 'Resolved': return 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-100';
      default: return '';
    }
  }

  acknowledge(id: number) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to acknowledge this alert?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, acknowledge',
      cancelButtonText: 'Cancel'
    }).then(result => {
      if (result.isConfirmed) {
        const alert = this.alerts.find(a => a.id === id);
        if (alert) alert.state = 'Acknowledged';
        this.applyFilters();
        Swal.fire('Acknowledged!', 'The alert has been acknowledged.', 'success');
      }
    });
  }

  resolve(id: number) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to resolve this alert?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, resolve',
      cancelButtonText: 'Cancel'
    }).then(result => {
      if (result.isConfirmed) {
        const alert = this.alerts.find(a => a.id === id);
        if (alert) alert.state = 'Resolved';
        this.applyFilters();
        Swal.fire('Resolved!', 'The alert has been resolved.', 'success');
      }
    });
  }

  tabBtn(active: boolean) {
    return active
      ? 'rounded-xl border px-3 py-2 text-sm border-slate-200 text-slate-700 bg-slate-100 dark:bg-slate-700 dark:text-slate-100'
      : 'rounded-xl border px-3 py-2 text-sm border-slate-200 text-slate-700 bg-white hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700';
  }
}
