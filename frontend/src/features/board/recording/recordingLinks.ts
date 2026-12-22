/** The recording view's address, and what "Done" tells the board on the way back. */
export function recordingPath(teamId: string, meetingId?: string): string {
  const page = `/teams/${encodeURIComponent(teamId)}/recording`;
  return meetingId ? `${page}?meeting=${encodeURIComponent(meetingId)}` : page;
}

/** How a visit to the recording view ended, carried in the location state. */
export interface RecordingDone {
  meetingId: string;
  /** Metrics given a value in this visit. */
  recorded: number;
  /** Metrics of the meeting still without one. */
  missing: number;
}
