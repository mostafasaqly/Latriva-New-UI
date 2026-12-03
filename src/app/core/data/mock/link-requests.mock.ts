import { LinkRequest } from '../link-requests.models';

/** Classes a teacher can add a student to (Stitch "Teacher Link Requests"). */
export const TEACHER_CLASSES = [
  'Grade 10 · Science A',
  'Grade 9 · Biology',
  'Grade 8 · Math',
  'Grade 10 · Math B',
] as const;

type Seed = Omit<LinkRequest, 'at'> & { readonly hoursAgo: number };

const SEEDS: Readonly<Record<'teacher' | 'parent', readonly Seed[]>> = {
  teacher: [
    {
      id: 'tr1',
      name: 'Mariam Ali',
      contact: 'mariam.ali@mail.com',
      target: 'Grade 10 · Science A',
      status: 'pending',
      hoursAgo: 0,
    },
    {
      id: 'tr2',
      name: 'Nour Samir',
      contact: 'ST-10802',
      target: 'Grade 10 · Math B',
      status: 'rejected',
      reason: 'notEnrolled',
      hoursAgo: 26,
    },
    {
      id: 'tr3',
      name: 'Sara Mahmoud',
      contact: 'ST-10688',
      target: 'Grade 9 · Biology',
      status: 'approved',
      hoursAgo: 74,
    },
    {
      id: 'tr4',
      name: 'Ahmed Fawzy',
      contact: 'ST-10790',
      target: 'Grade 8 · Math',
      status: 'approved',
      hoursAgo: 190,
    },
  ],
  parent: [
    {
      id: 'pr1',
      name: 'Yusuf Hassan',
      contact: 'yusuf.hassan@mail.com',
      target: 'mother',
      status: 'pending',
      hoursAgo: 0,
    },
    {
      id: 'pr2',
      name: 'Karim Nabil',
      contact: 'ST-10977',
      target: 'other',
      status: 'rejected',
      reason: 'noConsent',
      hoursAgo: 74,
    },
    {
      id: 'pr3',
      name: 'Layla Hassan',
      contact: 'ST-10412',
      target: 'mother',
      status: 'approved',
      hoursAgo: 190,
    },
  ],
};

/** Requests of the Stitch screens, dated relative to `now`. Newest first. */
export function linkRequestsMock(role: 'teacher' | 'parent', now = new Date()): LinkRequest[] {
  return SEEDS[role].map(({ hoursAgo, ...request }) => ({
    ...request,
    at: new Date(now.getTime() - hoursAgo * 3600_000).toISOString(),
  }));
}
