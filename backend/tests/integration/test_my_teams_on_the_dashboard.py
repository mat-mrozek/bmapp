"""The API half of "My teams on the dashboard" in specs/dashboard/spec.md.

One test per scenario. Today is pinned to Monday 12 October 2026 in the
organization's zone, so the proposed dates are known.
"""

import datetime
from collections.abc import Callable

import pytest
from fastapi.testclient import TestClient

from app.services.item_lifecycle import is_overdue
from tests.integration.dashboard_api import (
    MONDAY,
    VIEWER,
    dashboard_of,
    freeze_today,
    team_with,
)
from tests.integration.items_api import raise_problem, raise_task
from tests.integration.meetings_api import open_meeting, set_schedule
from tests.integration.teams_api import appoint, member_id, register

ClientAs = Callable[[str], TestClient]


@pytest.fixture(autouse=True)
def _monday(monkeypatch: pytest.MonkeyPatch) -> None:
    freeze_today(monkeypatch)


def test_teams_are_listed_in_order_of_their_next_meeting(
    client: TestClient, client_as: ClientAs
) -> None:
    """Scenario: Teams are listed in order of their next meeting."""
    proposed = team_with(client, "Alpha", VIEWER)
    set_schedule(client, proposed["id"], weekday=4, time="09:30")
    opened = team_with(client, "Beta", VIEWER)
    open_meeting(client, opened["id"], "2026-10-13", "11:00")
    register(client, "Gamma", VIEWER)

    teams = dashboard_of(client_as(VIEWER))["teams"]

    assert len(teams) == 3
    assert [
        (team["name"], team["initials"], team["role"], team["schedule"], team["next_meeting_at"])
        for team in teams
    ] == [
        ("Beta", "BE", "member", None, "2026-10-13T09:00:00Z"),
        ("Alpha", "AL", "member", {"weekday": 4, "start_time": "09:30"}, "2026-10-15T07:30:00Z"),
        ("Gamma", "GA", "leader", None, None),
    ]


def test_the_viewers_role_is_shown_per_team(client: TestClient, client_as: ClientAs) -> None:
    """Scenario: The viewer's role is shown per team (the API half: the codes)."""
    register(client, "Alpha", VIEWER)
    deputised = team_with(client, "Beta", VIEWER)
    appoint(client, deputised["id"], member_id(deputised, VIEWER))
    team_with(client, "Gamma", VIEWER)

    teams = dashboard_of(client_as(VIEWER))["teams"]

    assert sorted((team["name"], team["role"]) for team in teams) == [
        ("Alpha", "leader"),
        ("Beta", "deputy"),
        ("Gamma", "member"),
    ]


def test_an_opened_meeting_comes_before_the_proposal(
    client: TestClient, client_as: ClientAs
) -> None:
    """Scenario: An opened meeting comes before the proposal."""
    team = team_with(client, "Platform", VIEWER)
    set_schedule(client, team["id"], weekday=3, time="13:00")
    thursday = open_meeting(client, team["id"], "2026-10-15", "10:00")

    dashboard = dashboard_of(client_as(VIEWER))

    (listed,) = dashboard["teams"]
    assert listed["next_meeting_at"] == "2026-10-15T08:00:00Z"
    # The schedule's next Wednesday after it is listed as not yet opened.
    assert [(m["meeting_id"], m["date"]) for m in dashboard["meetings"]] == [
        (thursday["id"], "2026-10-15"),
        (None, "2026-10-21"),
    ]


def test_a_team_with_no_meeting_and_no_schedule(client: TestClient, client_as: ClientAs) -> None:
    """Scenario: A team with no meeting and no schedule."""
    team = team_with(client, "Platform", VIEWER)
    # A meeting before today is no next meeting.
    open_meeting(client, team["id"], "2026-10-05")

    dashboard = dashboard_of(client_as(VIEWER))

    (listed,) = dashboard["teams"]
    assert (listed["schedule"], listed["next_meeting_at"]) == (None, None)
    assert dashboard["meetings"] == []


def test_a_viewer_on_no_team(client: TestClient, client_as: ClientAs) -> None:
    """Scenario: A viewer on no team."""
    team = team_with(client, "Platform")
    set_schedule(client, team["id"])

    dashboard = dashboard_of(client_as("nobody@example.com"))

    assert dashboard["teams"] == []
    assert dashboard["meetings"] == []


def test_the_problems_and_tasks_are_counted_per_team(
    client: TestClient, client_as: ClientAs
) -> None:
    """Scenario: The problems and tasks are counted per team (the API half: the figures)."""
    team = team_with(client, "Platform", VIEWER)
    other = team_with(client, "Data Plane")
    raise_problem(client, team["id"], "Builds are flaky")
    raise_task(client, team["id"], "Split the test database", stage="do")
    raise_task(client, team["id"], "Retry the payment webhook", stage="do")
    late = raise_task(client, team["id"], "Check the retry", stage="check", due_on="2026-10-09")
    for summary in ("Logs are lost", "Alerts are noisy", "Deploys are slow"):
        raise_problem(client, team["id"], summary, stage="act", due_on="2026-10-01")
    raise_problem(client, other["id"], "Not the viewer's problem")
    raise_task(client, other["id"], "Not the viewer's task", stage="plan", due_on="2026-10-01")

    (listed,) = dashboard_of(client_as(VIEWER))["teams"]

    assert listed["items"] == {"not_started": 1, "in_progress": 3, "overdue": 1, "closed": 3}
    # Overdue is is_overdue's rule: a closed item past its due date is not overdue.
    assert is_overdue(datetime.date.fromisoformat(late["due_on"]), None, MONDAY)
    assert not is_overdue(datetime.date(2026, 10, 1), datetime.datetime.now(datetime.UTC), MONDAY)


def test_a_teams_size_and_schedule_are_shown(client: TestClient, client_as: ClientAs) -> None:
    """Scenario: A team's size and schedule are shown (the API half: members and schedule)."""
    team = team_with(client, "Platform", VIEWER, "anna@example.com", "jan@example.com")
    set_schedule(client, team["id"], weekday=1, time="09:30")

    (listed,) = dashboard_of(client_as(VIEWER))["teams"]

    assert listed["members"] == 4
    assert listed["schedule"] == {"weekday": 1, "start_time": "09:30"}
    assert listed["items"] == {"not_started": 0, "in_progress": 0, "overdue": 0, "closed": 0}
