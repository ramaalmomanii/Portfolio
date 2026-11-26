import { Component, signal } from '@angular/core';
import { About } from '../components/about/about';
import { Contact } from '../components/contact/contact';
import { CvBuilder } from '../components/cv-builder/cv-builder';
import { Experience } from '../components/experience/experience';
import { Footer } from '../components/footer/footer';
import { Home } from '../components/home/home';
import { Navbar } from '../components/navbar/navbar';
import { Projects } from '../components/projects/projects';

@Component({
  selector: 'app-root',
  imports: [Navbar, Home, About, Experience, Projects, Contact, Footer, CvBuilder],
  templateUrl: './app.html',
  styleUrl: './app.css',
  host: {
    '(window:scroll)': 'onScroll()',
  },
})
export class App {
  /** 0..1 — how far the page is scrolled, drives the bar at the top. */
  protected readonly scrollProgress = signal(0);

  // The language is loaded once by the navbar (saved choice or English).

  protected onScroll() {
    const el = document.documentElement;
    const max = el.scrollHeight - el.clientHeight;
    this.scrollProgress.set(max > 0 ? Math.min(1, el.scrollTop / max) : 0);
  }
}
