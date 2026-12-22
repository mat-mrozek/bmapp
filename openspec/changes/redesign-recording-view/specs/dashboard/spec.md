## MODIFIED Requirements

### Requirement: Check readiness from a meeting row

The system SHALL offer "Check readiness" on the nearest opened row of "Upcoming meetings", to every member. Choosing it SHALL open the recording view of that meeting, which says who still owes data. Another row and a row not yet opened SHALL NOT offer it.

#### Scenario: The readiness of a coming meeting is checked

- **WHEN** the viewer chooses "Check readiness" on the row of next Monday's opened meeting, the nearest one
- **THEN** the recording view of that meeting is displayed with its readiness panel

#### Scenario: Every member is offered it

- **WHEN** a member who does not host the nearest meeting views its row
- **THEN** the row offers "Check readiness"

#### Scenario: A proposed row does not offer it

- **WHEN** a row is proposed by the schedule and not yet opened, or is an opened row after the nearest one
- **THEN** it offers no "Check readiness"

### Requirement: The viewer's tasks before a meeting

The system SHALL show in an expanded meeting row the viewer's tasks for it: the active metrics they own with no value there, and its pulse check while they have not answered it. One metric SHALL be its own task; two or more SHALL be one task counting them and naming the first two. Each task SHALL show an icon of its kind and its action. The tasks SHALL be named for assistive technology.

#### Scenario: A single missing value is named

- **WHEN** the viewer owns the RAG metric "Status projektu" of project PC-2026-07 with no value at the meeting, and the dashboard is displayed in Polish
- **THEN** a task reads "Wpisz status RAG" and "PC-2026-07 · Status projektu · jesteś właścicielem", and its action "Wpisz wynik" opens the recording view of that meeting

#### Scenario: Several missing values are one task

- **WHEN** the viewer owns three metrics with no value at the meeting, and the dashboard is displayed in Polish
- **THEN** one task reads "Wpisz 3 wyniki", names the first two metrics "i 1 więcej", and its action "Wpisz wyniki" opens the recording view

#### Scenario: The pulse check is a task until answered

- **WHEN** the viewer has not answered the meeting's pulse check and chooses the task's "Fill in"
- **THEN** the team's board is displayed in the pulse check view of that meeting with the answer form showing; once they have answered, the task is no longer listed

#### Scenario: The tasks are named for assistive technology

- **WHEN** an expanded row with tasks is read by assistive technology in Polish
- **THEN** the tasks are announced as a list named "Twoje zadania przed spotkaniem"
