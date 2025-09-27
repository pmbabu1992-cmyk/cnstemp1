import { CommonModule, isPlatformBrowser, DOCUMENT } from '@angular/common';
import {
  Component, ElementRef, ViewChild, Inject, PLATFORM_ID, Renderer2, AfterViewInit, OnDestroy
} from '@angular/core';
import { SidebarService } from '../../services/sidebar.service';
import { RouterModule } from '@angular/router';
import { ThemeToggleButtonComponent } from '../../components/common/theme-toggle/theme-toggle-button.component';
import { NotificationDropdownComponent } from '../../components/header/notification-dropdown/notification-dropdown.component';
import { UserDropdownComponent } from '../../components/header/user-dropdown/user-dropdown.component';

@Component({
  selector: 'app-header',
  imports: [
    CommonModule,
    RouterModule,
    ThemeToggleButtonComponent,
    NotificationDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './app-header.component.html',
})
export class AppHeaderComponent implements AfterViewInit, OnDestroy {
  isApplicationMenuOpen = false;
  readonly isMobileOpen$;

  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

  private readonly isBrowser: boolean;
  private removeKeydownListener?: () => void;

  constructor(
    public sidebarService: SidebarService,
    @Inject(PLATFORM_ID) platformId: Object,
    @Inject(DOCUMENT) private doc: Document,
    private renderer: Renderer2
  ) {
    this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
    this.isBrowser = isPlatformBrowser(platformId);
  }

  handleToggle() {
    if (this.isBrowser && window.matchMedia('(min-width: 1280px)').matches) {
      this.sidebarService.toggleExpanded();
    } else {
      this.sidebarService.toggleMobileOpen();
    }
  }

  toggleApplicationMenu() {
    this.isApplicationMenuOpen = !this.isApplicationMenuOpen;
  }

  ngAfterViewInit() {
    if (!this.isBrowser) return;
    // Use Renderer2 to attach a document-level listener safely
    this.removeKeydownListener = this.renderer.listen(this.doc, 'keydown', (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        // Only focus if input is present (and we're in the browser)
        this.searchInput?.nativeElement?.focus();
      }
    });
  }

  ngOnDestroy() {
    if (!this.isBrowser) return;
    this.removeKeydownListener?.();
  }
}
