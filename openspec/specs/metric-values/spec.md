## Purpose

Records the value of each of a board's metrics at each meeting, decides which meetings can still be edited, and presents the values as the board, the recording view and each metric's trend.

## Requirements

### Requirement: Only the latest held and the next meeting can be edited

The system SHALL accept values only at a team's latest meeting dated today or earlier and at its first meeting dated after today, in Europe/Warsaw. A value at any other meeting is frozen. Recording one SHALL be rejected with `metric_value.meeting_frozen`, unless it is an administrator's correction.

#### Scenario: Values are typed in before the meeting

- **WHEN** today is Monday, the team's next meeting is on Wednesday and its last was the previous Wednesday
- **THEN** values can be recorded at both of those meetings

#### Scenario: A correction the day after

- **WHEN** today is Thursday, the team met yesterday, and next week's meeting is already opened
- **THEN** values can still be recorded at yesterday's meeting

#### Scenario: An older meeting is frozen

- **WHEN** a member records a value at a meeting earlier than the team's latest meeting dated today or earlier
- **THEN** it is rejected with `metric_value.meeting_frozen` and HTTP 409, and the value is unchanged

#### Scenario: Meetings prepared further ahead are frozen until their turn

- **WHEN** a member records a value at the team's second meeting after today
- **THEN** it is rejected with `metric_value.meeting_frozen`

### Requirement: An administrator corrects a frozen value

The system SHALL accept a value at a frozen meeting only as a correction carrying a non-blank reason. Without one, it SHALL be rejected with `metric_value_reason.blank`. Each correction SHALL be logged, never edited or deleted, with the previous and the new value, the reason, who made it and when.

#### Scenario: A frozen value is corrected

- **WHEN** a frozen value of 12 is corrected to 13 with the reason "Late invoice booked"
- **THEN** the value is 13, and the log for that metric holds the previous value 12, the new value 13, the reason, the author and the time

#### Scenario: A correction without a reason

- **WHEN** a frozen value is corrected with a blank reason
- **THEN** it is rejected with `metric_value_reason.blank` against `reason`, and the value is unchanged

#### Scenario: An edit inside the window is not logged as a correction

- **WHEN** a value is changed at a meeting that can still be edited
- **THEN** no correction is logged

### Requirement: The board of a meeting

The system SHALL return, for a meeting, each active metric with:

- its value and its status;
- whether the colour was set by hand;
- its comment;
- the threshold in force;
- the number recorded at the team's previous meeting, and the change since then;
- whether that change is an improvement;
- the number recorded at the team's meeting four meetings earlier, the change since then, and whether that change is an improvement;
- its values over the team's last 12 meetings.

It SHALL also return whether the meeting can be edited.

#### Scenario: The change since the previous meeting

- **WHEN** a `higher_is_better` metric is 90 at a meeting and was 85 at the team's previous meeting
- **THEN** the board shows a change of +5, marked as an improvement

#### Scenario: Lower is better reads the change the other way

- **WHEN** a `lower_is_better` metric is 3 at a meeting and was 4 at the previous one
- **THEN** the change is −1, marked as an improvement

#### Scenario: A band metric has no better direction

- **WHEN** a `within_band` metric changes between meetings
- **THEN** the change is shown, marked as neither an improvement nor a decline

#### Scenario: No number at the previous meeting

- **WHEN** the team's previous meeting has no number for a metric
- **THEN** no change is shown for it, even if an earlier meeting has one

#### Scenario: The change since four meetings earlier

- **WHEN** a `lower_is_better` metric is 6 at a meeting and was 9 at the team's meeting four meetings before it
- **THEN** the board returns 9 as the number four meetings earlier and a change of −3 since then, marked as an improvement

#### Scenario: Four meetings earlier counts meetings, not weeks

- **WHEN** a team skipped two weeks among its last five meetings
- **THEN** the number four meetings earlier is the one recorded at the fourth meeting before the one shown, not at the meeting four weeks before it

#### Scenario: Fewer than four earlier meetings

- **WHEN** a team has held only three meetings before the one shown, or its meeting four meetings earlier has no number for a metric
- **THEN** no change since four meetings earlier is returned for that metric

#### Scenario: Retired metrics are left off

- **WHEN** a board with a retired metric is requested for a meeting
- **THEN** the retired metric is not among the returned metrics

### Requirement: How complete a meeting's recording is

The system SHALL return, with a meeting's board, how many active metrics have a value recorded at that meeting, a number or for a RAG metric its RAG value, out of how many there are, and the metrics still without one, each with its owner if it has one. A metric hidden on the board is active and SHALL be counted.

#### Scenario: Recording is partly done

- **WHEN** a board has 14 active metrics, 12 have a number at a meeting, and one of the 2 missing has an owner
- **THEN** the board reports 12 of 14, and lists the 2 missing metrics, one with its owner

#### Scenario: A hidden metric counts towards completeness

- **WHEN** a board has three shown metrics with a number at a meeting and one hidden metric without one
- **THEN** the board reports 3 of 4 recorded, with the hidden metric listed as missing

#### Scenario: A RAG metric without a value is missing

- **WHEN** a board has one metric with a number and one RAG metric without a RAG value at a meeting
- **THEN** the board reports 1 of 2 recorded, with the RAG metric listed as missing

### Requirement: A metric's trend

The system SHALL return, for a metric, every meeting of its team in date order. Each SHALL carry the metric's number there, or none, its status and the threshold in force, together with the metric's correction log.

#### Scenario: A trend spans a threshold change

- **WHEN** a metric's trend is requested across meetings either side of a new threshold version
- **THEN** each meeting carries the threshold in force on its own date

#### Scenario: Skipped meetings leave no gap

- **WHEN** a team did not meet in one week
- **THEN** the trend has no entry for that week, since only meetings that exist are returned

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

### Requirement: The recording view

The system SHALL present, for a meeting that can be edited, a table listing every active metric with its threshold in force, one row per metric and one column each for the metric, its number, its status set by hand, its comment and whether it was saved. The metrics SHALL be listed under the board's groups, in the board's order, the ungrouped ones last under a heading of their own. A metric hidden on the board SHALL be listed like any other, under its group. For each it SHALL show the previous meeting's number and fields for the number, the comment and a colour set by hand, headed by how complete the recording is. A row's message SHALL be shown on a line of its own under the row, as wide as the table. Numbers SHALL be entered and shown in the active language's format.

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

- **WHEN** the recording view is displayed in a window 1280 pixels wide for a metric whose threshold and previous number together take 60 characters
- **THEN** the metric's threshold and previous number are shown on one line

#### Scenario: A row's message spans the table

- **WHEN** a number that is not a number is typed into a row and the field is left
- **THEN** the message is shown on a line under that row, as wide as the table, and the row's other cells keep their width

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

### Requirement: The recording view has its own address

The system SHALL keep in the board's address whether the recording view of the meeting shown is open, so that it can be opened directly and survives a reload. An address asking for the recording view of a meeting that cannot be edited SHALL open it read-only, as the recording view does for such a meeting.

#### Scenario: The recording view is opened from its address

- **WHEN** a member opens the address of a team's board naming next Wednesday's meeting and the recording view
- **THEN** the board is displayed on next Wednesday's meeting with the recording view open, ready for values

#### Scenario: The recording view survives a reload

- **WHEN** a member opens the recording view on the board and the address is reloaded
- **THEN** the board opens again on the same meeting with the recording view open

#### Scenario: Closing the recording view updates the address

- **WHEN** a member leaves the recording view for the tiles
- **THEN** the address no longer asks for the recording view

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

### Requirement: The recording view's fields

The system SHALL size a metric's number field for ten characters. On the row of a metric that holds a number, the colour set by hand SHALL be chosen from a list of four options, Automatic, Green, Amber and Red, in that order, captioned "Status". The list SHALL show Automatic unless a colour was set by hand; Automatic means no colour set by hand. Green, Amber and Red SHALL each be shown in their status colour in the list and once chosen, and named in words. Choosing green, amber or red SHALL still need the comment the value rule asks for.

#### Scenario: A status is set by hand with the toggle

- **WHEN** a member chooses "Red" from a metric's status list, types a comment and leaves the row
- **THEN** the value is recorded with red set by hand, and the list shows "Red" as chosen

#### Scenario: The list defaults to Automatic

- **WHEN** the recording view is displayed for a metric whose colour was not set by hand
- **THEN** its status list shows "Automatic", and offers Automatic, Green, Amber and Red in that order

#### Scenario: The colours are shown in colour

- **WHEN** a metric's status list is displayed and "Amber" is chosen
- **THEN** the Green, Amber and Red options are each drawn in their status colour, the list shows "Amber" in the amber status colour, Automatic is drawn in the ink colour, and each meets 4.5:1 against its background in both themes

#### Scenario: Automatic clears a status set by hand

- **WHEN** a member chooses "Automatic" on a metric whose colour was set by hand and leaves the row
- **THEN** the value is recorded with no colour set by hand, and its status is computed from its threshold

#### Scenario: The number field fits ten characters

- **WHEN** the recording view is displayed
- **THEN** each number field is wide enough for ten characters and no wider than twelve

### Requirement: The metric detail is not covered

The system SHALL show the metric detail above every other part of the page, including the application header, with its heading and its close control visible when it opens.

#### Scenario: The header does not cover the detail

- **WHEN** a metric's detail is opened from the board while the page is scrolled down
- **THEN** the detail's heading and close control are visible and not covered by the application header

### Requirement: The metric detail's values grid

The system SHALL list a metric's recorded values in the detail as a grid with one row per meeting, newest first, and the columns date, value, status and comment. The date SHALL be the meeting's ISO 8601 calendar date in both languages. The value SHALL be formatted for the active language with the metric's unit, and the status given in words.

#### Scenario: The values are shown as a grid

- **WHEN** the detail of a metric with values at three meetings is opened in Polish
- **THEN** a grid with the columns date, value, status and comment lists three rows, newest first, dated like `2026-10-13`, with each value in the Polish number format

#### Scenario: A metric without values

- **WHEN** the detail of a metric with no recorded value is opened
- **THEN** the detail says there are no values yet instead of an empty grid

### Requirement: Record a value at a meeting

The system SHALL allow a value to be recorded for an active metric at a meeting of the same team. A value is an optional number, an optional comment, and an optional colour set by hand (green, amber or red). A RAG metric takes a RAG value in place of the number and the colour, as the `rag-metrics` capability sets. Recording again SHALL replace the value. The value SHALL carry who last recorded it and when, and SHALL be returned with its status.

#### Scenario: A value is recorded

- **WHEN** the number 96.2 and the comment "Ahead of plan" are recorded for a metric at a meeting
- **THEN** the value is returned with that number, that comment, its computed status, and who recorded it and when

#### Scenario: A value is replaced

- **WHEN** a value is recorded again for the same metric and meeting with a different number
- **THEN** the metric has one value at that meeting, carrying the new number

#### Scenario: A colour set by hand without a comment

- **WHEN** a colour is set by hand on a value without a non-blank comment
- **THEN** it is rejected with `metric_value.comment_required` against `comment`, and the value is unchanged

#### Scenario: A colour set by hand without a number

- **WHEN** a colour is set by hand with a comment and no number
- **THEN** the value is recorded, and its status is that colour

#### Scenario: A retired metric

- **WHEN** a value is recorded for a retired metric
- **THEN** it is rejected with `metric.retired` and HTTP 409

#### Scenario: A metric linked to a retired type

- **WHEN** a value is recorded for a metric linked to a metric type that an administrator has retired
- **THEN** the value is recorded, and its status is judged by the type's thresholds

#### Scenario: Metric and meeting of different teams

- **WHEN** a value is recorded for a metric of one team at a meeting of another
- **THEN** it is rejected with `meeting.not_found` and HTTP 404

#### Scenario: A number out of range

- **WHEN** a number with an absolute value of 10^15 or more, or with more than 6 decimal places, is recorded
- **THEN** it is rejected with `metric_value.out_of_range` against `value`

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
