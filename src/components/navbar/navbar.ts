import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateService } from '../../services/translate.service';
import { TranslatePipe } from '../../Pipe/translate.pipe';

interface Accent {
  id: string;
  color: string;
}

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css'],
})
export class Navbar implements OnInit {
  lang = 'en';
  isDark = false;
  showPalette = false;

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

  scrollTo(id: string) {
    this.showPalette = false;
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }
}