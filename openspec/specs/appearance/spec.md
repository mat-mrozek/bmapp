## Purpose

Governs the visual theme the web interface is displayed in. BMAPP is read at a board in
a meeting room as often as it is read at a desk, and the two are lit very differently,
so a person has to be able to choose between a dark and a light interface and have that
choice stick. This capability owns which themes exist, which one a first-time visitor
gets, how it is changed and how it is remembered.

## Requirements

### Requirement: The interface is available in a dark and a light theme

The system SHALL display the web interface in the active theme. The supported themes
SHALL be dark and light. The active theme SHALL apply to the whole interface — every
page, the application header and every control on it — so that no part of the interface
is displayed in one theme while the rest is displayed in the other.

The system SHALL declare the active theme on the document, so that browser and platform
chrome rendered around the page — form controls, scrollbars — matches it.

Text and its background SHALL meet a contrast ratio of at least 4.5:1 in both themes for
body text, and at least 3:1 for large text and for the boundaries of controls.

#### Scenario: The interface renders in the dark theme

- **WHEN** the active theme is dark
- **THEN** the whole interface is displayed in the dark theme and the document declares
  the dark theme

#### Scenario: The interface renders in the light theme

- **WHEN** the active theme is light
- **THEN** the whole interface is displayed in the light theme and the document declares
  the light theme

#### Scenario: Both themes are legible

- **WHEN** the interface is displayed in either theme
- **THEN** body text meets a contrast ratio of at least 4.5:1 against its background, and
  large text and control boundaries meet at least 3:1

### Requirement: The interface uses the design system's palette, type and spacing

The system SHALL draw every colour, typeface, type size, spacing, corner radius and shadow of the interface from the PSEI design system, in both themes. A page SHALL NOT introduce a colour, type size or spacing of its own.

#### Scenario: Text is set in the design system's typefaces

- **WHEN** any page is displayed in either theme
- **THEN** its text is set in Plus Jakarta Sans, and code-like values such as identifiers are set in JetBrains Mono

#### Scenario: No page brings its own colour or size

- **WHEN** the application's stylesheets and components are audited
- **THEN** no colour, type size or spacing is written as a literal value outside the one place that holds deviations from the design system

#### Scenario: Both themes come from the design system

- **WHEN** the interface is displayed in the dark theme and then in the light theme
- **THEN** in each, the page background, surfaces, text and controls take the design system's values for that theme

### Requirement: A first-time visitor gets the system's theme

The system SHALL display, to a visitor who has not chosen a theme, the theme their operating system or browser asks for: the dark theme when it asks for a dark appearance, the light theme otherwise. A remembered value that names an unsupported theme, or that cannot be read back, SHALL be ignored in the same way, and the application SHALL start normally rather than failing.

#### Scenario: The system asks for the light theme

- **WHEN** a visitor with no remembered choice opens the application on a system set to a light appearance
- **THEN** the interface is displayed in the light theme

#### Scenario: The system asks for the dark theme

- **WHEN** a visitor with no remembered choice opens the application on a system set to a dark appearance
- **THEN** the interface is displayed in the dark theme

#### Scenario: The system setting changes while the application is open

- **WHEN** a visitor with no remembered choice has the application open and switches the system to the other appearance
- **THEN** the interface follows it without a page reload

#### Scenario: An unusable remembered value is ignored

- **WHEN** the remembered theme names a theme the application does not support, or cannot be read back
- **THEN** the interface is displayed in the theme the system asks for, and the application starts normally

### Requirement: A user can change the theme

The system SHALL present a theme control in the application header on every page. The
control SHALL name the theme choosing it would switch to, in the active language, and
SHALL report the currently active theme to assistive technology. Choosing it SHALL
switch the interface to the other theme immediately, across the whole interface, without
reloading the page and without losing the data already loaded or the text already typed
into a form.

#### Scenario: The user switches to the light theme

- **WHEN** the interface is displayed in the dark theme and the user uses the theme
  control
- **THEN** the whole interface is redisplayed in the light theme without a page reload,
  and the control now names the dark theme

#### Scenario: The user switches back to the dark theme

- **WHEN** the interface is displayed in the light theme and the user uses the theme
  control
- **THEN** the whole interface is redisplayed in the dark theme without a page reload,
  and the control now names the light theme

#### Scenario: Work in progress survives a theme change

- **WHEN** the user has typed into a form field, or a list has been loaded, and the
  theme is then changed
- **THEN** the typed text and the loaded list are still present, and only the appearance
  has changed

#### Scenario: The theme control is named in the active language

- **WHEN** the language is changed while the theme control is displayed
- **THEN** the control's wording is redisplayed in the newly active language

### Requirement: The chosen theme is remembered

The system SHALL remember a theme the user chose explicitly and SHALL apply it on the
user's later visits in preference to the system's theme. The remembered theme SHALL be applied
before the interface is first painted, so that a user who chose the light theme does not
see the dark one flash first.

#### Scenario: A remembered choice is applied on a later visit

- **WHEN** a user who chose the light theme opens the application again
- **THEN** the interface is displayed in the light theme

#### Scenario: A remembered choice wins over the system

- **WHEN** a user who chose the light theme opens the application again on a system set to a dark appearance
- **THEN** the interface is displayed in the light theme

#### Scenario: The remembered theme is applied without a flash

- **WHEN** a user who chose the light theme opens the application again
- **THEN** the light theme is in effect from the first paint, and the dark theme is not
  displayed first

### Requirement: A user can go back to following the system

The system SHALL offer, in the account menu, a choice to follow the system's theme. Choosing it SHALL forget the remembered theme, so that the interface takes the system's theme at once and on later visits.

#### Scenario: Following the system again

- **WHEN** a user who chose the light theme on a system set to a dark appearance chooses to follow the system
- **THEN** the interface is redisplayed in the dark theme without a page reload, and on the next visit it still follows the system

### Requirement: A page has one primary action

The system SHALL draw the main action of a page as a button filled with the design system's primary colour, and SHALL draw no more than one such button on a page at a time. Every other action SHALL be an outlined or a text button. The header's navigation, language, theme and account controls are not actions in this sense.

#### Scenario: The dashboard has one filled action

- **WHEN** the dashboard is displayed, in either theme, to a member who still owes a value for the nearest meeting
- **THEN** the action that records that value is the only filled button on the page, and every other action is outlined or a text button

#### Scenario: A dialog's submit is its primary action

- **WHEN** a dialog with a submit and a Cancel button is displayed
- **THEN** the submit is filled with the primary colour and Cancel is a text button

#### Scenario: The primary action is legible in both themes

- **WHEN** a primary action is displayed in either theme
- **THEN** its caption meets 4.5:1 against its fill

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

### Requirement: The page behind an open dialog stays still

The system SHALL keep the page behind an open modal dialog from scrolling, whether the visitor scrolls with the pointer over the backdrop or inside the dialog, including once the dialog's own content has scrolled to its end. The page SHALL keep its scroll position and its scrollbar while the dialog is open.

#### Scenario: Scrolling over the backdrop does not move the page

- **WHEN** a dialog is open over a page taller than the window and the visitor scrolls with the pointer over the backdrop
- **THEN** the page behind the dialog does not move

#### Scenario: Scrolling past the end of a dialog does not move the page

- **WHEN** a dialog's content is scrolled to its end and the visitor keeps scrolling inside it
- **THEN** the page behind the dialog does not move

#### Scenario: The page is where it was when the dialog closes

- **WHEN** a dialog opened from a page scrolled halfway down is closed
- **THEN** the page is still scrolled halfway down and its scrollbar was shown throughout

### Requirement: An open dialog dims the page

The system SHALL dim the page behind an open modal dialog in both themes: the backdrop SHALL be darker than the page it covers, so that the dialog stands out from the page in the dark theme as it does in the light one.

#### Scenario: The page is dimmed in either theme

- **WHEN** a dialog is open in the light theme or in the dark theme
- **THEN** the page behind it, seen through the backdrop, is darker than the page itself
