## ADDED Requirements

### Requirement: A metric is labelled with its project or product

The interface SHALL label a project's metric with the project's code and a product's metric with the product's name, as "PRJ-042 · Budget consumed", wherever it appears among the board's other metrics: the tiles, the metric detail, the recording view, the settings page and the source picker of a derivation. The project's or product's own page SHALL show the metric's name alone.

#### Scenario: A tile names the project

- **WHEN** the board shows the tile of the project "PRJ-042"'s metric "Budget consumed"
- **THEN** the tile reads "PRJ-042 · Budget consumed"

#### Scenario: The project page uses the bare name

- **WHEN** the page of "PRJ-042" lists its metrics
- **THEN** the metric reads "Budget consumed"

## REMOVED Requirements

### Requirement: A project's or product's metric is labelled with it

**Reason**: The readiness panel no longer names metrics.
**Migration**: Replaced by "A metric is labelled with its project or product".
