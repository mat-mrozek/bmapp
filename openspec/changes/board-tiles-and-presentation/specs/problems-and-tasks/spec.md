## MODIFIED Requirements

### Requirement: The board shows the active problems and tasks

The board page SHALL show, beside the tiles of the meeting shown, the team's active problems and its active tasks as two lists, in the order the system returns them. While the meeting's values are listed, recorded or corrected, the lists SHALL NOT be shown. Each list SHALL have its count of active items beside its title. Each entry SHALL show its summary, its responsible person, its due date with an overdue mark, the metric or the problem it concerns, and its stage. Entries raised at the meeting shown SHALL be marked new, and the count of items closed at it SHALL be shown on the link to the archive.

#### Scenario: The lists are shown

- **WHEN** a team's board is opened and the team has two active problems and three active tasks
- **THEN** both lists are shown beside the metrics, with each entry's summary, responsible person, due date and stage

#### Scenario: The lists are not shown while values are listed

- **WHEN** a member opens the recording view of a meeting, or a visitor lists the values of a frozen meeting, or an administrator corrects them
- **THEN** neither the problems list nor the tasks list is shown, and leaving for the tiles shows both again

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

### Requirement: A stage change on the list is announced

The board SHALL announce, through a polite live region and in the active language, each stage change made from its lists: a change names the item's summary and its new stage, and a close says that the item was closed and archived.

#### Scenario: A step is announced

- **WHEN** a member moves the task "Update the agenda" from `do` to `check` from its menu
- **THEN** a polite live region reads that "Update the agenda" moved to Check, in the active language

#### Scenario: A close is announced

- **WHEN** a member confirms closing the problem "Builds are flaky" from the list
- **THEN** a polite live region reads that "Builds are flaky" was closed and archived

## ADDED Requirements

### Requirement: An entry is changed from its menu

The board SHALL offer adding a problem and adding a task, each opening a dialog with the item's fields. Choosing an entry SHALL open the same dialog to change it. Each entry SHALL carry a menu that changes its stage to any other stage and opens the dialog. The stage shown on the entry SHALL NOT itself be a control. A problem's dialog SHALL offer raising a task from it. Due dates SHALL be shown as day and month.

#### Scenario: A problem is added

- **WHEN** a member adds a problem through the dialog with a summary and a reason
- **THEN** it appears in the problems list without reloading the page

#### Scenario: A stage is changed from the menu

- **WHEN** a member opens the menu of a task at `do` and chooses `plan`
- **THEN** the task moves to `plan`, and the list shows it there

#### Scenario: Closing is confirmed

- **WHEN** a member moves an entry to `act`, from its menu or in the dialog
- **THEN** the board asks them to confirm that the item will be archived, and only on confirmation does the item close and leave the list

#### Scenario: Choosing an entry opens it

- **WHEN** a member chooses an entry's summary, or "Edit" in its menu
- **THEN** the dialog opens with the item's fields

#### Scenario: A task is raised from a problem

- **WHEN** a member chooses to raise a task from a problem's dialog and saves it
- **THEN** the task is raised linked to that problem, and its entry names the problem it comes from

#### Scenario: A rejection is shown in the active language

- **WHEN** a member saves a dialog naming a responsible person who has meanwhile left the team
- **THEN** the dialog stays open and shows the `item_responsible.not_member` message in the active language against the responsible person

### Requirement: A stage change from the menu shows that it is saving

The board SHALL mark an entry's menu control as busy from the moment a stage is chosen until the change succeeds or fails, and SHALL ignore it meanwhile without taking the focus from it.

#### Scenario: A second change while saving is ignored

- **WHEN** a member chooses a stage for a task and activates its menu again before the change has been saved
- **THEN** the control is marked busy and keeps focus, the menu does not open, and one change is sent

#### Scenario: A failed change releases the control

- **WHEN** a member changes the stage of a task and the change is rejected
- **THEN** the control is no longer busy, the task shows its earlier stage, and the rejection is shown in the active language

### Requirement: Focus stays in the list after an item closes

When an item is closed from the board, from its menu or its dialog, and leaves its list, the board SHALL move focus to the menu control of the entry now in its place. If there is none, focus SHALL move to that of the entry before it. If the list is now empty, focus SHALL move to the list's heading. Focus SHALL never fall back to the page as a whole.

#### Scenario: Focus moves to the next entry

- **WHEN** a member closes the first of three active tasks from its menu
- **THEN** focus is on the menu control of the task that is now first

#### Scenario: Focus moves to the entry before

- **WHEN** a member closes the last of three active tasks from its dialog
- **THEN** focus is on the menu control of the task that is now last

#### Scenario: Focus moves to the heading of an emptied list

- **WHEN** a member closes the only active problem
- **THEN** focus is on the problems list's heading, and the list says there are no problems

### Requirement: Each list shows only the viewer's items on request

Each of the board's two lists SHALL offer an "Only mine" toggle, off whenever the board is opened, unless it is opened from the dashboard's "All my items", which turns both on. On, the list SHALL show only the active items the viewer is responsible for, in the same order, and SHALL say so when there are none. The toggles SHALL be in neither the address nor remembered storage, and SHALL leave the counts, the new marks and the closed count unchanged.

#### Scenario: Only the viewer's items are shown

- **WHEN** a member responsible for one of three active tasks and none of two active problems turns "Only mine" on over both lists
- **THEN** the tasks list shows only that task, the problems list says no problems are assigned to the viewer, and each list still counts all its active items

#### Scenario: Each list has its own toggle

- **WHEN** a member turns "Only mine" on over the tasks
- **THEN** the problems list still shows every active problem

#### Scenario: The toggle starts off

- **WHEN** a member turns "Only mine" on, leaves the board and opens it again, or reloads it
- **THEN** the toggle is off and every active item is listed

#### Scenario: The toggle states its state

- **WHEN** "Only mine" is on
- **THEN** the toggle is announced as pressed, and the lists are not told apart by colour alone

#### Scenario: The dashboard's All my items turns it on

- **WHEN** a member opens a team's board from "All my items" on the dashboard
- **THEN** both toggles are on and both lists show only the viewer's active items; reloading the board turns them off

## REMOVED Requirements

### Requirement: Problems and tasks are added and changed in a dialog

**Reason**: The stage is no longer moved by activating its symbol, which moved it by accident.
**Migration**: "An entry is changed from its menu".

### Requirement: A step from the list shows that it is saving

**Reason**: The stage control is replaced by the entry's menu.
**Migration**: "A stage change from the menu shows that it is saving".

### Requirement: A step from the list can be undone

**Reason**: Undo made up for an accidental click on the stage. A stage is now chosen by name, and the same menu changes it back.
**Migration**: None; closing an item still asks first.

### Requirement: Focus has a place after an item closes

**Reason**: The stage control the focus returned to is replaced by the entry's menu.
**Migration**: "Focus stays in the list after an item closes".

### Requirement: The board shows only the viewer's items on request

**Reason**: The frame draws the toggle over each list, so each filters its own.
**Migration**: "Each list shows only the viewer's items on request".
