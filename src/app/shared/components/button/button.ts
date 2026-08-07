import {Component, input} from '@angular/core';

@Component({
  selector: 'app-button',
  imports: [],
  templateUrl: './button.html',
  styleUrl: './button.css',
  standalone: true
})
export class Button {
  label = input<string>('button');
  type = input<'button' | 'submit' | 'reset'>('button')
}
