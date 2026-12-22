import type { Meeting } from '../../api/meetings';

/**
 * The meeting a board opens on: the first dated today or later - the one
 * being prepared or held - or else the latest.
 */
export function defaultMeeting(meetings: Meeting[], today: string): Meeting | undefined {
  return meetings.find((meeting) => meeting.date >= today) ?? meetings.at(-1);
}

/** The meeting an address names, or else the one the board opens on. */
export function meetingShown(
  meetings: Meeting[],
  named: string | null,
  today: string,
): Meeting | undefined {
  return meetings.find((meeting) => meeting.id === named) ?? defaultMeeting(meetings, today);
}
