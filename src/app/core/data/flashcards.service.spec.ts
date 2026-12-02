import { TestBed } from '@angular/core/testing';
import { FlashcardsService } from './flashcards.service';

describe('FlashcardsService', () => {
  let service: FlashcardsService;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(FlashcardsService);
  });

  it('starts a run through the due cards', () => {
    service.ensureSession();
    const session = service.session()!;
    expect(session.cards.length).toBe(12);
    expect(session.current).toBe(0);
    expect(session.flipped).toBe(false);
  });

  it('rates only once the answer shows, then moves on', () => {
    service.ensureSession();
    service.rate('knew');
    expect(service.knew()).toBe(0);

    service.flip();
    service.rate('knew');
    expect(service.knew()).toBe(1);
    expect(service.session()!.current).toBe(1);
    expect(service.session()!.flipped).toBe(false);
  });

  it('finishing counts towards the streak and keeps the forgotten cards', () => {
    service.ensureSession();
    const streak = service.streak();
    service.session()!.cards.forEach((_, i) => {
      service.flip();
      service.rate(i % 4 === 2 ? 'forgot' : 'knew');
    });

    expect(service.session()!.finishedAt).toBeTruthy();
    expect(service.knew()).toBe(9);
    expect(service.forgot()).toBe(3);
    expect(service.streak()).toBe(streak + 1);

    const forgotten = service.forgottenCards();
    service.start(forgotten);
    expect(service.session()!.cards.map((c) => c.id)).toEqual(forgotten.map((c) => c.id));
    expect(service.session()!.finishedAt).toBeUndefined();
  });

  it('resumes an unfinished run', () => {
    service.ensureSession();
    service.flip();
    service.rate('forgot');
    const id = service.session()!.id;
    service.ensureSession();
    expect(service.session()!.id).toBe(id);
    expect(service.session()!.current).toBe(1);
  });
});
