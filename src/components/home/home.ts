import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { TranslatePipe } from '../../Pipe/translate.pipe';
import { TranslateService } from '../../services/translate.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit, OnDestroy, AfterViewInit {
  typedText = '';
  private phrases: string[] = [];
  private phraseIndex = 0;
  private charIndex = 0;
  private isDeleting = false;
  private timeoutId: any;

  constructor(private translateService: TranslateService) {}

  ngOnInit() {
    this.phrases = [
      'Web Developer',
      '.NET C# Angular',
      'Full-Stack Developer',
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
