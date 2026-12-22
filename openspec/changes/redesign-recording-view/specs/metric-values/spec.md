## ADDED Requirements

### Requirement: The recording view is filtered

The recording view SHALL offer a filter between the viewer's own metrics, the ones still without a value and all of them, each captioned with its count; at a meeting that takes no values, between the viewer's own and all. At a meeting that takes values it SHALL start on the viewer's own when they own one, otherwise on the missing ones, or on all when none is missing; at any other meeting it SHALL start on all. A row listed as missing SHALL stay listed once its value is recorded, until the filter is chosen again. The filter SHALL be in neither the address nor remembered storage. With nothing to list it SHALL say so.

#### Scenario: An owner starts on their own metrics

- **WHEN** a member who owns two of a board's seven metrics opens the recording view of the coming meeting
- **THEN** those two are listed, and the filter reads "Mine · 2", "Missing · 5" and "All · 7" with five values missing

#### Scenario: Someone who owns nothing starts on what is missing

- **WHEN** a member who owns no metric opens the recording view of a meeting with three values missing
- **THEN** the three metrics without a value are listed

#### Scenario: A recorded row does not vanish

- **WHEN** a member records the value of a metric listed under "Missing"
- **THEN** its row stays where it was, and the filter counts one fewer missing

#### Scenario: A meeting that takes no values has no missing filter

- **WHEN** the recording view of a frozen meeting is displayed
- **THEN** the filter offers "Mine" and "All" and starts on "All"

### Requirement: Finishing the recording

The recording view of a meeting that takes values, or is being corrected, SHALL have one primary action, "Done". It SHALL wait for saves under way, return to the board on that meeting and say there how many values were recorded in this visit and how many are still missing, with a way back to the recording view. While a row holds something that was not saved, "Done" SHALL stay on the page and put the focus on that row. A viewer who may only read SHALL be offered the way back to the board instead.

#### Scenario: Done says what was recorded

- **WHEN** a member records two values at a meeting where three were missing and chooses "Done"
- **THEN** the board of that meeting is displayed with a message that 2 values were recorded and 1 is still missing

#### Scenario: Done with nothing recorded

- **WHEN** a member chooses "Done" without having changed anything
- **THEN** the board is displayed with no message

#### Scenario: Done does not lose an unsaved row

- **WHEN** a member types text that is not a number and chooses "Done"
- **THEN** the page stays, and the focus is on that number field

#### Scenario: A reader goes back to the board

- **WHEN** a member opens the recording view of a frozen meeting
- **THEN** "Back to the board" leads to the board of that meeting, and no "Done" is offered

### Requirement: A correction starts with its reason

At a frozen meeting an administrator SHALL give the reason for the correction before any field can be changed. A corrected row SHALL say what the value was, what it is now and that it was logged.

#### Scenario: The fields wait for the reason

- **WHEN** an administrator opens the recording view of a frozen meeting
- **THEN** the fields cannot be changed until a reason is typed

#### Scenario: A correction is named on its row

- **WHEN** an administrator who gave a reason changes 99.8 to 99.6 and leaves the field
- **THEN** the row says that the value was corrected from 99.8 to 99.6 and logged

### Requirement: The two meetings that take values lead to each other

The recording view of one of the two meetings that take values SHALL lead to the other's, naming its date.

#### Scenario: The latest held meeting is one step away

- **WHEN** a member who may record opens the recording view of the coming meeting while the meeting of 8 December can still be edited
- **THEN** a link names 08.12 and leads to that meeting's recording view

### Requirement: The recording view is a page of its own

The system SHALL give the recording view an address of its own naming the meeting, so that it can be opened directly and survives a reload. An address of the board that asked for the recording view, or for the readiness panel, SHALL lead there. An address asking for the recording view of a meeting that cannot be edited SHALL open it read-only, as the recording view does for such a meeting.

#### Scenario: The recording view is opened from its address

- **WHEN** a member opens the address of a team's recording view naming next Wednesday's meeting
- **THEN** the recording view of next Wednesday's meeting is displayed, ready for values

#### Scenario: The recording view survives a reload

- **WHEN** a member opens the recording view on the board and the address is reloaded
- **THEN** the recording view of the same meeting is displayed again

#### Scenario: The board's earlier address leads to the recording view

- **WHEN** a visitor opens an address of the board that asks for the recording view of a meeting, or for its readiness panel
- **THEN** the recording view of that meeting is displayed

### Requirement: The problems and tasks have a column of their own

The system SHALL show the problems and tasks in a column of a fixed width beside the tiles, which take the rest of the window, and below them in a window too narrow for both.

#### Scenario: The lists stand beside the tiles

- **WHEN** a team's board with at least three metrics in a group is opened in a window 1440 pixels wide
- **THEN** three tiles stand in a row, and the problems and tasks stand to their right in a column 440 pixels wide

## MODIFIED Requirements

### Requirement: The recording view

The system SHALL present a meeting's values on a page of their own: which meeting it is and whether it takes values, and a table listing the active metrics, one row per metric and one column each for the metric, its value, its status, its comment and whether it was saved. A row SHALL name the metric's target, where amber begins, its previous value and its owner. The metrics SHALL be listed under the board's groups, in the board's order, the ungrouped ones last under a heading of their own. A metric hidden on the board SHALL be listed like any other, under its group. At a meeting that takes values each row SHALL have fields for the value, the comment and a colour set by hand. A team with no metrics SHALL be told so, with the way to the metric settings for a viewer who may configure them. A row's message SHALL be shown on a line of its own under the row, as wide as the table. Numbers SHALL be entered and shown in the active language's format.

#### Scenario: A number is typed in the Polish format

- **WHEN** a member types `95,3` into a metric's number while the interface is in Polish
- **THEN** 95.3 is recorded, and shown as `95,3`

#### Scenario: A hidden metric is recorded

- **WHEN** the recording view is opened for a meeting of a board with a hidden metric
- **THEN** the hidden metric has its row with fields for the number, the status and the comment, and a number typed there is recorded

#### Scenario: A frozen meeting is read-only

- **WHEN** the recording view is opened for a meeting that cannot be edited, by someone who is not an administrator
- **THEN** the values are shown without fields to change them

#### Scenario: The fields line up in columns

- **WHEN** the recording view is displayed for metrics whose names and units differ in length
- **THEN** it is a table with the column headers Metric, Value, Status, Comment and a column for the row's state, and every metric's number field, status list and comment field sit in the same column as the others'

#### Scenario: Each field is named after its metric

- **WHEN** the recording view is displayed
- **THEN** no field label is repeated on each row, and each metric's number field, status list and comment field has an accessible name that includes the metric's name

#### Scenario: A frozen meeting uses the same columns

- **WHEN** the recording view is opened read-only for a meeting that cannot be edited
- **THEN** its values are shown in the same table columns as when they can be edited

#### Scenario: A narrow screen stacks each metric

- **WHEN** the recording view is displayed narrower than 40rem
- **THEN** each metric is shown as a card with its fields stacked and labelled, and the page does not scroll sideways

#### Scenario: The metrics are listed under their groups

- **WHEN** the recording view is opened for a board with the groups "Delivery" and "Quality", in that order, and one ungrouped metric
- **THEN** the table lists the metrics of "Delivery" under its heading, then those of "Quality" under its heading, each in the board's order, then the ungrouped metric under the heading for metrics in no group

#### Scenario: A hidden metric is listed under its group

- **WHEN** the recording view is opened for a board whose group "Quality" holds a hidden metric and a shown one
- **THEN** both are listed under the heading "Quality", in the board's order

#### Scenario: A group with only hidden metrics

- **WHEN** a group's metrics are all hidden on the board
- **THEN** the board shows no section for the group, and the recording view lists the group with its metrics

#### Scenario: A metric's details stay on one line

- **WHEN** the recording view is displayed in a window 1440 pixels wide for a metric whose target, amber boundary, previous value and owner together take 70 characters
- **THEN** they are shown on one line

#### Scenario: A row's message spans the table

- **WHEN** a number that is not a number is typed into a row and the field is left
- **THEN** the message is shown on a line under that row, as wide as the table, and the row's other cells keep their width

#### Scenario: A team without metrics

- **WHEN** the recording view is opened for a team with no active metric, by its leader and then by a member who may not configure the board
- **THEN** both are told that the team has no metrics yet, and only the leader is offered the way to the metric settings

### Requirement: The recording view's fields

The system SHALL size a metric's number field for ten characters, with its unit beside it. On the row of a metric that holds a number, its status SHALL be shown as a chip in words and colour, which opens a menu of Automatic, Green, Amber and Red, in that order. A colour set by hand SHALL be said in the chip. Automatic means no colour set by hand. While green, amber or red is chosen without a comment, the row SHALL be sent nowhere and SHALL say that a comment is needed; the comment completes it.

#### Scenario: A status is set by hand with the toggle

- **WHEN** a member chooses "Red" from the menu of a metric's status, types a comment and leaves the field
- **THEN** the value is recorded with red set by hand, and the chip reads "Red · by hand"

#### Scenario: The list defaults to Automatic

- **WHEN** the menu of a metric whose colour was not set by hand is opened
- **THEN** Automatic is the one marked as chosen, and the menu offers Automatic, Green, Amber and Red in that order

#### Scenario: The colours are shown in colour

- **WHEN** a metric's status menu is opened
- **THEN** Green, Amber and Red each show the icon of their status in its colour beside the word

#### Scenario: Automatic clears a status set by hand

- **WHEN** a member chooses "Automatic" on a metric whose colour was set by hand
- **THEN** the value is recorded with no colour set by hand, and its status is computed from its threshold

#### Scenario: The number field fits ten characters

- **WHEN** the recording view is displayed
- **THEN** each number field is wide enough for ten characters and no wider than twelve

#### Scenario: A colour set by hand waits for its comment

- **WHEN** a member chooses "Red" on a row with a number and no comment
- **THEN** nothing is sent, the row says that a comment is needed, and the comment field is marked

## REMOVED Requirements

### Requirement: The recording view has its own address

**Reason**: The recording view is no longer a mode of the board.
**Migration**: Replaced by "The recording view is a page of its own".

### Requirement: The problems and tasks stand beside the tiles

**Reason**: The board no longer turns into a listing of values, so its columns no longer depend on one.
**Migration**: Replaced by "The problems and tasks have a column of their own".
