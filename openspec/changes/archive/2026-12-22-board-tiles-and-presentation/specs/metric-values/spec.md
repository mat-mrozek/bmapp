## MODIFIED Requirements

### Requirement: The board page

The system SHALL present a team's board at the team's own address. It SHALL show one meeting's metrics as tiles under the board's groups, in the board's order, with the ungrouped metrics last under a heading of their own and a group that shows no metric left out. A metric hidden on the board SHALL have no tile, and a group whose metrics are all hidden SHALL be left out. It SHALL move between the team's meetings, opening at its first meeting dated today or later, or else its latest. While the board loads it SHALL show placeholders, and when it cannot be loaded it SHALL say so and offer to try again. All text SHALL be in the active language.

#### Scenario: The board opens on the coming meeting

- **WHEN** a team's board is opened on a Monday before that week's Wednesday meeting
- **THEN** the board shows the Wednesday meeting

#### Scenario: Colour is never the only signal

- **WHEN** a tile is red, amber or green, or its colour was set by hand
- **THEN** the status and the set-by-hand mark are also given in words

#### Scenario: A board without metrics

- **WHEN** the board of a team with no metrics is opened
- **THEN** the board says no metrics are defined yet and, to a viewer who may configure the board, links to the metric settings

#### Scenario: Tiles follow the board's layout

- **WHEN** a board with the groups "Finance" then "Quality", "Quality" holding "Defects" then "Bugs", one ungrouped metric "Morale" and an empty group "Delivery" is opened at a meeting
- **THEN** the tiles are shown under "Finance", then "Quality" with "Defects" before "Bugs", then "Morale" under the ungrouped heading, and no heading "Delivery" is shown

#### Scenario: A hidden metric has no tile

- **WHEN** a board whose group "Headcount" holds the hidden metric "Zatrudnienie" and the shown metric "Zatrudnienie delta" is opened at a meeting where both have a number
- **THEN** only the tile "Zatrudnienie delta" is shown under "Headcount"

#### Scenario: A group of hidden metrics is left out

- **WHEN** a board's group holds only hidden metrics
- **THEN** the board shows no heading for that group

#### Scenario: A board that cannot be loaded can be tried again

- **WHEN** the meeting's board cannot be loaded and the viewer chooses "Try again" once the server answers
- **THEN** the board first says it could not be loaded, and then shows the tiles

#### Scenario: A team without meetings

- **WHEN** the board of a team that has opened no meeting is displayed
- **THEN** it says the team has no meetings yet and links to the meetings page, shows the problems and tasks, and offers neither recording values nor the presentation mode

### Requirement: The board's meeting navigator

The system SHALL place the control for the previous meeting, the chooser of the meeting shown and the control for the next meeting on one line, followed by the state of the meeting in one sentence: whether it is held, open or planned, with the relative day in brackets for one that is today or ahead, how many values are recorded and how many answered the pulse check. The chooser SHALL be a menu of the team's meetings, latest first, with the one shown marked.

#### Scenario: The navigator stays on one line

- **WHEN** a team's board is opened in a window 1280 pixels wide
- **THEN** the previous control, the meeting chooser and the next control are on one line, and the chooser is narrower than the board's tile column

#### Scenario: A meeting is chosen from the menu

- **WHEN** a viewer opens the meeting chooser and chooses an earlier meeting
- **THEN** the board shows that meeting, and the address names it

#### Scenario: The meeting's state is one sentence

- **WHEN** the board shows, in Polish, a past meeting that still takes values with 6 of 7 recorded and 4 of 4 answers, and then one in five days with 2 of 7 and no answer
- **THEN** the first reads "Zakończone · wpisano 6 z 7 wyników · Pulse Check 4 z 4" and the second "Otwarte (za 5 dni) · wpisano 2 z 7 wyników · Pulse Check 0 z 4"

#### Scenario: A meeting that takes no values says so

- **WHEN** the board shows a past meeting that no longer takes values
- **THEN** its state says it is held and read-only

### Requirement: The metric detail

The system SHALL present, for a metric, a trend chart over the team's meetings. The chart SHALL show each number coloured by its status, the threshold in force as a stepped line or band, and the target value in force, where the version has one, as a stepped line of its own. The detail SHALL open with the metric's status at the meeting shown and what it is judged by: the full definition of the threshold in force, or for a RAG metric what its type says the colour means, where it does. It SHALL also list the recorded values with their comments, the threshold history and the correction log.

#### Scenario: The chart shows a threshold change as a step

- **WHEN** the detail of a metric whose threshold changed between two meetings is opened
- **THEN** the threshold line steps at the meeting from which the new version applies

#### Scenario: The chart shows the target value

- **WHEN** the detail of a metric is opened whose target value was 376 until a version with the target value 395 took effect
- **THEN** the chart draws the target value as a line at 376 that steps to 395 at the meeting from which the new version applies, and the threshold zones step with it

#### Scenario: The detail says what the status is judged by

- **WHEN** the detail of a metric is opened whose threshold has the target value 10 with green and amber tolerances
- **THEN** it names the status at the meeting shown and gives the threshold with the target value and both tolerances

#### Scenario: The detail says what a RAG colour means

- **WHEN** the detail of a red RAG metric is opened whose type says of red "The deadline or budget will be missed"
- **THEN** it names the status "Red" with that text

## ADDED Requirements

### Requirement: The team's header and tabs

The board SHALL open with the team's name, its leader, its number of members and its schedule, or that it has none. Beside them it SHALL offer the presentation mode, one action on the meeting's values and a "More" menu leading to the viewer's pulse check answer, where they may give one, the team's members and its projects and products. The action SHALL be "Record values", as the page's primary action, to a viewer who may record at the meeting shown; "Correct values" to an administrator at a meeting that takes no values; and "List of values" to anyone else. Below, tabs SHALL lead to the board, the pulse check with its answers counted, the archive with its items counted, the meetings and the team's settings.

#### Scenario: The header describes the team

- **WHEN** the board of a team led by Adam Walek with 4 members that meets on Mondays at 09:30 is displayed in Polish
- **THEN** under the team's name it reads "Lider: Adam Walek · 4 osoby · spotkania w poniedziałki o 09:30"

#### Scenario: Recording is the primary action

- **WHEN** a member opens the board at a meeting that takes values
- **THEN** "Record values" is the page's one filled action and opens the recording view of that meeting

#### Scenario: A frozen meeting offers a list

- **WHEN** a member, and then an administrator, opens the board at a meeting that takes no values
- **THEN** the member is offered "List of values" and the administrator "Correct values", neither filled

#### Scenario: The tabs count the answers and the archive

- **WHEN** the board of a meeting with 3 of 4 pulse answers is displayed for a team with 2 archived items
- **THEN** the tabs read "Pulse Check · 3/4" and "Archive · 2", and the Board tab is the one selected

#### Scenario: The More menu leads to the team's other pages

- **WHEN** a member opens the "More" menu at a meeting that takes answers
- **THEN** it leads to their pulse check answer, the team's members and its projects and products

### Requirement: The statuses are summed up and filtered

The board SHALL say, above the tiles, how many of the metrics shown have each status that occurs: red, amber, green, no value, no threshold, in that order, each in words. It SHALL offer a filter between all tiles and those that need attention, the red and the amber ones, each captioned with its count. The filter SHALL start on all tiles and SHALL be in neither the address nor remembered storage. With nothing to show it SHALL say that no metric needs attention.

#### Scenario: The statuses are counted

- **WHEN** the board shows seven tiles: two amber, four green and one without a value
- **THEN** it reads, in Polish, "2 Żółte", "4 Zielone" and "1 bez wyniku", and names no other status

#### Scenario: Only what needs attention is shown

- **WHEN** the viewer chooses "Needs attention" on a board with one red, two amber and four other tiles
- **THEN** only the red and the two amber tiles are shown, under their own groups, and the filter reads "All · 7" and "Needs attention · 3"

#### Scenario: Nothing needs attention

- **WHEN** the viewer chooses "Needs attention" on a board whose tiles are all green
- **THEN** the board says that no metric needs attention

### Requirement: A tile's status chip

The system SHALL show, in a tile's top-right corner, a chip with the tile's status in words and an icon in the status colour, neutral with no value or no threshold. A colour set by hand SHALL be said in the chip. Below the value the tile SHALL name the target of the threshold in force with the side it is met on, or its boundaries when it has no target value or it is 0, or that there is none, followed by the value's comment. A RAG metric's tile SHALL show the comment alone.

#### Scenario: The chip names the status

- **WHEN** tiles are shown for an amber metric, one without a number and one without a threshold
- **THEN** their chips read "Amber", "No value" and "No threshold"

#### Scenario: A colour set by hand is said in the chip

- **WHEN** a tile is shown for a metric set to amber by hand
- **THEN** its chip reads "Amber · by hand"

#### Scenario: The tile names the target and the comment

- **WHEN** a tile is shown for a `higher_is_better` metric in % with the target value 99.5, two decimals and the comment "Cluster restart"
- **THEN** it reads "Target ≥ 99.50 % · “Cluster restart”" in English and "Cel ≥ 99,50 % · „Cluster restart”" in Polish

#### Scenario: A version without a target value names its boundaries

- **WHEN** a tile is shown for a `lower_is_better` metric whose threshold in force has the green boundary 5 and no target value, and for a `within_band` one with the green band 90 to 110
- **THEN** they read "Target ≤ 5" and "Target 90–110"

#### Scenario: A RAG metric's tile shows its comment

- **WHEN** a tile is shown for a RAG metric that is amber with the comment "Supplier two weeks late"
- **THEN** its chip reads "Amber" and the tile gives the comment and names no target

### Requirement: A tile's change since the previous meeting

The system SHALL show on a tile one change, since the team's previous meeting: an arrow for a rise, a fall or no change and the signed difference in the metric's unit and decimals, in percentage points for a metric in per cent. For a RAG metric the arrow SHALL point up for a better status and down for a worse one, with the earlier status in words. Whether the change is better or worse SHALL be given in words to assistive technology. A value with nothing to compare SHALL be named as such, and a tile without a value SHALL name who records it.

#### Scenario: The change since the previous meeting is shown

- **WHEN** a metric in % is 99.40 at a meeting and was 99.80 at the previous one
- **THEN** its tile shows a falling arrow and "−0.40 pp since the previous"

#### Scenario: No change is said in words

- **WHEN** a metric, or a RAG metric, has the same value at a meeting and at the previous one
- **THEN** its tile shows a level arrow and "no change since the previous"

#### Scenario: A RAG metric's change names the earlier status

- **WHEN** a RAG metric is amber at a meeting and was red at the previous one
- **THEN** its tile shows a rising arrow and "was Red"

#### Scenario: Better or worse is said in words

- **WHEN** assistive technology reads the tile of a `lower_is_better` metric that fell by 1.8
- **THEN** the change is announced as better

#### Scenario: Nothing to compare

- **WHEN** a metric has a value at a meeting and none at the previous one
- **THEN** its tile says there is no previous value

#### Scenario: A tile without a value names who records it

- **WHEN** a tile is shown for a metric without a value owned by Ewa Nowak, and then names are hidden
- **THEN** the tile shows a dash and "Recorded by: Ewa Nowak", and with names hidden it names no one

### Requirement: A tile opens the metric's detail

The whole tile SHALL be one control that opens the metric's detail, and closing the detail SHALL return the focus to it.

#### Scenario: The tile opens the detail

- **WHEN** a viewer chooses a tile, by pointer or keyboard, and closes the detail
- **THEN** the metric's detail is shown, and afterwards the focus is on that tile

### Requirement: The problems and tasks stand beside the tiles

The system SHALL show the problems and tasks in a column of a fixed width beside the tiles, which take the rest of the window, and below them in a window too narrow for both. While the values are listed, the listing SHALL take the board's full width.

#### Scenario: The lists stand beside the tiles

- **WHEN** a team's board with at least three metrics in a group is opened in a window 1440 pixels wide
- **THEN** three tiles stand in a row, and the problems and tasks stand to their right in a column 440 pixels wide

#### Scenario: The recording view takes the full width

- **WHEN** a member opens the recording view in a window 1920 pixels wide
- **THEN** no problems and tasks column is shown, and the recording table is as wide as the board

## REMOVED Requirements

### Requirement: The problems and tasks column is wider

**Reason**: The frame fixes the column at 440 and lets the tiles take the rest of the window.
**Migration**: "The problems and tasks stand beside the tiles".

### Requirement: The view switch counts the recorded metrics

**Reason**: The view switch is replaced by the team's tabs; the count stands in the meeting's state.
**Migration**: "The board's meeting navigator".

### Requirement: A tile's status badge

**Reason**: The badge named the target and told the status by colour; the status is now said in a chip and the target stands in the tile's text.
**Migration**: "A tile's status chip".

### Requirement: The threshold definition over the badge

**Reason**: The whole tile is one control, so nothing inside it can open a tooltip of its own.
**Migration**: The full definition opens the metric's detail ("The metric detail").

### Requirement: A tile's two change indicators

**Reason**: Two changes with two meanings of "since" were read as one; the longer trend is the sparkline's job.
**Migration**: "A tile's change since the previous meeting". The API still returns both.
