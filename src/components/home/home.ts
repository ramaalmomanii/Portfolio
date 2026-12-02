import { Component, OnInit, OnDestroy, AfterViewInit, inject } from '@angular/core';
import { TranslatePipe } from '../../Pipe/translate.pipe';
import { CvBuilderService } from '../../services/cv-builder.service';
import { TranslateService } from '../../services/translate.service';
import { Clock } from '../clock/clock';

@Component({
  selector: 'app-home',
  imports: [TranslatePipe, Clock],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit, OnDestroy, AfterViewInit {
  private readonly cvBuilder = inject(CvBuilderService);
  private readonly translate = inject(TranslateService);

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
    // Translation keys, read on every tick so the text follows the chosen language.
    this.phrases = ['TYPED.P1', 'TYPED.P2', 'TYPED.P3', 'TYPED.P4', 'TYPED.P5'];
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
    const key = this.phrases[this.phraseIndex];
    const currentPhrase = this.translate.translate(key);
    if (currentPhrase === key) {
      // Texts not loaded yet: try again shortly instead of typing the key.
      this.timeoutId = setTimeout(() => this.typeEffect(), 150);
      return;
    }
    // The language may have changed mid-word.
    this.charIndex = Math.min(this.charIndex, currentPhrase.length);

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
