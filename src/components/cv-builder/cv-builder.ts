import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { TranslatePipe } from '../../Pipe/translate.pipe';
import { AI_TOOLS } from '../../data/profile';
import { CvBuilderService } from '../../services/cv-builder.service';
import { TranslateService } from '../../services/translate.service';

/** Number of build steps; the CV is complete when `step` reaches this value. */
const STEP_COUNT = 6;
const STEP_DELAY_MS = 1100;
const TYPE_DELAY_MS = 55;

@Component({
  selector: 'app-cv-builder',
  imports: [TranslatePipe],
  templateUrl: './cv-builder.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class CvBuilder implements OnDestroy {
  private readonly cv = inject(CvBuilderService);
  private readonly translate = inject(TranslateService);
  private timers: ReturnType<typeof setTimeout>[] = [];

  protected readonly isOpen = this.cv.isOpen;
  /**
   * 0 = nothing yet, 1..STEP_COUNT = the section being written now (earlier ones are complete),
   * STEP_COUNT + 1 = finished.
   */
  protected readonly step = signal(0);
  protected readonly typedName = signal('');
  protected readonly done = computed(() => this.step() > STEP_COUNT);
  protected readonly progress = computed(() =>
    Math.min(100, Math.round((this.step() / STEP_COUNT) * 100)),
  );

  /** The section that shows the "being written" highlight. */
  protected isWriting(section: number) {
    return this.step() === section;
  }

  protected readonly steps = [
    'CV.STEP_PROFILE',
    'CV.STEP_EXPERIENCE',
    'CV.STEP_PROJECTS',
    'CV.STEP_EDUCATION',
    'CV.STEP_SKILLS',
    'CV.STEP_FINAL',
  ];

  protected readonly aiTools = AI_TOOLS;

  protected readonly skills = [
    'C#', '.NET Core', 'ASP.NET MVC', 'Web API', 'Angular', 'TypeScript', 'JavaScript',
    'SQL Server', 'MongoDB', 'Clean Architecture', 'RESTful APIs', 'OOP', 'ERD Design',
    'HTML5', 'CSS3', 'Bootstrap', 'Node.js', 'Git & GitHub', 'Postman', 'Swagger',
  ];

  constructor() {
    effect(() => {
      const open = this.isOpen();
      if (typeof document !== 'undefined') {
        document.body.classList.toggle('cv-open', open);
      }
      if (open) {
        this.build();
      } else {
        this.clearTimers();
      }
    });
  }

  ngOnDestroy() {
    this.clearTimers();
    if (typeof document !== 'undefined') document.body.classList.remove('cv-open');
  }

  protected build() {
    this.clearTimers();
    this.step.set(0);
    this.typedName.set('');

    const name = this.translate.translate('RAMA_AL_MOMANI');
    const reduceMotion =
      typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      this.skip();
      return;
    }

    let t = 350;
    for (let i = 1; i <= name.length; i++) {
      this.later(t, () => this.typedName.set(name.slice(0, i)));
      t += TYPE_DELAY_MS;
    }
    for (let s = 1; s <= STEP_COUNT + 1; s++) {
      this.later(t, () => this.step.set(s));
      t += STEP_DELAY_MS;
    }
  }

  protected skip() {
    this.clearTimers();
    this.typedName.set(this.translate.translate('RAMA_AL_MOMANI'));
    this.step.set(STEP_COUNT + 1);
  }

  protected print() {
    this.skip();
    // Let the last section render before the print dialog takes a snapshot.
    this.later(80, () => window.print());
  }

  protected close() {
    if (this.isOpen()) this.cv.close();
  }

  private later(ms: number, fn: () => void) {
    this.timers.push(setTimeout(fn, ms));
  }

  private clearTimers() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }
}
