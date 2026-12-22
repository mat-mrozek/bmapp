## MODIFIED Requirements

### Requirement: A selected control is shown in the design system's selected state

The system SHALL show the chosen segment of a view switch, a pressed toggle button or an expanded disclosure in the design system's selected state, and SHALL expose that state to assistive technology, not only by colour.

#### Scenario: The chosen view is marked selected

- **WHEN** a board is displayed with all its tiles shown
- **THEN** the filter's "All" segment is shown in the selected state and reported as pressed, and "Needs attention" is shown unselected and reported as not pressed

#### Scenario: A filter on the page background stays visible

- **WHEN** a view switch that stands on the page background, such as the board's "Needs attention" filter, is displayed in the dark theme
- **THEN** its selected segment is distinguishable from the page background and from the unselected segments

### Requirement: Navigation is a link

The system SHALL present a control that only leads to another page as a link, in the link colour and without a button's border and background. Two kinds remain drawn as buttons: a control that changes data before it leads anywhere, and the next step of a piece of work the design draws as a button, such as a task's action or Start meeting on a dashboard meeting row, or the board's presentation mode; to assistive technology these steps are still links.

#### Scenario: The board's own links are links

- **WHEN** a team's board is displayed
- **THEN** the tabs leading to its meetings page and its settings are links without a button's border, and the meeting navigator's Previous and Next are outlined buttons

#### Scenario: The meetings page's own links are links

- **WHEN** a team's meetings page is displayed
- **THEN** the controls leading to the team's board and its metric settings page are links without a button's border, each with an icon

#### Scenario: No page draws a link as a button

- **WHEN** any page of the application is displayed
- **THEN** no control that only leads to another page carries a button's outline or the default marking, other than the next step of a piece of work on a dashboard meeting row and the board's presentation mode

#### Scenario: The dashboard's list links are links

- **WHEN** the dashboard's "My teams" and "Assigned to me" are displayed
- **THEN** each team's name and closed figure, each item's summary and "All my items" are links without a button's border

#### Scenario: A step of work is a link drawn as a button

- **WHEN** a dashboard meeting row offers "Record value", "Start meeting" or "Check readiness"
- **THEN** each is announced as a link and drawn as the button the design shows
