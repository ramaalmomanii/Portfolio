import { Component, AfterViewInit } from '@angular/core';
import { TranslatePipe } from '../../Pipe/translate.pipe';
import { AI_TOOLS } from '../../data/profile';

@Component({
  selector: 'app-about',
  imports: [TranslatePipe],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About implements AfterViewInit {
  protected readonly aiTools = AI_TOOLS;

  ngAfterViewInit() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.about-container .reveal').forEach(el => observer.observe(el));
  }
}
