## MODIFIED Requirements

### Requirement: Recording a RAG value in the recording view

The recording view SHALL offer, for a RAG metric, a group of three buttons, Green, Amber and Red, in place of the number field, and no menu for a colour set by hand. None SHALL be pressed where nothing is recorded; pressing the pressed one SHALL clear the status, with the previous meeting's status named as another metric's previous number is.

#### Scenario: Green is recorded at once

- **WHEN** a member presses "Green" on a RAG metric's row
- **THEN** it is recorded, and the row says it was saved

#### Scenario: The week starts without a status

- **WHEN** the recording view is opened for a meeting with no value for a RAG metric that was red at the previous one
- **THEN** none of its buttons is pressed and its comment is empty, and the row names "Red" as the previous value

#### Scenario: No Status list

- **WHEN** the recording view is opened for a board with a RAG metric
- **THEN** its row has the three buttons, named after the metric, and no status menu

### Requirement: Red and Amber wait for their comment

While a RAG metric's row has Red or Amber chosen and no comment, the recording view SHALL record nothing and SHALL say on the row's message line that a comment is needed.

#### Scenario: Red waits for its comment

- **WHEN** a member presses "Red" on a row with no comment
- **THEN** nothing is recorded, and the row says a comment is needed

#### Scenario: The comment completes it

- **WHEN** the member then types a comment and leaves the field
- **THEN** red is recorded with that comment, and the message is gone
