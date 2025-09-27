import { CommonModule, DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Component, Input, Output, EventEmitter, ElementRef, ViewChild, AfterViewInit, OnDestroy, Inject, NgZone, PLATFORM_ID } from '@angular/core';

@Component({
  selector: 'app-dropdown',
  // If you’re using standalone components, keep this next line.
  // If you’re using NgModules, you can remove `imports` safely.
  imports: [CommonModule],
  templateUrl: './dropdown.component.html',
  // standalone: true, // <-- uncomment if your app uses standalone components
})
export class DropdownComponent implements AfterViewInit, OnDestroy {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  @Input() className = '';

  @ViewChild('dropdownRef') dropdownRef!: ElementRef<HTMLDivElement>;

  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    @Inject(DOCUMENT) private doc: Document,
    private ngZone: NgZone
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  private handleClickOutside = (event: MouseEvent) => {
    if (
      this.isOpen &&
      this.dropdownRef &&
      this.dropdownRef.nativeElement &&
      !this.dropdownRef.nativeElement.contains(event.target as Node) &&
      !(event.target as HTMLElement).closest('.dropdown-toggle')
    ) {
      this.close.emit();
    }
  };

  ngAfterViewInit() {
    if (!this.isBrowser) return; // ✅ SSR guard

    // Run outside Angular to avoid unnecessary change detection
    this.ngZone.runOutsideAngular(() => {
      this.doc.addEventListener('mousedown', this.handleClickOutside, true);
    });
  }

  ngOnDestroy() {
    if (!this.isBrowser) return; // ✅ SSR guard
    this.doc.removeEventListener('mousedown', this.handleClickOutside, true);
  }
}
