
import {
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  signal
} from '@angular/core';

@Component({
  selector: 'app-ticky',
  standalone: true,
  templateUrl: './ticky.html',
  styleUrl: './ticky.css'
})
export class Ticky implements OnInit, OnDestroy {

  // Position of the complete character stage
  x = signal(-105);
  y = signal(80);

  isDragging = signal(false);
  isSneaking = signal(false);

  message = signal('Psst... you found me!');
  showMessage = signal(true);

  private offsetX = 0;
  private offsetY = 0;

  private activePointerId: number | null = null;
  private startPointerX = 0;
  private startPointerY = 0;

  private didDrag = false;
  private suppressClick = false;

  private readonly stageWidth = 150;
  private readonly stageHeight = 165;

  // Keep at least 30px of the stage visible at screen edges.
  private readonly minVisible = 45;

  private messageTimer?: ReturnType<typeof setTimeout>;
  private peekTimer?: ReturnType<typeof setTimeout>;
  private entranceTimer?: ReturnType<typeof setTimeout>;
  private relocationTimer?: ReturnType<typeof setTimeout>;
  private clickTimer?: ReturnType<typeof setTimeout>;

  private dialogues = [
    'Psst... you found me!',
    'I was definitely working.',
    'The timeline looks suspicious.',
    'You saw nothing. NOTHING.',
    'I like your choice of location.',
    'Are we exploring or gossiping?',
    'The Time Keepers are watching.',
    'I may have touched something.',
    'Hehe... that was intentional.',
    'This timeline has excellent taste.',
    'I know a secret. Maybe two.',
    'Back to work, human!',
    'Do you ever question reality?',
    'I am absolutely not lost.',
    'Okay, I need a tiny break.'
  ];

  ngOnInit() {
  // Start right in the middle of the screen
  this.x.set((window.innerWidth - this.stageWidth) / 2);
  this.y.set((window.innerHeight - this.stageHeight) / 2);

  this.isSneaking.set(false);
  this.setMessage("HEY! You there. Yes, YOU. 👀");

  // First interruption
  this.messageTimer = window.setTimeout(() => {
    this.setMessage("Is this your portfolio? I have questions.");
  }, 4500);
}

  private clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
  }

  private randomY(): number {
    const maxY = Math.max(
      8,
      window.innerHeight - this.stageHeight - 8
    );

    return Math.round(8 + Math.random() * (maxY - 8));
  }

  private randomDialogue(): string {
    return this.dialogues[
      Math.floor(Math.random() * this.dialogues.length)
    ];
  }

  // --------------------------------
  // SNEAKY SCREEN-EDGE MOVEMENT
  // --------------------------------

  private scheduleNextPeek(): void {
    if (this.relocationTimer) {
      clearTimeout(this.relocationTimer);
    }

    const delay = 9000 + Math.random() * 7000;

    this.relocationTimer = setTimeout(() => {
      if (this.isDragging()) {
        this.scheduleNextPeek();
        return;
      }

      this.performPeek();
    }, delay);
  }

  private performPeek(): void {
    const peekFromLeft = Math.random() > 0.5;

    const hiddenX = peekFromLeft
      ? -105
      : window.innerWidth - this.minVisible;

    const visibleX = peekFromLeft
      ? -72
      : window.innerWidth - 83;

    this.isSneaking.set(true);

    // Slide toward a screen edge.
    this.x.set(hiddenX);
    this.y.set(this.randomY());

    this.setMessage(this.randomDialogue());

    // Peek into the page.
    this.peekTimer = setTimeout(() => {
      if (!this.isDragging()) {
        this.x.set(visibleX);
      }
    }, 1100);

    // Sneak away again.
    this.entranceTimer = setTimeout(() => {
      if (!this.isDragging()) {
        this.x.set(hiddenX);
        this.isSneaking.set(false);
        this.scheduleNextPeek();
      }
    }, 3600);
  }

  private stopMovementTimers(): void {
    if (this.peekTimer) clearTimeout(this.peekTimer);
    if (this.entranceTimer) clearTimeout(this.entranceTimer);
    if (this.relocationTimer) clearTimeout(this.relocationTimer);

    this.peekTimer = undefined;
    this.entranceTimer = undefined;
    this.relocationTimer = undefined;
  }

  // --------------------------------
  // DRAGGING
  // --------------------------------

  startDrag(event: PointerEvent): void {
    if (event.button !== 0 && event.pointerType !== 'touch') {
      return;
    }

    event.preventDefault();

    const button = event.currentTarget as HTMLElement;
    const stage = button.closest('.ticky-stage') as HTMLElement | null;

    if (!stage) return;

    const rect = stage.getBoundingClientRect();

    this.offsetX = event.clientX - rect.left;
    this.offsetY = event.clientY - rect.top;

    this.startPointerX = event.clientX;
    this.startPointerY = event.clientY;

    this.activePointerId = event.pointerId;
    this.didDrag = false;

    this.isDragging.set(true);
    this.isSneaking.set(false);

    // Stop all automatic movement while being handled.
    this.stopMovementTimers();

    try {
      button.setPointerCapture(event.pointerId);
    } catch {
      // Window listeners remain available as a fallback.
    }

    this.setMessage('Hehe... where are we going?');
  }

  @HostListener('window:pointermove', ['$event'])
  moveDrag(event: PointerEvent): void {
    if (
      !this.isDragging() ||
      event.pointerId !== this.activePointerId
    ) {
      return;
    }

    event.preventDefault();

    const distance = Math.hypot(
      event.clientX - this.startPointerX,
      event.clientY - this.startPointerY
    );

    if (distance > 4) {
      this.didDrag = true;
    }

    // Allow some of Ticky to sit outside the screen,
    // but always leave enough visible to grab him again.
    const minX = -(this.stageWidth - this.minVisible);
    const maxX = window.innerWidth - this.minVisible;

    const maxY = Math.max(
      0,
      window.innerHeight - this.minVisible
    );

    this.x.set(
      this.clamp(event.clientX - this.offsetX, minX, maxX)
    );

    this.y.set(
      this.clamp(event.clientY - this.offsetY, 0, maxY)
    );
  }

  @HostListener('window:pointerup', ['$event'])
  @HostListener('window:pointercancel', ['$event'])
 endDrag(event: PointerEvent) {
  if (!this.isDragging()) return;

  if (
    this.activePointerId !== null &&
    event.pointerId !== this.activePointerId
  ) return;

  this.isDragging.set(false);
  this.activePointerId = null;

  if (this.didDrag) {
    this.suppressClick = true;

    if (this.clickTimer) {
      clearTimeout(this.clickTimer);
    }

    this.setMessage("OH! Nice spot. I like it here. 😌");

    this.clickTimer = window.setTimeout(() => {
      this.suppressClick = false;
    }, 400);
  }

  this.didDrag = false;
}
  // --------------------------------
  // CHARACTER INTERACTIONS
  // --------------------------------

  nextLine() {
  if (this.suppressClick || this.isDragging()) return;

  const lines = [
    "Stop staring. I'm working.",
    "Loki sent you? Interesting.",
    "I definitely belong here.",
    "Don't tell Mobius I'm here.",
    "What? I'm not disturbing anyone.",
    "You can continue scrolling. I'll wait. Probably."
  ];

  this.setMessage(
    lines[Math.floor(Math.random() * lines.length)]
  );
}

  private setMessage(text: string): void {
    this.message.set(text);
    this.showMessage.set(true);

    if (this.messageTimer) {
      clearTimeout(this.messageTimer);
    }

    this.messageTimer = setTimeout(() => {
      this.showMessage.set(false);
    }, 3800);
  }

  // --------------------------------
  // SCREEN RESIZE
  // --------------------------------

  @HostListener('window:resize')
  onResize(): void {
    if (this.isDragging()) return;

    const minX = -(this.stageWidth - this.minVisible);
    const maxX = window.innerWidth - this.minVisible;

    this.x.set(this.clamp(this.x(), minX, maxX));

    const maxY = Math.max(
      0,
      window.innerHeight - this.minVisible
    );

    this.y.set(this.clamp(this.y(), 0, maxY));
  }

  // --------------------------------
  // CLEANUP
  // --------------------------------

  ngOnDestroy(): void {
    this.stopMovementTimers();

    if (this.messageTimer) clearTimeout(this.messageTimer);
    if (this.clickTimer) clearTimeout(this.clickTimer);
  }
}
