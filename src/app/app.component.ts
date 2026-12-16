import { Component } from '@angular/core';
import { MorseTreeComponent } from './morse-tree/morse-tree.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MorseTreeComponent],
  template: `<app-morse-tree></app-morse-tree>`,
  styles: [`
    :host {
      display: block;
      height: 100vh;
      width: 100vw;
    }
  `]
})
export class AppComponent {}
