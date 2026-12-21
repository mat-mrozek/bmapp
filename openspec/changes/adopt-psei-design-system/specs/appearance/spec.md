# Spec Delta

## ADDED Requirements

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

The system SHALL display, to a visitor who has not chosen a theme, the theme their operating system or browser asks for, and the dark theme when it asks for none. A remembered value that names an unsupported theme, or that cannot be read back, SHALL be ignored in the same way, and the application SHALL start normally rather than failing.

#### Scenario: The system asks for the light theme

- **WHEN** a visitor with no remembered choice opens the application on a system set to a light appearance
- **THEN** the interface is displayed in the light theme

#### Scenario: The system asks for the dark theme

- **WHEN** a visitor with no remembered choice opens the application on a system set to a dark appearance
- **THEN** the interface is displayed in the dark theme

#### Scenario: The system asks for nothing

- **WHEN** a visitor with no remembered choice opens the application where the system states no appearance preference
- **THEN** the interface is displayed in the dark theme

#### Scenario: The system setting changes while the application is open

- **WHEN** a visitor with no remembered choice has the application open and switches the system to the other appearance
- **THEN** the interface follows it without a page reload

#### Scenario: An unusable remembered value is ignored

- **WHEN** the remembered theme names a theme the application does not support, or cannot be read back
- **THEN** the interface is displayed in the theme the system asks for, or dark when it asks for none, and the application starts normally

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

- **WHEN** a board is displayed with its metrics view chosen in the view switch
- **THEN** the Metrics segment is shown in the selected state and reported as pressed, and the other segments are shown unselected and reported as not pressed

#### Scenario: A filter on the page background stays visible

- **WHEN** a view switch that stands on the page background, such as the board's "Needs attention" filter, is displayed in the dark theme
- **THEN** its selected segment is distinguishable from the page background and from the unselected segments

## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: A first-time visitor gets the dark theme

**Reason**: The agreed redesign follows the system's appearance setting on a first visit; dark stays the fallback when the system states no preference.
**Migration**: Replaced by "A first-time visitor gets the system's theme". Visitors who chose a theme keep it.

### Requirement: Actions are outlined buttons

**Reason**: The design system marks a page's main action as a filled primary button, so a person sees at once what the page expects of them; the redesign of every page is drawn that way.
**Migration**: Replaced by "A page has one primary action". Every other action stays outlined or becomes a text button.

### Requirement: The solid accent marks a control that is on

**Reason**: With a filled primary action on the page, a solid accent on a selected segment would compete with it; the design system has its own selected state for segments and toggles.
**Migration**: Replaced by "A selected control is shown in the design system's selected state". The state stays exposed to assistive technology.

### Requirement: The default action of a group is marked lightly

**Reason**: The default action of a page or a dialog is now its one filled primary action.
**Migration**: Replaced by "A page has one primary action"; a dialog's submit is its primary action.
