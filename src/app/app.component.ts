import { Component } from '@angular/core';
import { GenerativeUiDemoComponent } from './generative-ui/generative-ui-demo.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  imports: [GenerativeUiDemoComponent],
})
export class AppComponent {
  title = 'Generative UI & Agentic Programming Studio';
}
