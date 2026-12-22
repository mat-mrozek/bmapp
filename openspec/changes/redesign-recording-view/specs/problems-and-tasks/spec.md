## ADDED Requirements

### Requirement: The board lists the active problems and tasks

The board page SHALL show, beside the tiles of the meeting shown, the team's active problems and its active tasks as two lists, in the order the system returns them. Each list SHALL have its count of active items beside its title. Each entry SHALL show its summary, its responsible person, its due date with an overdue mark, the metric or the problem it concerns, and its stage. Entries raised at the meeting shown SHALL be marked new, and the count of items closed at it SHALL be shown on the link to the archive.

#### Scenario: The lists are shown

- **WHEN** a team's board is opened and the team has two active problems and three active tasks
- **THEN** both lists are shown beside the metrics, with each entry's summary, responsible person, due date and stage

#### Scenario: The overdue mark and the stage are not colour alone

- **WHEN** an entry is overdue, and another is at the stage `do`
- **THEN** the first is marked overdue in words, and the second's stage is named in words alongside its icon

#### Scenario: New at this meeting

- **WHEN** the board shows a meeting at which one of the active tasks was raised
- **THEN** that task is marked new, and the others are not

#### Scenario: Closed at this meeting

- **WHEN** the board shows a meeting at which two items were closed
- **THEN** the board says that two items were closed at this meeting, on a link that leads to the archive

#### Scenario: The lists do not depend on the meeting shown

- **WHEN** the board is moved from the coming meeting to an older one
- **THEN** the same active problems and tasks are shown

#### Scenario: Nothing is open

- **WHEN** a team has no active problems
- **THEN** the problems list says so in the active language rather than showing an empty area

## MODIFIED Requirements

### Requirement: The board's lists can be reached from an address

The system SHALL let an address of a team's board name its problems list, its tasks list, or one of its problems or tasks, and SHALL bring what it names into view when the board is displayed. A named item's entry SHALL also be marked in words as the item asked for and focused. An address naming an item that is not among the team's active items SHALL bring that kind's list into view and say, in the active language, that the item is not among the active ones. An address that names a list or an item and also asks for the recording view SHALL display the board with what it names in view.

#### Scenario: The tasks list is brought into view

- **WHEN** a visitor opens the address of a team's board naming its tasks list
- **THEN** the board is displayed with its tasks list in view

#### Scenario: The problems list is brought into view

- **WHEN** a visitor opens the address of a team's board naming its problems list
- **THEN** the board is displayed with its problems list in view

#### Scenario: A list named while the recording view is asked for

- **WHEN** a visitor opens the address of a team's board asking for the recording view and naming its tasks list
- **THEN** the board is displayed with the tiles and its tasks list in view, and the address no longer asks for the recording view

#### Scenario: The lists' own addresses still work

- **WHEN** a visitor opens the address of a team's board naming its tasks list
- **THEN** the board is displayed with its tasks list in view, and no entry is marked

#### Scenario: A task is brought into view and marked

- **WHEN** a visitor opens the address of a team's board naming one of its active tasks
- **THEN** the board is displayed with that task's entry in view, marked as the item asked for, and focused

#### Scenario: A closed item is named

- **WHEN** a visitor opens the address of a team's board naming a problem that has since been closed
- **THEN** the board is displayed with its problems list in view and a note that the problem is not among the active ones

#### Scenario: An item named while the recording view is asked for

- **WHEN** a visitor opens the address of a team's board asking for the recording view and naming one of its active tasks
- **THEN** the board is displayed with the tiles and that task's entry in view, marked and focused, and the address no longer asks for the recording view

## REMOVED Requirements

### Requirement: The board shows the active problems and tasks

**Reason**: The values are listed on a page of their own, so the board always shows its lists.
**Migration**: Replaced by "The board lists the active problems and tasks".
