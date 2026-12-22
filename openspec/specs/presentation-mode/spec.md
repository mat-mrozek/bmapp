# presentation-mode Specification

## Purpose

Shows a team's board to a room or on a shared screen during its meeting: one meeting at a time, without the application's navigation, in larger tiles and wider lists than the board's own page.

## Requirements

### Requirement: The presentation mode is a page of its own

The system SHALL present a team's board in a presentation mode at an address of its own that names the meeting and the view. It SHALL be opened from the board on the meeting the board shows, by anyone who may read the board. It SHALL carry the company's declarations and, in place of the application's header, a bar with the team's name, the meeting shown with controls for the previous and the next one, the views Metrics, Problems and tasks and Pulse Check with their counts, the theme, "Hide names" and "End presentation". It SHALL offer no filled action. It SHALL NOT switch the browser to full screen.

#### Scenario: The presentation opens on the board's meeting

- **WHEN** a viewer chooses "Presentation mode" on the board showing an earlier meeting
- **THEN** that meeting's metrics are presented, with the presentation bar and without the application's header

#### Scenario: Ending returns to the board

- **WHEN** the viewer moves to the previous meeting in the presentation and chooses "End presentation", or presses Escape
- **THEN** the team's board is displayed on the meeting last presented

#### Scenario: Escape closes what is open first

- **WHEN** the viewer presses Escape while a metric's detail or a menu is open over the presentation
- **THEN** only the detail or the menu closes, and the presentation stays

#### Scenario: The view survives a reload

- **WHEN** the presentation shows the pulse check of a meeting and the page is reloaded
- **THEN** the pulse check of that meeting is presented again

#### Scenario: The bar counts what each view holds

- **WHEN** a meeting with 7 of 7 values, 6 active problems and tasks and 4 of 4 answers is presented
- **THEN** the views read "Metrics · 7/7", "Problems and tasks · 6" and "Pulse Check · 4/4"

#### Scenario: A team without meetings

- **WHEN** the presentation address of a team that has opened no meeting is opened
- **THEN** it says the team has no meetings yet and offers to end the presentation

#### Scenario: A meeting that cannot be loaded can be tried again

- **WHEN** the meeting's board cannot be loaded in the presentation
- **THEN** it says so and offers "Try again", and the bar stays usable

### Requirement: The presented metrics

The presentation SHALL show the statuses summed up, the filter between all tiles and those that need attention, starting on all, and the board's tiles under their groups in the board's order, up to four in a row in a window 1920 pixels wide, short groups side by side. A tile SHALL open the metric's detail as on the board.

#### Scenario: Four tiles fit in a row

- **WHEN** a meeting whose groups hold three, two and two metrics is presented in a window 1920 pixels wide
- **THEN** the first group stands in a row of its own, and the other two stand side by side in the next

#### Scenario: Only what needs attention is presented

- **WHEN** the viewer chooses "Needs attention" at a meeting with one red and two amber metrics out of seven
- **THEN** those three tiles are presented under their groups, and a group with none is left out

### Requirement: The presented problems and tasks

The presentation SHALL show the active problems and tasks in two columns with the board's own controls, sum them up as problems, tasks and overdue ones, and offer a filter between all and the overdue ones, starting on all.

#### Scenario: The items are summed up

- **WHEN** a team with three active problems and three active tasks, two of the six overdue, is presented
- **THEN** it reads "3 problems", "3 tasks" and "2 overdue", and both lists are shown side by side

#### Scenario: Only the overdue items are presented

- **WHEN** the viewer chooses "Overdue"
- **THEN** each list shows only its overdue items, and a list with none says so

#### Scenario: A stage is changed during the meeting

- **WHEN** a member changes a task's stage from its menu in the presentation
- **THEN** the list shows the new stage without leaving the presentation

### Requirement: The presented pulse check

The presentation SHALL show the results of the meeting's pulse check: how many answered and who has not, the average as a number out of 5 with its status in words and its change since the previous meeting with answers, the distribution, the trend, and the answers to a viewer permitted to read them. It SHALL NOT offer the answer form.

#### Scenario: The results are presented

- **WHEN** a member presents a meeting whose 4 members answered 5, 4, 3 and 3, after an average of 3.50 at the previous one
- **THEN** it reads "4 of 4", "3.75 out of 5" with the status "Amber" and "+0.25" against the previous meeting's date, and lists the four answers

#### Scenario: A viewer who may not read the answers

- **WHEN** the pulse check is presented by a viewer who may not read individual answers
- **THEN** the cards and the trend are shown, and no answer is

#### Scenario: Nobody has answered

- **WHEN** the pulse check of a meeting without answers is presented
- **THEN** it says that nobody has answered yet
