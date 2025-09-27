import { CommonModule, isPlatformBrowser, DOCUMENT } from '@angular/common';
import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  OnInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  HostListener,
  Inject,
  PLATFORM_ID,
} from '@angular/core';

@Component({
  selector: 'app-modal',
  imports: [CommonModule],
  templateUrl: './modal.component.html',
  styles: ``,
})
export class ModalComponent implements OnInit, OnDestroy, OnChanges {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  @Input() className = '';
  @Input() showCloseButton = true;
  @Input() isFullscreen = false;

  private readonly isBrowser: boolean;
  private originalBodyOverflow: string | null = null;

  constructor(
    private el: ElementRef,
    @Inject(PLATFORM_ID) platformId: Object,
    @Inject(DOCUMENT) private doc: Document
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;
    if (this.isOpen) this.lockScroll();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.isBrowser) return;
    if (changes['isOpen']) {
      this.isOpen ? this.lockScroll() : this.unlockScroll();
    }
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    this.unlockScroll();
  }

  onBackdropClick(event: MouseEvent): void {
    if (!this.isFullscreen) {
      this.close.emit();
    }
  }

  onContentClick(event: MouseEvent): void {
    event.stopPropagation();
  }

  // Use window: to avoid touching global document directly during SSR.
  @HostListener('window:keydown', ['$event'])
  onEscape(event: KeyboardEvent): void {
    if (!this.isBrowser) return;
    if (event.key === 'Escape' && this.isOpen) {
      this.close.emit();
    }
  }

  // ---- helpers ----
  private lockScroll(): void {
    if (!this.doc?.body) return;
    if (this.originalBodyOverflow === null) {
      this.originalBodyOverflow = this.doc.body.style.overflow || '';
    }
    this.doc.body.style.overflow = 'hidden';
  }

  private unlockScroll(): void {
    if (!this.doc?.body) return;
    this.doc.body.style.overflow = this.originalBodyOverflow ?? '';
    this.originalBodyOverflow = null;
  }
}
