import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgGridModule } from 'ag-grid-angular';
import { ColDef, GridOptions, GridApi } from 'ag-grid-community';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';

type ViewMode = 'cards' | 'table';
type Status = 'Normal' | 'Warning' | 'Critical';
type Trend = 'up' | 'down' | 'flat';

interface Zone {
  id: string;
  name: string;
  place: string;
  status: Status;
  tempC: number;
  targetC: number;
  minC: number;
  maxC: number;
  trend: Trend;
  updatedMins: number;
}

@Component({
  selector: 'app-temperature-monitoring',
  standalone: true,
  imports: [CommonModule, FormsModule, PageBreadcrumbComponent, AgGridModule],
  templateUrl: './temperature-monitoring.component.html',
})
export class TemperatureMonitoringComponent {
  view: ViewMode = 'cards';
  Math = Math;

  // --- Filters / sort
  q = '';
  fStatus: '' | Status = '';
  fBand: '' | '<0' | '0-10' | '11-25' | '26-35' | '35+' = '';
  // sortBy: string = 'id';
  sortBy: '' | keyof Zone = ''; // default selected


  // --- AG Grid
  gridApi!: GridApi<Zone>;
  selectedIds: Set<string> = new Set();

  zones: Zone[] = [
    { id: 'Z-001', name: 'Server Room A', place: 'Building 1, Floor 2', status: 'Normal', tempC: 22.5, targetC: 20, minC: 18, maxC: 30, trend: 'flat', updatedMins: 2 },
    { id: 'Z-002', name: 'Cold Storage', place: 'Warehouse B', status: 'Warning', tempC: -15.2, targetC: -18, minC: -25, maxC: -10, trend: 'up', updatedMins: 5 },
    { id: 'Z-003', name: 'Manufacturing Floor', place: 'Production Area', status: 'Critical', tempC: 35.8, targetC: 25, minC: 20, maxC: 40, trend: 'up', updatedMins: 1 },
    { id: 'Z-004', name: 'Office HVAC', place: 'Building 1, Floor 1', status: 'Normal', tempC: 23.1, targetC: 22, minC: 18, maxC: 28, trend: 'down', updatedMins: 9 },
  ];

  columnDefs: ColDef[] = [
    { field: 'id', headerName: 'ID', sortable: true, checkboxSelection: true },
    { field: 'name', headerName: 'Name', sortable: true },
    { field: 'place', headerName: 'Location', sortable: true },
    { field: 'status', headerName: 'Status', sortable: true,  cellClass: (params) => this.statusPillClass(params.value)},
    { field: 'tempC', headerName: 'Temp (°C)', sortable: true,     cellClass: (params) => this.tempColor(params.value)},
    { field: 'targetC', headerName: 'Target (°C)', sortable: true},
    { field: 'minC', headerName: 'Min (°C)', sortable: true },
    { field: 'maxC', headerName: 'Max (°C)', sortable: true },
    { field: 'trend', headerName: 'Trend', sortable: true },
    { field: 'updatedMins', headerName: 'Updated (min)', sortable: true },
  ];

  defaultColDef: ColDef = { flex: 1, minWidth: 120, sortable: true, resizable: true };

  gridOptions: GridOptions<Zone> = {
  rowData: this.zones,
  columnDefs: this.columnDefs,
  rowSelection: 'multiple',
  defaultColDef: this.defaultColDef,
  animateRows: true,
  onGridReady: (params) => {
    this.onGridReady(params);
    // this.onSortChanged(); // apply default sort
  },
  onSelectionChanged: () => this.updateSelectedIds(),
};


  // --- Computed / filtered zones
get filtered(): Zone[] {
  const qLower = this.q.trim().toLowerCase();

  return this.zones
    .filter(z => (!this.fStatus || z.status === this.fStatus))
    .filter(z => {
      if (!this.fBand) return true;
      const range = this.getTempRange(this.fBand);
      return z.tempC >= range.filter && z.tempC <= range.filterTo;
    })
    .filter(z => !qLower || 
      z.id.toLowerCase().includes(qLower) ||
      z.name.toLowerCase().includes(qLower) ||
      z.place.toLowerCase().includes(qLower) ||
      z.status.toLowerCase().includes(qLower)
    );
}


  get total(): number {
    return this.zones.length;
  }
onSortChanged() {
  if (!this.gridApi) return;

  if (!this.sortBy) {
    // No sort selected, clear sort
    (this.gridApi as any).setSortModel([]);
    return;
  }

  if (this.sortBy === 'status') {
    // Optional: custom logical order for Status
    (this.gridApi as any).setSortModel([{
      colId: 'status',
      sort: 'asc',
      comparator: (a: Status, b: Status) => {
        const order: Status[] = ['Normal', 'Warning', 'Critical'];
        return order.indexOf(a) - order.indexOf(b);
      }
    }]);
  } else {
    // Default ascending sort for other columns
    (this.gridApi as any).setSortModel([{ colId: this.sortBy, sort: 'asc' }]);
  }
}


  // --- View toggle
  setView(v: ViewMode) {
    this.view = v;
  }

  tabBtnClass(active: boolean) {
    return active ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500';
    // return active ? 'btn btn-primary active' : 'btn btn-outline-primary';
  }

  // --- AG Grid helpers
  onGridReady(params: any) {
    this.gridApi = params.api;
      // this.onSortChanged(); // apply default sort
  }
  tempColor(temp: number) {
    if (temp < 0) return 'text-amber-600 dark:text-amber-400';
    if (temp > 28) return 'text-rose-600 dark:text-rose-400';
    return 'text-emerald-600 dark:text-emerald-400';
  }
  private updateSelectedIds() {
    if (!this.gridApi) return;
    const selectedNodes = this.gridApi.getSelectedNodes();
    this.selectedIds = new Set(selectedNodes.map(n => n.data!.id));
  }
  // Status Pill Styling
  statusPilldummy(status: Status) {
    switch (status) {
      case 'Normal':
        return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300';
      case 'Warning':
        return 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300';
      default:
        return 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300';
    }
  }
  statusPillClass(status: Status) {
  switch (status) {
    case 'Normal':
      return 'text-emerald-700 dark:text-emerald-300';
    case 'Warning':
      return 'text-amber-700 dark:text-amber-300';
    default:
      return 'text-rose-700 dark:text-rose-300';
  }
}
  // --- Status / temp styling
  // statusPillClass(status: Status) {
  //   switch (status) {
  //     case 'Normal': return 'pill-normal';
  //     case 'Warning': return 'pill-warning';
  //     case 'Critical': return 'pill-critical';
  //   }
  // }

  tempTextClass(status: Status) {
    switch (status) {
      case 'Normal': return 'text-normal';
      case 'Warning': return 'text-warning';
      case 'Critical': return 'text-critical';
    }
  }

  trendIcon(trend: Trend) {
    switch (trend) {
      case 'up': return '⬆';
      case 'down': return '⬇';
      case 'flat': return '➡';
    }
  }

  positionPct(z: Zone) {
    const min = z.minC;
    const max = z.maxC;
    const val = z.tempC;
    if (max === min) return 0;
    return ((val - min) / (max - min)) * 100;
  }

  // --- Filter helpers
  private getTempRange(band: string): { filter: number; filterTo: number } {
    switch (band) {
      case '<0': return { filter: -Infinity, filterTo: -1 };
      case '0-10': return { filter: 0, filterTo: 10 };
      case '11-25': return { filter: 11, filterTo: 25 };
      case '26-35': return { filter: 26, filterTo: 35 };
      case '35+': return { filter: 36, filterTo: Infinity };
      default: return { filter: -Infinity, filterTo: Infinity };
    }
  }

onQuickFilterChanged() {
  if (!this.gridApi) return;

  const filterText = this.q.trim().toLowerCase();

  // Use AG Grid quick filter (case-insensitive automatically)
  (this.gridApi as any).setQuickFilter(filterText);
}

  onFilterChanged() {
    this.onQuickFilterChanged();
  }
}
