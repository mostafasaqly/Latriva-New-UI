import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FeedbackHost } from '@shared/components/toast/feedback-host';
import { LanguageService } from '@core/i18n/language.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FeedbackHost],
  templateUrl: './app.html',
})
export class App {
  // Created at startup so <html lang/dir> is set before the first page renders.
  private readonly language = inject(LanguageService);
}
