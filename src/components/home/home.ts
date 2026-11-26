import { Component, OnInit, OnDestroy, AfterViewInit, inject } from '@angular/core';
import { TranslatePipe } from '../../Pipe/translate.pipe';
import { CvBuilderService } from '../../services/cv-builder.service';

@Component({
  selector: 'app-home',
  imports: [TranslatePipe],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit, OnDestroy, AfterViewInit {
  private readonly cvBuilder = inject(CvBuilderService);

  typedText = '';
  private phrases: string[] = [];
  private phraseIndex = 0;
  private charIndex = 0;
  private isDeleting = false;
  private timeoutId?: ReturnType<typeof setTimeout>;

  openCvBuilder() {
    this.cvBuilder.open();
  }

  scrollToAbout(event: Event) {
    event.preventDefault();
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
  }

  ngOnInit() {
    this.phrases = [
      'Full-Stack Developer',
      'Building a SaaS platform',
      '.NET C# Angular',
      'Web Developer',
      'UI Designer'
    ];
    this.typeEffect();
  }

  ngAfterViewInit() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.home-container .reveal').forEach(el => observer.observe(el));
  }

  ngOnDestroy() {
    if (this.timeoutId) clearTimeout(this.timeoutId);
  }

  private typeEffect() {
    const currentPhrase = this.phrases[this.phraseIndex];

    if (this.isDeleting) {
      this.typedText = currentPhrase.substring(0, this.charIndex - 1);
      this.charIndex--;
    } else {
      this.typedText = currentPhrase.substring(0, this.charIndex + 1);
      this.charIndex++;
    }

    let speed = this.isDeleting ? 50 : 100;

    if (!this.isDeleting && this.charIndex === currentPhrase.length) {
      speed = 2000;
      this.isDeleting = true;
    } else if (this.isDeleting && this.charIndex === 0) {
      this.isDeleting = false;
      this.phraseIndex = (this.phraseIndex + 1) % this.phrases.length;
      speed = 500;
    }

    this.timeoutId = setTimeout(() => this.typeEffect(), speed);
  }
}
