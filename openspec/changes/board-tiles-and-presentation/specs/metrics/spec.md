## MODIFIED Requirements

### Requirement: A metric shows its source

The settings page SHALL show, in the bottom-right corner of each metric's frame, an icon for the metric's source: a project, a product, a derivation (Σ) or a custom metric. The icon SHALL name the source in words to assistive technology and in a tooltip, with the project's code or the product's name when it has one. On the board, a project's or product's metric SHALL be named after its project's code or its product's name.

#### Scenario: A project's metric on the board

- **WHEN** the board shows the shown metric "Budget consumed" of the project "PRJ-042"
- **THEN** its tile is named "PRJ-042 · Budget consumed", with the code in the code typeface

#### Scenario: A derived metric on the settings page

- **WHEN** the settings page lists a metric that is a mean of two sources
- **THEN** its frame carries the Σ icon in its bottom-right corner, named "Derived"

#### Scenario: A custom metric

- **WHEN** a board's metric belongs to no project or product and has no derivation
- **THEN** its settings frame carries the custom icon, named "Custom"

#### Scenario: The icon follows a derivation set later

- **WHEN** a leader gives a custom metric a derivation on the settings page
- **THEN** its icon becomes the Σ icon
