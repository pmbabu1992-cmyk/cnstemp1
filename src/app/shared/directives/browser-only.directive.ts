import { Directive, TemplateRef, ViewContainerRef } from '@angular/core';
import { useIsBrowser } from '../utils/platform.util';

@Directive({ selector: '[browserOnly]' })
export class BrowserOnlyDirective {
  constructor(tpl: TemplateRef<unknown>, vcr: ViewContainerRef) {
    const isBrowser = useIsBrowser();
    if (isBrowser) vcr.createEmbeddedView(tpl);
    else vcr.clear();
  }
}
