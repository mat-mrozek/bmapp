## ADDED Requirements

### Requirement: Who still owes data is shown in the recording view

The recording view SHALL show, for a meeting that takes values, how many of its values are recorded and, person by person, who still owes data: each with the number of values and the pulse check answer they owe, the most values first. Values owed by no one SHALL be counted as without an owner. When nothing is missing it SHALL say so instead. Its text SHALL be in the active language.

#### Scenario: The panel lists what is missing

- **WHEN** a member opens the recording view of the coming meeting, at which 2 of 7 values are recorded, Ewa Nowak owes two values and the pulse check, and Ola Zielińska owes the pulse check only
- **THEN** the panel says that 2 of 7 values are recorded and names Ewa Nowak with 2 values and the pulse check before Ola Zielińska with the pulse check

#### Scenario: A value without an owner

- **WHEN** the only value missing is of a metric with no owner
- **THEN** the panel counts one value without an owner, and says that no one owes data

#### Scenario: A complete meeting says so

- **WHEN** the recording view of a meeting at which nothing is missing is displayed
- **THEN** it says that every value is recorded and everyone has answered, and offers no addresses to copy

#### Scenario: A frozen meeting has no panel

- **WHEN** the recording view of a meeting that takes no values is displayed
- **THEN** no readiness panel is shown

#### Scenario: The panel stays current

- **WHEN** a member records the value of a missing metric
- **THEN** the panel counts it as recorded and its owner owes one value fewer, without reloading the page

## REMOVED Requirements

### Requirement: The readiness panel has its own address

**Reason**: The panel is always shown on the recording view, which has an address of its own.
**Migration**: "Check readiness" and the panel's earlier address lead to the recording view of the meeting ("The recording view is a page of its own" in `metric-values`).

### Requirement: The readiness panel

**Reason**: The panel moves from the board to the recording view, is always open there and names people instead of metrics.
**Migration**: Replaced by "Who still owes data is shown in the recording view".
