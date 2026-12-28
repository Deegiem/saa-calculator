// lib/fiqh/rulings.ts
// Per-school, per-row rulings as data. No logic here.
// Every entry has a status (required | optional) and a note shown in the UI.

import type { SchoolId, RowId, Ruling } from '@/lib/types';

// The lookup table. Keyed by school, then by row id.
const RULINGS: Record<SchoolId, Record<RowId, Ruling>> = {
  maliki: {
    spouse: {
      status: 'required',
      note: 'Counts even if she has money of her own.',
    },
    minors: {
      status: 'required',
      note: 'You pay for each child in your care. A baby born before sunset on the last day of Ramadan counts. Scholars differ about a baby born after sunset and before Eid dawn, so ask your imam.',
    },
    adultKids: {
      status: 'required',
      note: 'Counts while you still support them. A grown child who earns pays for themselves, or you may pay if they agree.',
    },
    parents: {
      status: 'required',
      note: 'Counts if they are poor and you support them.',
    },
    others: {
      status: 'optional',
      note: 'Maliki: due only for people whose upkeep fiqh puts on you. For orphans or other relatives, ask your imam.',
    },
    helpers: {
      status: 'optional',
      note: 'Maliki: due only if you feed them without a fixed wage. If they earn a set wage, they pay for themselves. Tick the box below if yours is the first case.',
    },
    unborn: {
      status: 'optional',
      note: 'The scholars agree it is not required. Uthman used to give for the unborn, so some families do.',
    },
  },

  shafii: {
    spouse: {
      status: 'required',
      note: 'Counts even if she has money of her own.',
    },
    minors: {
      status: 'required',
      note: 'You pay for each child in your care. A baby born before sunset on the last day of Ramadan counts. Scholars differ about a baby born after sunset and before Eid dawn, so ask your imam.',
    },
    adultKids: {
      status: 'required',
      note: 'Counts while you still support them. A grown child who earns pays for themselves, or you may pay if they agree.',
    },
    parents: {
      status: 'required',
      note: 'Counts if they are poor and you support them.',
    },
    others: {
      status: 'required',
      note: 'Counts for orphans, foster children and others you support as part of your household.',
    },
    helpers: {
      status: 'optional',
      note: 'Treated as employees. You may pay for them as a gift if they agree.',
    },
    unborn: {
      status: 'optional',
      note: 'The scholars agree it is not required. Uthman used to give for the unborn, so some families do.',
    },
  },

  hanbali: {
    spouse: {
      status: 'required',
      note: 'Counts even if she has money of her own.',
    },
    minors: {
      status: 'required',
      note: 'You pay for each child in your care. A baby born before sunset on the last day of Ramadan counts. Scholars differ about a baby born after sunset and before Eid dawn, so ask your imam.',
    },
    adultKids: {
      status: 'required',
      note: 'Counts while you still support them. A grown child who earns pays for themselves, or you may pay if they agree.',
    },
    parents: {
      status: 'required',
      note: 'Counts if they are poor and you support them.',
    },
    others: {
      status: 'required',
      note: 'Counts for orphans, foster children and others you support as part of your household.',
    },
    helpers: {
      status: 'optional',
      note: 'Treated as employees. You may pay for them as a gift if they agree.',
    },
    unborn: {
      status: 'optional',
      note: 'The scholars agree it is not required. Uthman used to give for the unborn, so some families do.',
    },
  },

  hanafi: {
    spouse: {
      status: 'optional',
      note: 'Hanafi view: she pays for herself from her own money. You may pay for her if she agrees.',
    },
    minors: {
      status: 'required',
      note: 'You pay for each child in your care. A baby born before sunset on the last day of Ramadan counts. Scholars differ about a baby born after sunset and before Eid dawn, so ask your imam.',
    },
    adultKids: {
      status: 'optional',
      note: 'Not required in the Hanafi view. They pay for themselves, or you may pay if they agree.',
    },
    parents: {
      status: 'optional',
      note: 'Not required in the Hanafi view. You may pay for them if they agree.',
    },
    others: {
      status: 'optional',
      note: 'Not required in the Hanafi view. You may pay for them if they agree.',
    },
    helpers: {
      status: 'optional',
      note: 'Treated as employees. You may pay for them as a gift if they agree.',
    },
    unborn: {
      status: 'optional',
      note: 'The scholars agree it is not required. Uthman used to give for the unborn, so some families do.',
    },
  },
};

// ---------- Lookup ----------

// Throws if the school/row pair is unknown. This is intentional:
// a wrong ruling is worse than a crash, so we fail loudly during development.
export function ruling(school: SchoolId, id: RowId): Ruling {
  const schoolRulings = RULINGS[school];
  if (!schoolRulings) {
    throw new Error(`Unknown school: ${school}`);
  }
  const r = schoolRulings[id];
  if (!r) {
    throw new Error(`No ruling for ${school}/${id}`);
  }
  return r;
}

// Convenience: list all row ids that are required for a given school.
// Used by tests and by the Ledger's "Who it covers" summary.
export function requiredRows(school: SchoolId): RowId[] {
  const schoolRulings = RULINGS[school];
  if (!schoolRulings) {
    throw new Error(`Unknown school: ${school}`);
  }
  return (Object.keys(schoolRulings) as RowId[]).filter(
    (id) => schoolRulings[id].status === 'required',
  );
}