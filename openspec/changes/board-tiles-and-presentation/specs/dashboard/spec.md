## MODIFIED Requirements

### Requirement: My teams on the dashboard

The system SHALL list, in a section "My teams", every team the viewer is a member of, in the order of their next meeting. Each row SHALL show the team's name, the viewer's role, how many members it has, its schedule or that it has none, and its problems and tasks: active ones split into not started and in progress, overdue ones, and closed ones of all time. The whole row SHALL lead to the team's board; the closed figure SHALL lead to its Archived view.

#### Scenario: Teams are listed in order of their next meeting

- **WHEN** the viewer is a member of three teams, two with a next meeting on different dates and one with none
- **THEN** all three are listed, the soonest first and the one without a meeting last

#### Scenario: A row leads to the team's board

- **WHEN** the viewer chooses a team's row in "My teams"
- **THEN** the team's board is displayed

#### Scenario: The closed figure leads to the archive

- **WHEN** the viewer chooses the closed figure of a team's row
- **THEN** the team's board is displayed in its Archived view

#### Scenario: The problems and tasks are counted per team

- **WHEN** one of the viewer's teams has one problem at `not_started`, two tasks at `do`, one task at `check` whose due date has passed and three closed problems, and a team they do not belong to has active items
- **THEN** that team's row reads 4 active (1 not started, 3 in progress), 1 overdue and 3 closed, and no figure counts the other team's items

#### Scenario: The viewer's role is shown per team

- **WHEN** the viewer leads one team, is a deputy of a second and an ordinary member of a third
- **THEN** the summary carries the role codes `leader`, `deputy` and `member` for them respectively, and the rows show "Leader", "Leader deputy" and "Member" in English and "Lider", "Zastępca lidera" and "Członek" in Polish

#### Scenario: A team's size and schedule are shown

- **WHEN** the viewer leads a team of four that meets on Mondays at 09:30, and the dashboard is displayed in Polish
- **THEN** its row reads "Lider · 4 osoby · spotkania w poniedziałki o 09:30"

#### Scenario: A team with no meeting and no schedule

- **WHEN** a team of the viewer has no meeting dated today or later and its board has no schedule
- **THEN** the team is listed saying that it has no schedule

#### Scenario: An opened meeting comes before the proposal

- **WHEN** a team meets on Wednesdays and has opened a meeting for this Thursday
- **THEN** its next meeting is this Thursday's, and "Upcoming meetings" lists Thursday's meeting and, after it, next Wednesday as not yet opened

#### Scenario: A viewer on no team

- **WHEN** the dashboard is displayed to a person who is a member of no team
- **THEN** it says in the active language that they belong to no team yet, with a link to the team list, and shows no meeting rows and no team rows

## ADDED Requirements

### Requirement: A team page's back link

The meetings page, the members page, the metric settings page and the projects and products page SHALL each carry a back link that returns to the screen the page was opened from and names it in the active language. With no recorded origin, the back link SHALL lead where it does by default: the team list, or the board from the metric settings page. The board SHALL carry no back link: the application's header leads to the dashboard and to every team.

#### Scenario: A page leads back to the screen it was opened from

- **WHEN** a person opens a team's metric settings page from Team metrics and follows its back link
- **THEN** the link returns them to Team metrics

#### Scenario: A page opened from the board leads back to the board

- **WHEN** a person opens a team's meetings page from the board showing an earlier meeting and follows the meetings page's back link
- **THEN** the link reads "Back to the board" and returns to that board, on that meeting

#### Scenario: The board carries no back link

- **WHEN** a person opens a team's board from My teams
- **THEN** the board shows no back link, and the header's Teams tab is the one selected

#### Scenario: A page with no recorded origin falls back to its default

- **WHEN** a person opens a team's meetings page, members page or projects and products page from a bookmark, and a team's metric settings page from a bookmark
- **THEN** the first three read "Back to the teams" and lead to the team list, and the metric settings page reads "Back to the board" and leads to that team's board

#### Scenario: The projects and products page leads back to the team list

- **WHEN** a person opens a team's projects and products page from the team list and follows its back link
- **THEN** the link reads "Back to the teams" and returns them to the team list

#### Scenario: The back link reads in Polish

- **WHEN** the active language is Polish and a person opens a team's meetings page from the board
- **THEN** the back link names the board in Polish, taken from the Polish catalogue

## REMOVED Requirements

### Requirement: A team's pages lead back to where they were opened from

**Reason**: The board is redrawn without a back link; the application's header leads everywhere it led.
**Migration**: "A team page's back link" for the other pages.
