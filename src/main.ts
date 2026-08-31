import { enableProdMode, importProvidersFrom } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';


import { environment } from './environments/environment';
import { provideRouter, Routes } from '@angular/router';
import { StoryFeedComponent } from './app/components/story-feed/story-feed.component';
import { UserComponent } from './app/components/user/user.component';
import { StoryFeedItemDetailComponent } from './app/components/story-feed-item-detail/story-feed-item-detail.component';
import { BrowserModule, bootstrapApplication } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppComponent } from './app/app.component';

const routes: Routes = [
  { path: 'topstories', data: { feed: 'topstories' }, component: StoryFeedComponent },
  { path: '', redirectTo: 'topstories', pathMatch: 'full' },
  { path: 'newstories', data: { feed: 'newstories' }, component: StoryFeedComponent },
  { path: 'beststories', data: { feed: 'beststories' }, component: StoryFeedComponent },
  { path: 'askstories', data: { feed: 'askstories' }, component: StoryFeedComponent },
  { path: 'showstories', data: { feed: 'showstories' }, component: StoryFeedComponent },
  { path: 'jobstories', data: { feed: 'jobstories' }, component: StoryFeedComponent },
  { path: 'user/:username', component: UserComponent },
  { path: 'item/:itemId', component: StoryFeedItemDetailComponent },
];



if (environment.production) {
  enableProdMode();
}

bootstrapApplication(AppComponent, {
    providers: [
        importProvidersFrom(BrowserModule, HttpClientModule, BrowserAnimationsModule, FormsModule, ReactiveFormsModule),
        provideRouter(routes)
    ]
})
  .catch(err => console.log(err));
