## Purpose

The dashboard is the page BMAPP opens at. It is the one screen that tells a person what the company is aiming at, which board meetings their teams hold next, what is still to be done for each, and which problems and tasks are theirs. It also owns the navigation shell every page is rendered inside.

## Requirements

### Requirement: The application opens at the dashboard

The system SHALL present the dashboard at the application's root address, so that it can be bookmarked and returned to. It SHALL be named "Dashboard" in English and "Pulpit" in Polish wherever the interface names it. An address the application does not recognise SHALL display the dashboard rather than an error or an empty page.

#### Scenario: The root address shows the dashboard

- **WHEN** a visitor opens the application at its root address
- **THEN** the dashboard is displayed

#### Scenario: An unknown address falls back to the dashboard

- **WHEN** a visitor opens an address the application does not recognise
- **THEN** the dashboard is displayed rather than an error page

#### Scenario: The dashboard is named in the active language

- **WHEN** the navigation is shown in English and then in Polish
- **THEN** the dashboard destination reads "Dashboard" and then "Pulpit"

### Requirement: The dashboard shows the company declarations

The system SHALL show, on every page and above the header, a declarations strip naming the company's mission, vision, values and goals in one line, each after its label. Choosing the strip SHALL open a window with the mission, the vision, the values and the goals under their headings. Lists keep the order supplied. A change of language SHALL redisplay them without a further request to the API.

#### Scenario: The declarations are displayed

- **WHEN** any page is displayed and the summary has loaded
- **THEN** the strip above the header shows the mission's sentence, the vision's sentence, the values' names and the goals, each after its label, all in the order supplied

#### Scenario: The declarations are the company's

- **WHEN** the declarations are displayed in Polish
- **THEN** the strip reads "Misja Jesteśmy po to, aby zmieniać energetykę na lepsze", "Wizja Tworzymy rozwiązania dla energetyki przyszłości", "Wartości Skuteczność · Innowacyjność · Pasja · Współdziałanie" and "Cele 2030 TTM ≤ 3 miesiące · NPS 50+ · eNPS 35+"

#### Scenario: The declarations are translated

- **WHEN** the declarations are displayed in English
- **THEN** the strip reads "Mission We are here to change the energy sector for the better", the values Effectiveness, Innovation, Passion and Collaboration after "Values", and the goals after "2030 goals"

#### Scenario: The declarations follow a language change

- **WHEN** the declarations are displayed in English and the user changes the language to Polish
- **THEN** the strip and the window are redisplayed in Polish without a further request to the API

#### Scenario: The window shows the declarations in full

- **WHEN** the visitor chooses the declarations strip, in Polish
- **THEN** a window titled "Misja, wizja, wartości i cele" shows the mission under "Misja", the vision under "Wizja", the values under "Nasze wartości" and the goals under "Cele do 2030 roku", and Escape or its close button closes it and returns the focus to the strip

### Requirement: The dashboard lists the viewer's board meetings

The system SHALL show a section "Upcoming meetings" listing, from the viewer's teams' meetings that still take values and are dated today or later, the three that start soonest, and each team's next free date its schedule proposes after them, marked as not yet opened. Each row SHALL show its team and its date and start time. An opened row SHALL show its host and, in words and as a bar, its values and pulse answers of how many, and how many people still owe data.

#### Scenario: Today's and the next meeting are listed

- **WHEN** a team of the viewer holds a meeting today and has opened one for next week
- **THEN** both are listed, today's first, each with its host, its recording progress and its pulse check progress

#### Scenario: Last week's meeting is not listed

- **WHEN** a team's latest meeting was yesterday and it has opened none since
- **THEN** yesterday's meeting is not listed, and the date its schedule proposes is listed instead if it has a schedule

#### Scenario: A proposed date is listed as not yet opened

- **WHEN** a team meets on Mondays and has opened no meeting dated today or later, and the dashboard is displayed in Polish
- **THEN** the proposed Monday is listed at the schedule's start time reading "termin z harmonogramu, jeszcze nieotwarte", with no host, no progress and no count of people owing data

#### Scenario: Meetings of several teams are interleaved

- **WHEN** the viewer is a member of two teams whose next meetings fall on Tuesday and on Monday
- **THEN** Monday's row is listed before Tuesday's

#### Scenario: At most three meetings are listed

- **WHEN** the viewer's teams have five meetings coming up between them
- **THEN** the three that start soonest are listed, and a link "All meetings · 5" leads to My meetings

#### Scenario: Three meetings need no link to more

- **WHEN** the viewer's teams have exactly three meetings coming up between them
- **THEN** all three are listed and no link to more is shown

#### Scenario: Recording progress and the pulse check are stated in words

- **WHEN** a meeting has values for 12 of 14 active metrics and 4 of the team's 6 members have answered its pulse check, and the dashboard is displayed in Polish
- **THEN** the row reads "Wyniki 12 z 14 · Pulse Check 4 z 6", not by colour alone, beside a bar of its progress

#### Scenario: The people owing data are counted, not named

- **WHEN** three people owe data for a meeting listed on the dashboard
- **THEN** the row reads that 3 people still owe data, and names none of them

#### Scenario: Nothing is coming up

- **WHEN** none of the viewer's teams has a meeting dated today or later or a schedule
- **THEN** the section says in the active language that no board meeting is coming up

### Requirement: Start a meeting from a meeting row

The system SHALL offer "Start meeting" only on an opened row dated today, in place of "Open board". Choosing it SHALL open the team's board on that meeting. Starting SHALL record nothing about the meeting.

#### Scenario: Today's meeting can be started

- **WHEN** the viewer chooses "Start meeting" on today's row of a team
- **THEN** that team's board is displayed on today's meeting

#### Scenario: A later meeting cannot be started yet

- **WHEN** an opened row is dated after today
- **THEN** it offers "Open board" and no "Start meeting"

#### Scenario: Start meeting is the row's default

- **WHEN** today's row is the nearest meeting and the viewer still has a task for it
- **THEN** "Start meeting" is the filled action, the task's action is outlined, and the row offers no "Open board"

### Requirement: The items assigned to the viewer

The system SHALL list, in a section "Assigned to me" with their count, the active problems and tasks the viewer is responsible for, on any team, by due date with undated ones last, at most five. Each SHALL show its kind, its summary as typed, its due date and the metric it concerns when it has them, and its PDCA stage in words. An overdue item SHALL be marked in words. An item's summary SHALL lead to its entry on its team's board.

#### Scenario: Assigned items are shown in detail

- **WHEN** the viewer is responsible for a problem about the metric "Dostępność systemu" due on 18.12 at the stage `check`, and for a task with no due date, and the dashboard is displayed in Polish
- **THEN** the problem is listed first reading "Problem · termin 18.12 · Dostępność systemu" beside the stage "Check – weryfikacja", the task after it, and the section counts 2 items

#### Scenario: An overdue item is distinguished

- **WHEN** an assigned item's due date has passed and another item's has not
- **THEN** the overdue item says in words that it is overdue, and the other does not

#### Scenario: Only the viewer's active items are listed

- **WHEN** the viewer is responsible for an active task and a closed problem, and another member is responsible for an active problem of the same team
- **THEN** only the active task is listed

#### Scenario: An assigned item leads to its list

- **WHEN** the viewer chooses an assigned task
- **THEN** the board of that task's team is displayed with its tasks list and that task's entry in view, the entry marked as the item asked for and focused

#### Scenario: An assigned item's stage is shown, not operated

- **WHEN** the dashboard lists an item assigned to the viewer at the stage `do`
- **THEN** its stage is named in words beside its PDCA symbol, and choosing the stage changes nothing: a stage is changed only from the item's menu

#### Scenario: At most five are listed

- **WHEN** the viewer is responsible for six active items, four on one team and two on another
- **THEN** the first five are listed, the section counts 6, and a link "All my items" leads to the first team's board with "Assigned to me" on

#### Scenario: The viewer has no assigned items

- **WHEN** the dashboard is displayed and the viewer has no items assigned
- **THEN** a message in the active language says so, and no empty list is shown

### Requirement: The dashboard is supplied by a single authenticated summary

The system SHALL supply everything the dashboard displays through one read-only request that requires authentication, refused as the `authentication` capability requires. It SHALL carry the viewer's identity, the declarations, the viewer's teams with their member counts and problem and task figures, their board meetings with the active metrics the viewer owns at each opened one, and the items assigned to the viewer.

#### Scenario: The summary is returned

- **WHEN** the dashboard summary is requested by an authenticated caller
- **THEN** it is returned successfully, carrying the caller's identity, the declarations, the teams with their figures, the board meetings and the assigned items

#### Scenario: The summary requires authentication

- **WHEN** the dashboard summary is requested with no credentials
- **THEN** it is refused with HTTP 401 and the code `auth.token_missing`, and no summary is returned

#### Scenario: The identity is the authenticated caller's

- **WHEN** the dashboard summary is requested by two callers authenticated as different people
- **THEN** each response carries the identity of the caller that requested it

#### Scenario: The summary changes nothing

- **WHEN** the dashboard summary is requested for a viewer whose team has a schedule and no meeting opened ahead
- **THEN** the proposed meeting is returned and no meeting is opened

#### Scenario: The viewer's own metrics are returned per meeting

- **WHEN** the viewer owns two active metrics of their team, one with a value at the opened meeting and one without, owns a retired one, and another member owns a third
- **THEN** that meeting carries the viewer's two active metrics, each with its name, its project's code or product's name, its value domain and whether it has a value, and neither the retired nor the other member's metric; a proposed meeting carries none

### Requirement: The summary is language-neutral

The summary SHALL return the declarations in both English and Polish, and text a person typed as it was typed. A state from a fixed set, such as a role, an item's kind or stage, or a metric's value domain, SHALL be a stable code the interface translates. An instant SHALL be ISO 8601 in UTC, a date an ISO 8601 calendar date and a time of day ISO 8601. No text formatted for display SHALL be returned instead.

#### Scenario: Prose carries both languages

- **WHEN** the dashboard summary is returned
- **THEN** the mission, the vision, every value's name and every goal each carry an English and a Polish text, and neither is empty, and every goal group carries its year as a number

#### Scenario: An assigned item's summary is returned as typed

- **WHEN** the dashboard summary is returned to a person responsible for a task whose summary was typed in Polish
- **THEN** that item's summary is the Polish text as typed, once

#### Scenario: States are returned as codes

- **WHEN** the dashboard summary is returned
- **THEN** each team's role, each item's kind and stage, and each owned metric's value domain are stable codes drawn from a fixed set, and no text intended for display accompanies them

#### Scenario: Times are returned as ISO 8601

- **WHEN** the dashboard summary is returned
- **THEN** every meeting start is an ISO 8601 instant in UTC alongside its calendar date and time of day in Europe/Warsaw, every due date is an ISO 8601 calendar date, and none is formatted for display

### Requirement: The dashboard identifies the signed-in person

The system SHALL display the signed-in person's display name, as the `team-membership` capability defines it, in the header's account control on every page, taken from the current user the `authentication` capability returns. The dashboard summary SHALL carry the same display name and its initials. The account control's menu SHALL show their email and let them sign out. A person who is not signed in SHALL be offered the sign-in and SHALL NOT be shown an identity.

#### Scenario: The identity is displayed

- **WHEN** a page is displayed to `jan.kowalski@example.com`, with nothing stored as a name
- **THEN** "Jan Kowalski" is shown in the header's account control, and its menu shows `jan.kowalski@example.com`

#### Scenario: Stored names give the initials

- **WHEN** the summary is loaded for a person whose stored name and surname are "Adam" and "Wałek"
- **THEN** the header shows "Adam Wałek" and the summary carries the initials "AW"

#### Scenario: A session is offered

- **WHEN** any page of the application is displayed to a signed-in person
- **THEN** an account control is offered from which they can sign out

#### Scenario: No identity is shown when signed out

- **WHEN** any page of the application is displayed to a person who is not signed in
- **THEN** no identity is shown and the sign-in is offered

### Requirement: The dashboard reports loading and failure

The system SHALL show placeholders in place of the dashboard's sections while its summary is fetched, and say so to assistive technology in the active language. If the request fails it SHALL say in a message that the dashboard could not be loaded and offer "Try again". The declarations strip, the navigation, the language and theme controls SHALL stay usable.

#### Scenario: The dashboard reports that it is loading

- **WHEN** the dashboard is displayed and its summary has not yet arrived
- **THEN** placeholders stand in for the sections, and a loading message in the active language is announced

#### Scenario: The dashboard reports a failure

- **WHEN** the dashboard summary cannot be fetched
- **THEN** a failure message in the active language is shown with "Try again", and the navigation, language and theme controls remain usable

#### Scenario: Trying again after a failure

- **WHEN** the summary could not be fetched and the viewer chooses "Try again" once the server answers again
- **THEN** the summary is requested again and the dashboard is displayed

### Requirement: Every page carries the navigation menu

The system SHALL present on every page a header naming, in this order, Dashboard and Teams, and Administration for an administrator only, and identifying the one shown. Choosing Dashboard or Administration SHALL display it and change the address without reloading the application; Teams opens a menu. No archive destination SHALL be offered: each board keeps its own Archived view.

#### Scenario: The top-level destinations

- **WHEN** the header is displayed in English to a person who is not an administrator
- **THEN** it names Dashboard and Teams, in that order, and names neither Administration, My teams, My meetings, My pulse check, Configuration nor any archive

#### Scenario: Administration is offered to administrators

- **WHEN** the header is displayed to an administrator and they choose Administration
- **THEN** Administration is named after Teams, the metric types page is displayed at `/metric-types`, and Administration is identified as the current destination

#### Scenario: A personal page keeps its own address

- **WHEN** a visitor opens My meetings at its address and then reloads the page
- **THEN** My meetings is displayed again at its own address, and the header identifies Dashboard as the current destination

### Requirement: My teams

The system SHALL present, at its own address, every team the viewer is a member of, ordered as the dashboard orders them, each with its name, the viewer's role, its schedule or that it has none, and its next meeting, and with links to its board, its meetings, its members and its metric settings. A viewer of no team SHALL be told so.

#### Scenario: The viewer's teams are listed with their links

- **WHEN** a member of two teams, leading one of them, opens My teams
- **THEN** both teams are listed with their role, schedule and next meeting, each linking to its board, meetings, members and metric settings

#### Scenario: A viewer of no team

- **WHEN** a signed-in person who belongs to no team opens My teams
- **THEN** the page says they do not belong to any team yet

### Requirement: My meetings

The system SHALL present, at its own address, the meetings of every team the viewer is a member of: the upcoming ones soonest first, apart from the past ones, most recent first. Each SHALL show its team, its date, its start time and its host, and SHALL lead to that team's board at that meeting. A viewer of no team SHALL be told there are no meetings.

#### Scenario: Meetings of several teams are shown together

- **WHEN** a member of two teams, each with a meeting next week and one last week, opens My meetings
- **THEN** the two upcoming meetings are shown soonest first with their team names, apart from the two past meetings shown most recent first

#### Scenario: A meeting leads to its board

- **WHEN** the viewer chooses a meeting on My meetings
- **THEN** that team's board is displayed on that meeting

### Requirement: My pulse check

The system SHALL present, at its own address, for every team the viewer is a member of, the meetings that take pulse answers, each saying whether the viewer has answered and offering to answer or to change the answer, and a link to the team's pulse check results. A team with no meeting taking answers SHALL say so.

#### Scenario: An unanswered pulse check is offered

- **WHEN** a member who has not answered the pulse check for their team's coming meeting opens My pulse check
- **THEN** that meeting is listed as not answered with an action to answer, and choosing it opens the board's answer form for that meeting

#### Scenario: An answered pulse check can be changed

- **WHEN** a member who has answered for their team's coming meeting opens My pulse check
- **THEN** that meeting is listed as answered with an action to change the answer

### Requirement: Team metrics

The system SHALL present, at its own address, the registered teams, those the viewer is a member of first, each leading to that team's metric settings.

#### Scenario: A team is chosen for its metric settings

- **WHEN** a leader opens Team metrics and chooses their team
- **THEN** that team's metric settings page is displayed

#### Scenario: The viewer's own teams come first

- **WHEN** a member of one team opens Team metrics while three teams are registered
- **THEN** all three are listed, their own team first

### Requirement: A team's pages lead back to where they were opened from

The board, the meetings page, the members page, the metric settings page and the projects and products page SHALL each carry a back link that returns to the screen the page was opened from and names it in the active language. The board SHALL keep that origin while its own view changes. With no recorded origin, the back link SHALL lead where it does by default: the team list, or the board from the metric settings page.

#### Scenario: The board leads back to the screen it was opened from

- **WHEN** a person opens a team's board from My meetings and follows its back link
- **THEN** the link reads "Back to My meetings" and returns them to My meetings

#### Scenario: The board's own views keep the origin

- **WHEN** a person opens a team's board from the dashboard, switches to the pulse check, then to the archive, then back to the tiles
- **THEN** the back link still reads "Back to the dashboard" and returns them to the dashboard

#### Scenario: A page opened from the board leads back to the board, which still knows its origin

- **WHEN** a person opens a board from My teams, opens its meetings page from the board, follows the meetings page's back link and then the board's back link
- **THEN** the first link reads "Back to the board" and returns to that board, and the second reads "Back to My teams" and returns to My teams

#### Scenario: A page with no recorded origin falls back to its default

- **WHEN** a person opens a team's board, meetings page, members page or projects and products page from a bookmark, and a team's metric settings page from a bookmark
- **THEN** the first four read "Back to the teams" and lead to the team list, and the metric settings page reads "Back to the board" and leads to that team's board

#### Scenario: The projects and products page leads back to the team list

- **WHEN** a person opens a team's projects and products page from the team list and follows its back link
- **THEN** the link reads "Back to the teams" and returns them to the team list

#### Scenario: The back link reads in Polish

- **WHEN** the active language is Polish and a person opens a team's board from the dashboard
- **THEN** the back link names the dashboard in Polish, taken from the Polish catalogue

### Requirement: Check readiness from a meeting row

The system SHALL offer "Check readiness" on the nearest opened row of "Upcoming meetings", to every member. Choosing it SHALL open the team's board on that meeting with its readiness panel in view. Another row and a row not yet opened SHALL NOT offer it.

#### Scenario: The readiness of a coming meeting is checked

- **WHEN** the viewer chooses "Check readiness" on the row of next Monday's opened meeting, the nearest one
- **THEN** that team's board is displayed on that meeting with the readiness panel in view

#### Scenario: Every member is offered it

- **WHEN** a member who does not host the nearest meeting views its row
- **THEN** the row offers "Check readiness"

#### Scenario: A proposed row does not offer it

- **WHEN** a row is proposed by the schedule and not yet opened, or is an opened row after the nearest one
- **THEN** it offers no "Check readiness"

### Requirement: The viewer's own meetings to host are marked

The system SHALL mark, in words, a row of "Upcoming meetings" and of My meetings whose host is the viewer as hosted by them, in place of their own name, and SHALL name any other host.

#### Scenario: The host sees their meeting marked

- **WHEN** the viewer is named host of next Monday's meeting of their team
- **THEN** that row reads "You host" rather than the viewer's name, and "Prowadzisz" in Polish

#### Scenario: Another member's meeting is not marked

- **WHEN** a meeting's host is another member, whose display name is "Anna Nowak"
- **THEN** the row reads "Host: Anna Nowak" and no "You host" mark

### Requirement: The Teams menu

The system SHALL open, when Teams is chosen, a menu listing the viewer's teams, each leading to its board, and "All teams", leading to the team list. Teams SHALL tell assistive technology whether its menu is open, and SHALL be identified as the current destination on the team list and on any team's pages.

#### Scenario: The menu lists the viewer's teams

- **WHEN** a member of two teams chooses Teams and then one of the teams
- **THEN** the menu lists both teams and "All teams", assistive technology is told it is open, and the chosen team's board is displayed with Teams identified as current

#### Scenario: All teams leads to the team list

- **WHEN** a visitor chooses Teams and then "All teams"
- **THEN** the team list is displayed at `/teams` without a reload, and Teams is identified as current

#### Scenario: The teams address can be opened directly

- **WHEN** a visitor opens the teams address directly
- **THEN** the team list is displayed

### Requirement: The bars stay in view

The system SHALL keep the declarations strip and the header at the top of the window while the page beneath them scrolls.

#### Scenario: The header stays while the page scrolls

- **WHEN** a long page is scrolled to its end
- **THEN** the declarations strip and the header are still shown at the top of the window, and no part of the page covers them

### Requirement: The dashboard greets the viewer and names the day

The system SHALL title the dashboard with a greeting naming the viewer by the first word of their display name, and show today's date in words, in the active language.

#### Scenario: The viewer is greeted

- **WHEN** the dashboard is displayed in Polish to Adam Walek on Wednesday 16 December 2026
- **THEN** its title reads "Dzień dobry, Adam" and the date reads "Środa, 16 grudnia 2026"

### Requirement: How far away a meeting is

The system SHALL follow an opened meeting's date and start time with how far away it is, in brackets: today, tomorrow, or in how many days.

#### Scenario: Relative days are in brackets

- **WHEN** the viewer's teams have opened meetings today, tomorrow and in five days at 09:30, and the dashboard is displayed in Polish
- **THEN** their rows read "(dziś)", "(jutro)" and "(za 5 dni)" after the date and time

### Requirement: The viewer's tasks before a meeting

The system SHALL show in an expanded meeting row the viewer's tasks for it: the active metrics they own with no value there, and its pulse check while they have not answered it. One metric SHALL be its own task; two or more SHALL be one task counting them and naming the first two. Each task SHALL show an icon of its kind and its action. The tasks SHALL be named for assistive technology.

#### Scenario: A single missing value is named

- **WHEN** the viewer owns the RAG metric "Status projektu" of project PC-2026-07 with no value at the meeting, and the dashboard is displayed in Polish
- **THEN** a task reads "Wpisz status RAG" and "PC-2026-07 · Status projektu · jesteś właścicielem", and its action "Wpisz wynik" opens the team's board on that meeting in the recording view

#### Scenario: Several missing values are one task

- **WHEN** the viewer owns three metrics with no value at the meeting, and the dashboard is displayed in Polish
- **THEN** one task reads "Wpisz 3 wyniki", names the first two metrics "i 1 więcej", and its action "Wpisz wyniki" opens the recording view

#### Scenario: The pulse check is a task until answered

- **WHEN** the viewer has not answered the meeting's pulse check and chooses the task's "Fill in"
- **THEN** the team's board is displayed in the pulse check view of that meeting with the answer form showing; once they have answered, the task is no longer listed

#### Scenario: The tasks are named for assistive technology

- **WHEN** an expanded row with tasks is read by assistive technology in Polish
- **THEN** the tasks are announced as a list named "Twoje zadania przed spotkaniem"

### Requirement: Which meeting rows are expanded

The system SHALL expand the nearest opened meeting, and every other opened meeting at which the viewer has a task, to show its progress, the viewer's tasks and its actions. Any other opened row SHALL show its team, date, host and progress with "Open board" only.

#### Scenario: Another meeting with tasks is expanded

- **WHEN** the viewer's nearest meeting is their team's and they owe three values at another team's later meeting
- **THEN** both rows are expanded, the later one with its tasks and "Open board"

#### Scenario: Another meeting without tasks stays short

- **WHEN** the viewer has no task at a meeting listed after the nearest one
- **THEN** that row shows no tasks block and offers "Open board" only

### Requirement: Nothing left to do before the nearest meeting

The system SHALL, when the viewer has no task for the nearest opened meeting, say in a success message in its row that everything from them is ready, naming what they did: the values they recorded and their pulse check answer.

#### Scenario: Everything from the viewer is ready

- **WHEN** the viewer has recorded the RAG status of PC-2026-07 and answered the pulse check of their nearest meeting, and the dashboard is displayed in Polish
- **THEN** the row reads "Od Ciebie wszystko gotowe na spotkanie" and "Status RAG PC-2026-07 wpisany, Pulse Check wypełniony."

### Requirement: The dashboard has one filled action

The system SHALL draw one action of the dashboard filled, on the nearest opened meeting: "Start meeting" when it is today, otherwise the action of the viewer's first task there, otherwise "Check readiness". Every other action SHALL be outlined or a text button.

#### Scenario: The first task is the filled action

- **WHEN** the nearest meeting is in five days and the viewer owes a value and a pulse answer for it and three values for a later meeting
- **THEN** "Wpisz wynik" of the nearest meeting is filled, and its "Fill in", "Check readiness" and every action of the later meeting are outlined or text buttons

#### Scenario: Check readiness is filled when nothing is left

- **WHEN** the nearest meeting is in five days and the viewer has no task for it
- **THEN** "Check readiness" is the one filled action

### Requirement: Open the board from a meeting row

The system SHALL offer "Open board" on every opened row not dated today. Choosing it SHALL open the team's board on that meeting.

#### Scenario: The board of a coming meeting is opened

- **WHEN** the viewer chooses "Open board" on next Monday's opened row
- **THEN** that team's board is displayed on next Monday's meeting

### Requirement: An assigned item's menu

The system SHALL offer on each assigned item a menu with "Show on board" and a choice of every other PDCA stage. Choosing a stage SHALL save it at once, show the new stage and announce it to assistive technology; choosing `act` SHALL close the item, which then leaves the list.

#### Scenario: A stage is changed from the dashboard

- **WHEN** the viewer opens the menu of their task at `not_started` and chooses `do`
- **THEN** the task is saved at `do`, its row shows the stage "Do – realizacja" in Polish, and the change is announced

#### Scenario: Reaching act closes the item

- **WHEN** the viewer chooses `act` in the menu of an assigned problem
- **THEN** the problem is closed and archived and is no longer listed

#### Scenario: The item is shown on its board

- **WHEN** the viewer chooses "Show on board" in an item's menu
- **THEN** the item's team board is displayed with the item's entry in view and focused

### Requirement: My teams on the dashboard

The system SHALL list, in a section "My teams", every team the viewer is a member of, in the order of their next meeting. Each row SHALL show the team's name, the viewer's role, how many members it has, its schedule or that it has none, and its problems and tasks: active ones split into not started and in progress, overdue ones, and closed ones of all time. The whole row SHALL lead to the team's board; the closed figure SHALL lead to its Archived view.

#### Scenario: Teams are listed in order of their next meeting

- **WHEN** the viewer is a member of three teams, two with a next meeting on different dates and one with none
- **THEN** all three are listed, the soonest first and the one without a meeting last

#### Scenario: A row leads to the team's board

- **WHEN** the viewer chooses a team's row in "My teams"
- **THEN** the team's board is displayed, and its back link leads to the dashboard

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

### Requirement: Open a proposed meeting from its row

The system SHALL offer "Open meeting" on a row not yet opened. Choosing it SHALL open the meeting for that team at the row's date and start time, and the row SHALL then be listed as an opened meeting. If opening is rejected, the system SHALL stay on the dashboard, show the rejection in the active language, and refresh the list.

#### Scenario: Opening a proposed meeting

- **WHEN** the viewer chooses "Open meeting" on a row proposed for next Monday at 09:30
- **THEN** a meeting is opened for that team next Monday at 09:30, the dashboard stays shown, and the row is listed as an opened meeting with its progress

#### Scenario: Someone else opened it meanwhile

- **WHEN** the viewer chooses "Open meeting" on a proposed row after another member has opened a meeting on that date
- **THEN** the rejection `meeting_date.taken` is shown in the active language, no page is left, and the list is refreshed to show the opened meeting

### Requirement: Actions and items carry icons

The system SHALL show an icon beside the caption of every button and link the dashboard offers, except the action of a task in the tasks block. Each task and each assigned item SHALL carry an icon of its kind, and each team row an icon of a team. Icons SHALL be hidden from assistive technology. An action's accessible name SHALL be its caption.

#### Scenario: Every action has an icon and keeps its caption

- **WHEN** today's nearest meeting row and a proposed row are displayed
- **THEN** "Start meeting", "Check readiness" and "Open meeting" each show an icon beside the caption, and assistive technology announces each by its caption alone

#### Scenario: A task's action has no icon

- **WHEN** the tasks block offers "Fill in" for the pulse check
- **THEN** the action shows its caption only, and the task shows the pulse check's icon before its name

### Requirement: The Teams and account menus close the way people expect

The system SHALL close the Teams menu and the account control's menu when the visitor clicks or taps anywhere outside the open menu, presses Escape, chooses an item in it, or the page changes by any other means. An open menu SHALL be drawn above every other part of the page. At most one of the two SHALL be open at a time.

#### Scenario: A click outside closes the Teams menu

- **WHEN** the Teams menu is open and the visitor clicks a part of the page outside it
- **THEN** the menu closes, and assistive technology is told it is closed

#### Scenario: Escape closes the Teams menu

- **WHEN** the Teams menu is open and the visitor presses Escape
- **THEN** the menu closes and the keyboard focus is on Teams

#### Scenario: A change of page closes the Teams menu

- **WHEN** the Teams menu is open and the visitor goes back to the previous page with the browser
- **THEN** the menu is closed on the page shown

#### Scenario: A click outside closes the account menu

- **WHEN** the account control's menu is open and the visitor clicks a part of the page outside it
- **THEN** the menu closes, and assistive technology is told it is collapsed

#### Scenario: Escape closes the account menu

- **WHEN** the account control's menu is open and the visitor presses Escape
- **THEN** the menu closes and the keyboard focus is on the account control

#### Scenario: Opening one menu closes the other

- **WHEN** the Teams menu is open and the visitor chooses the account control, and then chooses it again
- **THEN** the first choice closes the Teams menu, the second opens the account menu, and the two are never open together

#### Scenario: An open menu is not covered

- **WHEN** the account control's menu is opened on the board while the page is scrolled down
- **THEN** the email and the sign-out button are visible and not covered by any part of the page
