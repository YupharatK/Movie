import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { OMDB_API_BASE_URL } from './core/services/omdb-mock-api.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  readonly apiBaseUrl = OMDB_API_BASE_URL;
}
