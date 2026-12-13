import { describe, expect, it } from 'vitest';
import {
  BLUEPRINT_LIMITS,
  clampString,
  clampStringArray,
  isValidFirestoreId,
  sanitizeClassLevel,
  sanitizeGoalPayload,
  sanitizeNotePayload,
  sanitizeProjectPayload,
  sanitizeRoute,
} from '../firestoreSanitizers';

describe('Firestore Security Blueprint Sanitizers (Dirty Dozen Guards)', () => {
  it('blocks ID poisoning payloads and enforces alphanumeric/underscore/hyphen IDs <= 128 chars', () => {
    expect(isValidFirestoreId('student_123-abc')).toBe(true);
    expect(isValidFirestoreId('../../evil$id!')).toBe(false);
    expect(isValidFirestoreId('')).toBe(false);
    expect(isValidFirestoreId('a'.repeat(129))).toBe(false);
  });

  it('enforces volumetric string and array bounds synchronized with firestore.rules', () => {
    const hugeNote = sanitizeNotePayload('uid-1', {
      id: 'bad/id!$1',
      title: 'T'.repeat(300),
      subjectId: 'physics',
      content: 'C'.repeat(5000),
      updatedAt: '2026-12-12',
    });
    expect(isValidFirestoreId(hugeNote.id)).toBe(true);
    expect(hugeNote.title.length).toBeLessThanOrEqual(BLUEPRINT_LIMITS.NOTE_TITLE_MAX);
    expect(hugeNote.content.length).toBeLessThanOrEqual(BLUEPRINT_LIMITS.NOTE_CONTENT_MAX);
    expect(hugeNote.ownerUid).toBe('uid-1');

    const overflowList = clampStringArray(
      Array.from({ length: 250 }, (_, i) => `item-${i}`),
      BLUEPRINT_LIMITS.VISITED_LABS_MAX
    );
    expect(overflowList.length).toBe(BLUEPRINT_LIMITS.VISITED_LABS_MAX);
  });

  it('sanitizes enums, routes, goals, and invention projects safely', () => {
    expect(sanitizeClassLevel('Class 10 ICSE')).toBe('Class 10 ICSE');
    expect(sanitizeClassLevel('InvalidClass')).toBe('Class 9 ICSE');
    expect(sanitizeRoute('labs')).toBe('labs');
    expect(sanitizeRoute('admin_panel')).toBe('dashboard');
    expect(clampString('   ', 40, 'Fallback')).toBe('Fallback');

    const goal = sanitizeGoalPayload('uid-9', {
      id: 'goal-1',
      title: 'Finish Optics',
      subjectId: 'physics',
      targetDate: '2026-12-25',
      completed: true,
    });
    expect(goal.ownerUid).toBe('uid-9');
    expect(goal.completed).toBe(true);

    const project = sanitizeProjectPayload('uid-9', {
      id: 'proj-1',
      title: 'Smart ESP32 Water Sensor',
      category: 'Robotics & IoT',
      board: 'ESP32',
      problemStatement: 'Detect water overflow automatically',
      components: ['ESP32', 'Ultrasonic'],
      logicSteps: ['Read distance', 'Sound alert'],
      safetyNote: 'Use 5V supply only',
    });
    expect(project.components.length).toBe(2);
    expect(project.category).toBe('Robotics & IoT');
  });
});
