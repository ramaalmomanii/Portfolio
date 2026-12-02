import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { TranslatePipe } from '../../Pipe/translate.pipe';
import { TranslateService } from '../../services/translate.service';

const OWNER_TIME_ZONE = 'Asia/Amman';

interface DayCell {
  day: number;
  today: boolean;
}

/**
 * Glass clock showing the visitor's own date and time (from their device).
 * Clicking it opens a month calendar and, for visitors outside Jordan, Rama's local time.
 */
@Component({
  selector: 'app-clock',
  imports: [TranslatePipe],
  templateUrl: './clock.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'open.set(false)',
  },
})
export class Clock implements OnInit, OnDestroy {
  private readonly translate = inject(TranslateService);
  private timer?: ReturnType<typeof setTimeout>;

  protected readonly now = signal(new Date());
  protected readonly open = signal(false);
  /** First day of the month the calendar is showing. */
  protected readonly view = signal(firstOfMonth(new Date()));

  private readonly locale = computed(() =>
    this.translate.lang() === 'ar' ? 'ar-JO-u-nu-latn' : 'en-US',
  );

  protected readonly visitorZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  protected readonly showOwnerTime = this.visitorZone !== OWNER_TIME_ZONE;

  /** Hour, minute, second and AM/PM as separate pieces so each can be styled. */
  protected readonly time = computed(() => {
    const parts = new Intl.DateTimeFormat(this.locale(), {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).formatToParts(this.now());
    const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? '';
    return { hm: `${get('hour')}:${get('minute')}`, s: get('second'), period: get('dayPeriod') };
  });

  protected readonly shortDate = computed(() =>
    new Intl.DateTimeFormat(this.locale(), { weekday: 'short', day: 'numeric', month: 'short' }).format(
      this.now(),
    ),
  );

  protected readonly longDate = computed(() =>
    new Intl.DateTimeFormat(this.locale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(this.now()),
  );

  protected readonly ownerTime = computed(() =>
    new Intl.DateTimeFormat(this.locale(), {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: OWNER_TIME_ZONE,
    }).format(this.now()),
  );

  protected readonly monthLabel = computed(() =>
    new Intl.DateTimeFormat(this.locale(), { month: 'long', year: 'numeric' }).format(this.view()),
  );

  /** Weeks start on Saturday in Arabic (as in Jordan) and on Sunday in English. */
  private readonly weekStart = computed(() => (this.translate.lang() === 'ar' ? 6 : 0));

  protected readonly weekdays = computed(() => {
    const fmt = new Intl.DateTimeFormat(this.locale(), { weekday: 'narrow' });
    // 1 Jan 2023 was a Sunday.
    return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2023, 0, 1 + ((this.weekStart() + i) % 7))));
  });

  protected readonly cells = computed<(DayCell | null)[]>(() => {
    const first = this.view();
    const year = first.getFullYear();
    const month = first.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const lead = (first.getDay() - this.weekStart() + 7) % 7;
    const today = this.now();
    const isThisMonth = today.getFullYear() === year && today.getMonth() === month;
    const cells: (DayCell | null)[] = Array.from({ length: lead }, () => null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, today: isThisMonth && today.getDate() === d });
    }
    return cells;
  });

  protected readonly onCurrentMonth = computed(
    () => this.view().getTime() === firstOfMonth(this.now()).getTime(),
  );

  ngOnInit() {
    this.tick();
  }

  ngOnDestroy() {
    clearTimeout(this.timer);
  }

  protected toggle() {
    this.open.update((v) => !v);
    if (this.open()) this.view.set(firstOfMonth(this.now()));
  }

  protected shiftMonth(delta: number) {
    const v = this.view();
    this.view.set(new Date(v.getFullYear(), v.getMonth() + delta, 1));
  }

  protected goToday() {
    this.view.set(firstOfMonth(this.now()));
  }

  protected onDocumentClick(event: MouseEvent) {
    const target = event.target as Element | null;
    if (this.open() && !target?.closest('app-clock')) this.open.set(false);
  }

  /** Updates on each whole second so the seconds never skip. */
  private tick() {
    this.now.set(new Date());
    this.timer = setTimeout(() => this.tick(), 1000 - (Date.now() % 1000) + 5);
  }
}

function firstOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
