/**
 * Who still owes data for a meeting, person by person: the owners of the
 * metrics without a value and, where the server names them, the members who
 * have not answered the pulse check. The most values first, then by name.
 *
 * How many people owe data is the server's figure (`completeness.owing`);
 * this only says who and what, from the same two responses.
 */
import type { MeetingBoard } from '../../../api/metrics';
import type { PulseResults } from '../../../api/pulse';

export interface Owing {
  email: string;
  name: string;
  values: number;
  pulse: boolean;
}

export function whoOwes(board: MeetingBoard, pulse: PulseResults | undefined): Owing[] {
  const people = new Map<string, Owing>();
  const person = (email: string, name: string) => {
    const key = email.toLowerCase();
    const known = people.get(key) ?? { email: key, name, values: 0, pulse: false };
    people.set(key, known);
    return known;
  };
  for (const { owner } of board.completeness.missing) {
    if (owner) person(owner.email, owner.display_name).values += 1;
  }
  for (const member of pulse?.missing ?? []) {
    person(member.email, member.display_name).pulse = true;
  }
  return [...people.values()].sort(
    (a, b) => b.values - a.values || a.name.localeCompare(b.name) || a.email.localeCompare(b.email),
  );
}

/** Their addresses, each once, lower-cased and in email order, to paste into a mail. */
export function owingAddresses(people: Owing[]): string[] {
  return people.map(({ email }) => email).sort();
}
