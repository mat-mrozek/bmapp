# Spec Delta

## MODIFIED Requirements

### Requirement: The board shows only the viewer's items on request

The board SHALL offer an "Assigned to me" toggle over its problems and tasks lists, off whenever the board is opened, unless it is opened from the dashboard's "All my items", which turns it on. On, both lists SHALL show only the active items the viewer is responsible for, in the same order, and a list with none SHALL say so. The toggle SHALL be in neither the address nor remembered storage, and SHALL leave the counts, the new marks and the closed count unchanged.

#### Scenario: Only the viewer's items are shown

- **WHEN** a member responsible for one of three active tasks and none of two active problems turns "Assigned to me" on
- **THEN** the tasks list shows only that task, the problems list says no problems are assigned to the viewer, and each list still counts all its active items

#### Scenario: The toggle starts off

- **WHEN** a member turns "Assigned to me" on, leaves the board and opens it again, or reloads it
- **THEN** the toggle is off and every active item is listed

#### Scenario: The toggle states its state

- **WHEN** "Assigned to me" is on
- **THEN** the toggle is announced as pressed, and the lists are not told apart by colour alone

#### Scenario: The dashboard's All my items turns it on

- **WHEN** a member opens a team's board from "All my items" on the dashboard
- **THEN** "Assigned to me" is on and both lists show only the viewer's active items; reloading the board turns it off
