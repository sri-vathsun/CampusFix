import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppShellComponent } from './shared/layouts/app-shell/app-shell';

@Component({
  imports: [RouterOutlet, AppShellComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('campusfix.client');
}
