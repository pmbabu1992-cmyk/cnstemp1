import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PageBreadcrumbComponent } from '../../shared/components/common/page-breadcrumb/page-breadcrumb.component';

import { BasicinfocardComponent } from '../basicinfocard/basicinfocard.component';
import type { BasicInfo } from '../basicinfocard/basicinfocard.component';

import { AccountinformationcardComponent } from '../accountinformationcard/accountinformationcard.component';
import type { AccountInfo } from '../accountinformationcard/accountinformationcard.component';

import { AccsspermissionscardComponent } from '../accsspermissionscard/accsspermissionscard.component';
import type { Permission } from '../accsspermissionscard/accsspermissionscard.component';

@Component({
  selector: 'app-myprofile',
  standalone: true,
  imports: [
    CommonModule,
    PageBreadcrumbComponent,
    BasicinfocardComponent,
    AccountinformationcardComponent,
    AccsspermissionscardComponent,
  ],
  templateUrl: './myprofile.component.html',
})
export class MyprofileComponent {
  /**
   * Placeholders ONLY so the template `[data]` / `[permissions]`
   * bindings compile. The child components own their data.
   * (No duplication; we don't assign values here.)
   */
  basicInfo!: BasicInfo;
  accountInfo!: AccountInfo;
  permissions!: Permission[];

  // Handlers for (edit) outputs coming from the cards
  openEditBasicInfoModal(): void {
    console.log('Edit Basic Info');
  }

  openEditAccountInfoModal(): void {
    console.log('Edit Account Information');
  }

  openEditPermissionsModal(): void {
    console.log('Edit Access Permissions');
  }
}
