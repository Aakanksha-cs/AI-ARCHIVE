
import {
  Component,
  HostListener,
  OnDestroy,
  AfterViewInit,

} from '@angular/core';

import { ChronosScene } from './chronos-scene/chronos-scene';
import { Ticky } from './ticky/ticky';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ChronosScene, Ticky],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnDestroy, AfterViewInit {

  showControlDevice = false;
  activeChapter = 0;

  // TEMPORAL DISTORTION
  temporalImpact = false;
  private distortionTimeout?: ReturnType<typeof setTimeout>;

  // TVA THEATER
  private theaterObserver?: IntersectionObserver;

  // CHAPTER RECORDS
  chapters = [
    { id: 'recruitment', label: 'RECRUITMENT', angle: 0 },
    { id: 'origin', label: 'ABOUT', angle: 40 },
    { id: 'skills', label: 'SKILLS', angle: 80 },
    { id: 'projects', label: 'PROJECTS', angle: 120 },
    { id: 'experience', label: 'EXPERIENCE', angle: 160 },
    { id: 'exploration', label: 'INTERESTS', angle: 200 },
    { id: 'timeline', label: 'JOURNEY', angle: 240 },
    { id: 'anomaly', label: 'ANOMALY', angle: 280 },
    { id: 'contact', label: 'CONTACT', angle: 320 }
  ];

  // ==========================================
  // TVA THEATER CURTAIN
  // ==========================================

  ngAfterViewInit(): void {
    const stage = document.querySelector('.theater-stage');

    if (!stage) return;

    this.theaterObserver = new IntersectionObserver(
      ([entry]) => {
        document
          .getElementById('origin')
          ?.classList.toggle(
            'theater-active',
            entry.isIntersecting
          );
      },
      {
        threshold: 0.15
      }
    );

    this.theaterObserver.observe(stage);
  }

  // ==========================================
  // TEMPORAL ENERGY FIELD
  // ==========================================

  @HostListener('document:pointermove', ['$event'])
  trackTemporalField(event: PointerEvent): void {
    if (event.pointerType === 'touch') return;

    document.documentElement.style.setProperty(
      '--temporal-x',
      `${event.clientX}px`
    );

    document.documentElement.style.setProperty(
      '--temporal-y',
      `${event.clientY}px`
    );
  }

  // ==========================================
  // TEMPORAL RIPPLE ON CLICK
  // ==========================================

  @HostListener('document:pointerdown', ['$event'])
  triggerTemporalDistortion(event: PointerEvent): void {
    if (event.pointerType === 'touch') return;

    document.documentElement.style.setProperty(
      '--temporal-x',
      `${event.clientX}px`
    );

    document.documentElement.style.setProperty(
      '--temporal-y',
      `${event.clientY}px`
    );

    this.temporalImpact = false;

    clearTimeout(this.distortionTimeout);

    requestAnimationFrame(() => {
      this.temporalImpact = true;

      this.distortionTimeout = setTimeout(() => {
        this.temporalImpact = false;
      }, 750);
    });
  }

  // ==========================================
  // CHAPTER NAVIGATION
  // ==========================================

  navigateTo(chapter: { id: string }, index: number): void {
    this.activeChapter = index;

    document.getElementById(chapter.id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }

  @HostListener('window:scroll')
  updateActiveChapter(): void {
    this.showControlDevice =
      window.scrollY > window.innerHeight * 0.75;

    const marker = window.scrollY + window.innerHeight * 0.35;

    this.chapters.forEach((chapter, index) => {
      const section = document.getElementById(chapter.id);

      if (section && section.offsetTop <= marker) {
        this.activeChapter = index;
      }
    });
  }

  // ==========================================
  // OPEN THE TEMPORAL PORTAL
  // ==========================================

  enterArchive(): void {
    window.dispatchEvent(
      new CustomEvent('chronos:portal-open')
    );

    setTimeout(() => {
      document.getElementById('recruitment')?.scrollIntoView({
        behavior: 'smooth'
      });
    }, 1800);
  }

  // ==========================================
  // ACCEPT THE TVA ASSIGNMENT
  // ==========================================

  acceptAssignment(): void {
    document.getElementById('origin')?.scrollIntoView({
      behavior: 'smooth'
    });
  }

  // ==========================================
  // CLEANUP
  // ==========================================

  ngOnDestroy(): void {
    clearTimeout(this.distortionTimeout);
    this.theaterObserver?.disconnect();
  }
  theatreScene: 'origin' | 'engineering' | 'creations' = 'origin';

continueStory(): void {
  document.querySelector('#origin-journey')?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  })
}

activeArchiveRecord = 'origin';

archiveRecords = [
  {
    id: 'origin',
    number: '001',
    short: 'ORIGIN',
    category: 'THE BEGINNING',
    title: 'WHERE IT STARTED.',
    subtitle: 'THE FIRST STEP INTO TECHNOLOGY',
    status: 'FOUNDATION',
    description:
      'My curiosity about computers turned into a decision to understand how technology works, from the logic behind programs to the systems people use every day.',
    details: [
      'Completed a Diploma in Computer Engineering.',
      'Built a foundation in programming and computer science.',
      'Discovered an interest in creating things with technology.'
    ],
    classification: 'EDUCATION / DIPLOMA COMPLETED',
    footerStatus: 'RECORD VERIFIED'
  },
  {
    id: 'foundation',
    number: '002',
    short: 'ROOTS',
    category: 'THE FOUNDATION',
    title: 'LEARNING THE LOGIC.',
    subtitle: 'FROM CONCEPTS TO CODE',
    status: 'ESTABLISHED',
    description:
      'Understanding the fundamentals became the starting point for experimenting with programming and exploring how software is built.',
    details: [
      'Programming with C, C++, Java and Python fundamentals.',
      'Exploring databases, SQL and object-oriented programming.',
      'Learning web development and software engineering concepts.'
    ],
    classification: 'SKILLS / CONTINUOUS LEARNING',
    footerStatus: 'FOUNDATION ESTABLISHED'
  },
  {
    id: 'experiments',
    number: '003',
    short: 'BUILDS',
    category: 'THE EXPERIMENTS',
    title: 'IDEAS BECAME PROJECTS.',
    subtitle: 'LEARNING BY BUILDING',
    status: 'MULTIPLE RECORDS',
    description:
      'The most interesting lessons started when I moved beyond tutorials and began turning ideas into working projects.',
    details: [
      'Technical Lead for Petiora.ai, a project focused on animal rescue and adoption.',
      'Worked on AquaShield, a project addressing water pollution awareness.',
      'Experimented with web applications, interfaces and new technologies.'
    ],
    classification: 'PROJECTS / DEVELOPMENT',
    footerStatus: 'EXPERIMENTS ONGOING'
  },
  {
    id: 'field',
    number: '004',
    short: 'FIELD',
    category: 'REAL-WORLD EXPERIENCE',
    title: 'OUTSIDE THE CLASSROOM.',
    subtitle: 'FIRST PROFESSIONAL EXPERIENCE',
    status: 'COMPLETED',
    description:
      'A chance to take my learning into a professional environment, understand development workflows and experience working on practical tasks.',
    details: [
      'Full Stack Development internship at Artisan Bazar.',
      'Internship experience: June – July 2025.',
      'Gained exposure to practical development and collaboration.'
    ],
    classification: 'EXPERIENCE / INTERNSHIP',
    footerStatus: 'EXPERIENCE RECORDED'
  },
  {
    id: 'active',
    number: '005',
    short: 'ACTIVE',
    category: 'THE PRESENT',
    title: 'STILL IN PROGRESS.',
    subtitle: 'THE NEXT LEVEL OF LEARNING',
    status: '● ACTIVE FILE',
    description:
      'The journey continues. After completing my diploma, I am now pursuing an engineering degree through Direct Second Year admission.',
    details: [
      'Currently pursuing an engineering degree.',
      'Continuing to strengthen my computer engineering knowledge.',
      'Exploring projects, technologies and opportunities to grow.'
    ],
    classification: 'EDUCATION / DEGREE IN PROGRESS',
    footerStatus: 'CURRENTLY DEVELOPING'
  },
  {
    id: 'future',
    number: '006',
    short: 'FUTURE',
    category: 'THE UNWRITTEN',
    title: 'NOT DECIDED YET.',
    subtitle: 'A STORY STILL BEING WRITTEN',
    status: 'UNCLASSIFIED',
    description:
      'Some parts of the story are still unknown. There are more technologies to explore, harder problems to solve and ideas that have not been built yet.',
    details: [
      'Keep learning and becoming a stronger developer.',
      'Explore unfamiliar technologies and challenging ideas.',
      'Build things that are useful, thoughtful and worth sharing.'
    ],
    classification: 'FUTURE / NOT YET WRITTEN',
    footerStatus: 'AWAITING NEXT CHAPTER'
  }
];

get activeArchiveEntry() {
  return this.archiveRecords.find(
    record => record.id === this.activeArchiveRecord
  ) ?? this.archiveRecords[0];
}

selectArchiveRecord(id: string): void {
  this.activeArchiveRecord = id;
}

changeArchiveRecord(direction: number): void {
  const currentIndex = this.archiveRecords.findIndex(
    record => record.id === this.activeArchiveRecord
  );

  const nextIndex =
    (currentIndex + direction + this.archiveRecords.length) %
    this.archiveRecords.length;

  this.activeArchiveRecord = this.archiveRecords[nextIndex].id;
}

missMinutesOpen = false;

missMinutesMessage =
  'Well, hello there! A new visitor. How exciting!';

private missMinutesMessageIndex = 0;

private readonly missMinutesMessages = [
  'Well, hello there! A new visitor. How exciting!',
  'Psst! Have you explored the projects yet?',
  'Careful now. Curiosity can lead to unexpected timelines.',
  'Oh, do take your time. There is plenty to discover!',
  'I would recommend checking out the archive. Very interesting!',
  'You did not hear this from me, but the subject is quite creative.'
];

toggleMissMinutes(): void {
  this.missMinutesOpen = !this.missMinutesOpen;

  if (this.missMinutesOpen) {
    this.missMinutesMessage =
      'Finally! Someone who wants to explore the timeline.';
  }
}

missMinutesNavigate(sectionId: string, message: string): void {
  this.missMinutesMessage = message;
  this.missMinutesOpen = false;

  document.getElementById(sectionId)?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
}

cycleMissMinutesMessage(): void {
  this.missMinutesMessageIndex =
    (this.missMinutesMessageIndex + 1) %
    this.missMinutesMessages.length;

  this.missMinutesMessage =
    this.missMinutesMessages[this.missMinutesMessageIndex];
}


}

