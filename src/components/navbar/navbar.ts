import { Component, OnInit } from '@angular/core';
import { TranslateService } from '../../services/translate.service';
import { TranslatePipe } from '../../Pipe/translate.pipe';

interface Accent {
  id: string;
  color: string;
}

@Component({
  selector: 'app-navbar',
  imports: [TranslatePipe],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css'],
  host: {
    '(window:scroll)': 'onScroll()',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'showPalette = false',
  },
})
export class Navbar implements OnInit {
  /** Closes the color menu when the click lands anywhere outside it. */
  onDocumentClick(event: MouseEvent) {
    const target = event.target as Element | null;
    if (this.showPalette && !target?.closest('.palette-wrapper')) this.showPalette = false;
  }

  lang = 'en';
  isDark = false;
  showPalette = false;
  scrolled = false;
  activeSection = 'home';

  readonly links = [
    { id: 'home', label: 'HOME' },
    { id: 'about', label: 'ABOUT' },
    { id: 'experience', label: 'EXPERIENCE_LINK' },
    { id: 'projects', label: 'PROJECTS' },
    { id: 'contact', label: 'CONTACT' },
  ];

  onScroll() {
    this.scrolled = window.scrollY > 10;
    // The active link is the last section whose top has passed the navbar.
    let current = this.links[0].id;
    for (const link of this.links) {
      const el = document.getElementById(link.id);
      if (el && el.getBoundingClientRect().top <= 120) current = link.id;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = this.links[this.links.length - 1].id;
    }
    this.activeSection = current;
  }

  accents: Accent[] = [
    { id: 'blue', color: '#3b82f6' },
    { id: 'pink', color: '#ff6fa5' },
    { id: 'emerald', color: '#059669' },
    { id: 'red', color: '#dc2626' },
    { id: 'purple', color: '#8b5cf6' }
  ];

  selectedAccent = 'blue';

  constructor(private translateService: TranslateService) { }

  async ngOnInit() {
    const saved = (typeof localStorage !== 'undefined' && localStorage.getItem('lang')) || 'en';
    this.lang = saved;
    await this.translateService.use(this.lang);

    const savedTheme = localStorage.getItem('theme') || 'light';
    this.isDark = savedTheme === 'dark';
    this.applyTheme();

    const savedAccent = localStorage.getItem('accent') || 'blue';
    this.setAccent(savedAccent);
  }

  async toggleLang() {
    this.lang = this.lang === 'en' ? 'ar' : 'en';
    await this.translateService.use(this.lang);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('lang', this.lang);
    }
  }

  toggleTheme() {
    this.isDark = !this.isDark;
    localStorage.setItem('theme', this.isDark ? 'dark' : 'light');
    this.applyTheme();
  }

  private applyTheme() {
    document.body.classList.toggle('dark-mode', this.isDark);
  }

  setAccent(id: string) {
    this.selectedAccent = id;
    this.showPalette = false;
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-accent', id);
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('accent', id);
    }
  }

  togglePalette() {
    this.showPalette = !this.showPalette;
  }

  getAccentColor(): string {
    const found = this.accents.find(a => a.id === this.selectedAccent);
    return found ? found.color : '#3b82f6';
  }

  scrollTo(id: string, event?: Event) {
    event?.preventDefault();
    this.showPalette = false;
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }
}