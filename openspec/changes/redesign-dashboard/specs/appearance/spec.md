# Spec Delta

## MODIFIED Requirements

### Requirement: Navigation is a link

The system SHALL present a control that only leads to another page as a link, in the link colour and without a button's border and background. Two kinds remain drawn as buttons: a control that changes data before it leads anywhere, and the next step of a piece of work the design draws as a button, such as a task's action or Start meeting on a dashboard meeting row; to assistive technology these steps are still links.

#### Scenario: The board's own links are links

- **WHEN** a team's board is displayed
- **THEN** the controls leading to its meetings page and its metric settings page are links without a button's border, and the meeting navigator's Previous and Next are outlined buttons

#### Scenario: The meetings page's own links are links

- **WHEN** a team's meetings page is displayed
- **THEN** the controls leading to the team's board and its metric settings page are links without a button's border, each with an icon

#### Scenario: No page draws a link as a button

- **WHEN** any page of the application is displayed
- **THEN** no control that only leads to another page carries a button's outline or the default marking, other than the next step of a piece of work on a dashboard meeting row

#### Scenario: The dashboard's list links are links

- **WHEN** the dashboard's "My teams" and "Assigned to me" are displayed
- **THEN** each team's name and closed figure, each item's summary and "All my items" are links without a button's border

#### Scenario: A step of work is a link drawn as a button

- **WHEN** a dashboard meeting row offers "Record value", "Start meeting" or "Check readiness"
- **THEN** each is announced as a link and drawn as the button the design shows

## ADDED Requirements

### Requirement: An open dialog dims the page

The system SHALL dim the page behind an open modal dialog in both themes: the backdrop SHALL be darker than the page it covers, so that the dialog stands out from the page in the dark theme as it does in the light one.

#### Scenario: The page is dimmed in either theme

- **WHEN** a dialog is open in the light theme or in the dark theme
- **THEN** the page behind it, seen through the backdrop, is darker than the page itself
