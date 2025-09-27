import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

type ViewMode = 'cards' | 'table';
type Status = 'Online' | 'Warning' | 'Offline';
type AlertLevel = 'None' | 'Low' | 'Medium' | 'High';

interface Device {
  id: string;
  name: string;
  type: string;         // Smoke, Power, Pressure, etc.
  status: Status;
  location: string;
  cpu: number;          // %
  memory: number;       // %
  tempC: number;        // °C
  uptime: number;       // %
  alerts: number;       // count
  lastUpdateMins: number;
}

@Component({
  selector: 'app-device-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './device-management.component.html'
})
export class DeviceManagementComponent {
view: ViewMode = 'cards';
Math = Math;   // ✅ now you can use Math.min in the template

  // --- Filters / sort state
  q = '';
  fStatus: '' | Status = '';
  fType = '';
  fTempBand = '';  // '0-50','51-70','71-90','90+'
  fCpuBand = '';   // '0-30','31-60','61-90','90+'
  fAlerts: '' | '0' | '1+' | '2+' = '';
  sortBy: keyof Device = 'name';
  sortAsc = true;

  // selection (table)
  selectedIds = new Set<string>();
  allSelected = false;

  // row action menu
  openRowMenuId: string | null = null;

  // sample data
  devices: Device[] = [
    { id:'IOT-001', name:'Smoke Detector B', type:'Smoke',   status:'Online', location:'Clean Room',      cpu:98, memory:99, tempC:87, uptime:102.2182984, alerts:1, lastUpdateMins:0 },
    { id:'IOT-002', name:'Power Monitor C',  type:'Power',   status:'Warning',location:'Server Room',    cpu:49, memory:31, tempC:85, uptime:98.3018411,  alerts:3, lastUpdateMins:18 },
    { id:'IOT-003', name:'Smoke Detector D', type:'Smoke',   status:'Warning',location:'Maintenance Shop',cpu:30, memory:98, tempC:88, uptime:101.5771946, alerts:3, lastUpdateMins:0 },
    { id:'IOT-004', name:'Pressure Monitor E', type:'Pressure', status:'Warning', location:'Electrical Room', cpu:58, memory:55, tempC:62, uptime:98.1358119, alerts:2, lastUpdateMins:30 },
    { id:'IOT-006', name:'Air Quality Sensor F', type:'Air', status:'Online', location:'Clean Room', cpu:56, memory:42, tempC:70, uptime:99.1, alerts:0, lastUpdateMins:1 },
    { id:'IOT-003B', name:'Humidity Controller C', type:'Humidity', status:'Warning', location:'Storage Area A', cpu:78, memory:34, tempC:75, uptime:97.8, alerts:2, lastUpdateMins:5 },
  ];

  get total() { return this.devices.length; }

  get filtered(): Device[] {
    const q = this.q.trim().toLowerCase();
    let list = this.devices.filter(d => {
      const textHit = !q || [d.name, d.id, d.location, d.type].some(s => s.toLowerCase().includes(q));
      const stHit = !this.fStatus || d.status === this.fStatus;
      const typeHit = !this.fType || d.type === this.fType;

      const tempHit = !this.fTempBand || this.inBand(d.tempC, this.fTempBand);
      const cpuHit  = !this.fCpuBand  || this.inBand(d.cpu, this.fCpuBand);

      const alertsHit = !this.fAlerts ||
        (this.fAlerts === '0'  && d.alerts === 0) ||
        (this.fAlerts === '1+' && d.alerts >= 1) ||
        (this.fAlerts === '2+' && d.alerts >= 2);

      return textHit && stHit && typeHit && tempHit && cpuHit && alertsHit;
    });

    list = list.sort((a,b) => {
      const key = this.sortBy;
      const av = a[key] as any, bv = b[key] as any;
      const cmp = (typeof av === 'string') ? av.localeCompare(bv) : av - bv;
      return this.sortAsc ? cmp : -cmp;
    });

    return list;
  }

  private inBand(value: number, band: string): boolean {
    if (band.endsWith('+')) return value >= parseInt(band);
    const [min,max] = band.split('-').map(n => parseInt(n,10));
    return value >= min && value <= max;
    }

  clearFilters() {
    this.q = '';
    this.fStatus = '';
    this.fType = '';
    this.fTempBand = '';
    this.fCpuBand = '';
    this.fAlerts = '';
    this.sortBy = 'name';
    this.sortAsc = true;
  }
  /** Click handler to switch sort direction */
setSort(val: boolean): void {
  this.sortAsc = val;
}

// used by template: btnToggleClass(...)
  btnToggleClass(active: boolean): string {
    const base =
      'inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors ' +
      'border-slate-200 dark:border-slate-700';
    const on =
      ' bg-blue-600 text-white border-blue-600 hover:bg-blue-600';
    const off =
      ' bg-white text-slate-700 hover:bg-slate-50 ' +
      'dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';
    return base + (active ? on : off);
  }

tabBtnClass(active: boolean): string {
  const base = 'inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors';
  const on   = 'bg-blue-600 text-white border-blue-600 hover:bg-blue-600';
  const off  = 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 ' +
               'dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700';
  return `${base} ${active ? on : off}`;
}


  // --- View toggle
  setView(v: ViewMode) { this.view = v; }

  // --- Selection (table)
  toggleAll(checked: boolean, currentRows: Device[]) {
    this.allSelected = checked;
    this.selectedIds.clear();
    if (checked) currentRows.forEach(d => this.selectedIds.add(d.id));
  }
  toggleOne(id: string, checked: boolean) {
    if (checked) this.selectedIds.add(id); else this.selectedIds.delete(id);
  }

  // --- Row actions
  toggleRowMenu(id: string) {
    this.openRowMenuId = this.openRowMenuId === id ? null : id;
  }
  @HostListener('document:click', ['$event'])
  closeMenus(ev: MouseEvent) {
    const el = ev.target as HTMLElement;
    if (!el.closest?.('[data-row-menu]') && !el.closest?.('[data-row-menu-btn]')) {
      this.openRowMenuId = null;
    }
  }
  performAction(action: string, d: Device) {
    this.openRowMenuId = null;
    // hook your logic here (router nav / service call / modal)
    console.log(action, d);
  }

  // helpers for UI
  statusClass(s: Status) {
    return s === 'Online' ? 'text-emerald-600' :
           s === 'Warning' ? 'text-amber-500' : 'text-slate-400';
  }
  barStyle(pct: number) { return { width: pct + '%' }; }
  
//   barWidth(value: number): number {
//   return Math.min(value, 100);
// }

}
