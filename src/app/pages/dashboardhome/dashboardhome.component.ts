import { Component } from '@angular/core';
import { BadgeComponent } from '../../shared/components/ui/badge/badge.component';
import { SafeHtmlPipe } from '../../shared/pipe/safe-html.pipe';
import { CommonModule } from '@angular/common';
import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { DeviceManagementComponent } from '../../shared/device-management/device-management.component';
import { RouterModule } from '@angular/router';
type TabId = 'overview' | 'devices' | 'charts' | 'gauge';

@Component({
  selector: 'app-dashboardhome',
  imports: [RouterModule, CommonModule, PageBreadcrumbComponent, DeviceManagementComponent],
  templateUrl: './dashboardhome.component.html'
})
export class DashboardhomeComponent {
    tab: TabId = 'overview';
isActive(tabId: TabId) {
    return this.tab === tabId;
  }

  tabBtnClassold(tabId: TabId) {
    return this.isActive(tabId)
      ? 'bg-white shadow text-slate-900'
      : 'text-slate-600 hover:text-slate-800';
  }

  
tabBtnClass(name: string): string {
  const base = 'border border-transparent';
  const active =
    'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100';
  const inactive =
    'text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-slate-800/60';
  return `${base} ${this.tab === name ? active : inactive}`;
}
}
