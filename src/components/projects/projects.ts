import { Component, AfterViewInit } from '@angular/core';
import { TranslatePipe } from '../../Pipe/translate.pipe';

@Component({
  selector: 'app-projects',
  imports: [TranslatePipe],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
})
export class Projects implements AfterViewInit {
  protected readonly crmaTech = [
    '.NET 10', 'ASP.NET Core Web API', 'Angular 21 (SSR)', 'PrimeNG 21', 'MongoDB',
    'JWT', 'Clean Architecture', 'xUnit',
  ];

  ngAfterViewInit() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.projects-container .reveal').forEach(el => observer.observe(el));
  }
}
