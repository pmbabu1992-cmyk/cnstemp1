import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgGridModule } from 'ag-grid-angular';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { ColDef, GridReadyEvent, GridApi } from 'ag-grid-community';

type ViewMode = 'cards' | 'table';
type Status = 'Operational' | 'Warning' | 'Critical';

interface Asset {
  id: string;
  name: string;
  type: string;
  status: Status;
  location: string;
  tempC: number;
  devices: number;
  lastService: string;
  nextService: string;
}

@Component({
  selector: 'app-asset-management',
  standalone: true,
  imports: [CommonModule, FormsModule, PageBreadcrumbComponent, AgGridModule],
  templateUrl: './asset-management.component.html'
})
export class AssetManagementComponent {
  view: ViewMode = 'cards';

  // Filters
  q = '';
  fStatus: '' | Status = '';
  fType = '';
  fTempBand = '';
  fDeviceBand = '';

  // AG Grid
  gridApi!: GridApi<Asset>;

  // columnDefs: ColDef<Asset>[] = [ 
  //   { field: 'id', sortable: true, filter: true, resizable: true },
  //   { field: 'name', sortable: true, filter: true, resizable: true },
  //   { field: 'type', sortable: true, filter: true, resizable: true },
  //   {
  //     field: 'status',
  //     sortable: true,
  //     filter: true,
  //     resizable: true,
  //     cellClass: (params) => this.statusPill(params.value),
  //   },
  //   { field: 'location', sortable: true, filter: true, resizable: true },
  //   {
  //     field: 'tempC',
  //     sortable: true,
  //     filter: 'agNumberColumnFilter',
  //     resizable: true,
  //     cellClass: (params) => this.tempColor(params.value),
  //   },
  //   {
  //     field: 'devices',
  //     sortable: true,
  //     filter: 'agNumberColumnFilter',
  //     resizable: true,
  //   },
  //   { field: 'lastService', sortable: true, filter: 'agDateColumnFilter', resizable: true },
  //   { field: 'nextService', sortable: true, filter: 'agDateColumnFilter', resizable: true },
  // ];



//   columnDefs: ColDef<Asset>[] = [ 
//   { field: 'id', headerName: 'Asset ID', sortable: true, resizable: true },
//   { field: 'name', headerName: 'Asset Name', sortable: true, resizable: true },
//   { field: 'type', headerName: 'Type', sortable: true, resizable: true },
//   {
//     field: 'status',
//     headerName: 'Status',
//     sortable: true,
//     resizable: true,
//     cellClass: (params) => this.statusPill(params.value),
//   },
//   { field: 'location', headerName: 'Location', sortable: true, resizable: true },
//   {
//     field: 'tempC',
//     headerName: 'Temperature (°C)',
//     sortable: true,
//     resizable: true,
//     cellClass: (params) => this.tempColor(params.value),
//   },
//   {
//     field: 'devices',
//     headerName: 'Devices',
//     sortable: true,
//     resizable: true,
//   },
//   { field: 'lastService', headerName: 'Last Service', sortable: true, resizable: true },
//   { field: 'nextService', headerName: 'Next Service', sortable: true, resizable: true },
// ];


columnDefs: ColDef<Asset>[] = [
  { field: 'id', headerName: 'Asset ID', sortable: true, resizable: true, cellStyle: { display: 'flex', alignItems: 'center' } },
  { field: 'name', headerName: 'Asset Name', sortable: true, resizable: true, cellStyle: { display: 'flex', alignItems: 'center' } },
  {
    field: 'status',
    headerName: 'Status',
    sortable: true,
    resizable: true,
    cellClass: (params) => this.statusPill(params.value),
    cellStyle: { display: 'flex', alignItems: 'center' }  // vertical center
  },
  {
    field: 'tempC',
    headerName: 'Temperature (°C)',
    sortable: true,
    resizable: true,
    cellClass: (params) => this.tempColor(params.value),
    cellStyle: { display: 'flex', alignItems: 'center' } // vertical center
  },
  { field: 'devices', headerName: 'Devices', sortable: true, resizable: true, cellStyle: { display: 'flex', alignItems: 'center' } },
  { field: 'lastService', headerName: 'Last Service', sortable: true, resizable: true, cellStyle: { display: 'flex', alignItems: 'center' } },
  { field: 'nextService', headerName: 'Next Service', sortable: true, resizable: true, cellStyle: { display: 'flex', alignItems: 'center' } },
];


  rowData: Asset[] = [
    {
      id: 'AST-1001',
      name: 'Server Room A',
      type: 'Facility',
      status: 'Operational',
      location: 'Building 1, Floor 2',
      tempC: 22.5,
      devices: 4,
      lastService: '2024-01-15',
      nextService: '2024-04-15',
    },
    {
      id: 'AST-1002',
      name: 'Cold Storage Unit B',
      type: 'Storage',
      status: 'Warning',
      location: 'Warehouse B',
      tempC: -15.2,
      devices: 3,
      lastService: '2024-02-10',
      nextService: '2024-05-10',
    },
    {
      id: 'AST-1003',
      name: 'Manufacturing Floor',
      type: 'Production',
      status: 'Critical',
      location: 'Production Area',
      tempC: 35.8,
      devices: 6,
      lastService: '2024-01-20',
      nextService: '2024-03-20',
    },
    {
      id: 'AST-1004',
      name: 'Office HVAC',
      type: 'HVAC',
      status: 'Operational',
      location: 'Building 1, Floor 1',
      tempC: 23.1,
      devices: 5,
      lastService: '2024-02-01',
      nextService: '2024-05-01',
    },
  ];

  // AG Grid Ready
onGridReady(params: GridReadyEvent<Asset>) {
  this.gridApi = params.api;
  // this.gridColumnApi = params.columnApi; // REMOVE THIS
  this.gridApi.sizeColumnsToFit();
}


  // Global search / quick filter
  onQuickFilterChanged() {
    // AG Grid v30+ uses 'setQuickFilter' but type may need casting
    (this.gridApi as any)?.setQuickFilter(this.q);
  }

  clearFilters() {
    this.q = '';
    this.fStatus = '';
    this.fType = '';
    this.fTempBand = '';
    this.fDeviceBand = '';
    if (this.gridApi) {
    // When clearing filters
    (this.gridApi as any)?.setQuickFilter('');
    (this.gridApi as any)?.setFilterModel({});
    }
  }
  setView(mode: ViewMode) {
    this.view = mode;
  }

  // Status Pill Styling
  statusPilldummy(status: Status) {
    switch (status) {
      case 'Operational':
        return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300';
      case 'Warning':
        return 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300';
      default:
        return 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300';
    }
  }
  statusPill(status: Status) {
  switch (status) {
    case 'Operational':
      return 'text-emerald-700 dark:text-emerald-300';
    case 'Warning':
      return 'text-amber-700 dark:text-amber-300';
    default:
      return 'text-rose-700 dark:text-rose-300';
  }
}


  tempColor(temp: number) {
    if (temp < 0) return 'text-amber-600 dark:text-amber-400';
    if (temp > 28) return 'text-rose-600 dark:text-rose-400';
    return 'text-emerald-600 dark:text-emerald-400';
  }

  // KPI helpers
  get total() {
    return this.rowData.length;
  }
  get operationalCount() {
    return this.rowData.filter(a => a.status === 'Operational').length;
  }
  get warningCount() {
    return this.rowData.filter(a => a.status === 'Warning').length;
  }
  get criticalCount() {
    return this.rowData.filter(a => a.status === 'Critical').length;
  }

  // Sorting
  sortBy: keyof Asset = 'name';
  sortAsc = true;

  setSort(asc: boolean) {
    this.sortAsc = asc;
    this.rowData.sort((a, b) => {
      const valA = a[this.sortBy];
      const valB = b[this.sortBy];

      if (typeof valA === 'string' && typeof valB === 'string') {
        return asc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      } else if (typeof valA === 'number' && typeof valB === 'number') {
        return asc ? valA - valB : valB - valA;
      }
      return 0;
    });
  }

  btnToggleClass(active: boolean) {
    return active ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700';
  }

  statusText(status: Status) {
    switch (status) {
      case 'Operational': return '🟢 Operational';
      case 'Warning': return '🟠 Warning';
      case 'Critical': return '🔴 Critical';
      default: return status;
    }
  }

  tabBtnClass(active: boolean) {
    return active ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500';
  }

get filtered() {
  const q = this.q?.toLowerCase().trim();

  return this.rowData
    // Status filter
    .filter(a => !this.fStatus || a.status === this.fStatus)
    // Type filter
    .filter(a => !this.fType || a.type.includes(this.fType))
    // Temperature band filter
    .filter(a => {
      if (!this.fTempBand) return true;
      if (this.fTempBand === 'cold') return a.tempC < 0;
      if (this.fTempBand === 'normal') return a.tempC >= 0 && a.tempC <= 28;
      if (this.fTempBand === 'hot') return a.tempC > 28;
      return true;
    })
    // Devices band filter
    .filter(a => {
      if (!this.fDeviceBand) return true;
      if (this.fDeviceBand === '0-2') return a.devices >= 0 && a.devices <= 2;
      if (this.fDeviceBand === '3-5') return a.devices >= 3 && a.devices <= 5;
      if (this.fDeviceBand === '6+') return a.devices >= 6;
      return true;
    })
    // Global search across all fields
    .filter(a => {
      if (!q) return true;
      return (
        a.id.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.type.toLowerCase().includes(q) ||
        a.status.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q) ||
        a.tempC.toString().includes(q) ||
        a.devices.toString().includes(q) ||
        a.lastService.toLowerCase().includes(q) ||
        a.nextService.toLowerCase().includes(q)
      );
    });
}

}
