"""One test per scenario of "The dashboard is supplied by a single authenticated summary".

In specs/dashboard/spec.md, and the cost of the summary in statements.
"""

from collections.abc import Callable
from typing import Any

import pytest
import sqlalchemy as sa
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models import Employee, Meeting
from app.schemas import DashboardSummary
from tests.integration.dashboard_api import (
    VIEWER,
    dashboard_of,
    freeze_today,
    problem_for,
    task_for,
    team_with,
)
from tests.integration.meetings_api import open_meeting, set_schedule
from tests.integration.metric_types_api import add_rag_metric
from tests.integration.metrics_api import add_metric, record
from tests.integration.project_metrics_api import add_metric_of, set_active
from tests.integration.projects_api import add_product, add_project
from tests.integration.pulse_api import answer
from tests.integration.teams_api import member_id

pytestmark = pytest.mark.integration

ClientAs = Callable[[str], TestClient]


@pytest.fixture
def assigned(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> Any:
    """A viewer on one team with a schedule, responsible for a problem and a task there."""
    freeze_today(monkeypatch)
    team = team_with(client, "Platform", VIEWER)
    set_schedule(client, team["id"], weekday=3, time="13:00")
    problem_for(client, team, VIEWER, "Builds are flaky", due_on="2026-10-14", stage="plan")
    task_for(client, team, VIEWER, "Update the agenda")
    return team


def test_the_summary_is_returned(client_as: ClientAs, assigned: Any) -> None:
    """Scenario: The summary is returned."""
    response = client_as(VIEWER).get("/dashboard")

    assert response.status_code == 200
    summary = DashboardSummary.model_validate(response.json())
    assert summary.current_user.email == VIEWER
    assert summary.declarations.goals
    assert summary.declarations.values
    assert [team.name for team in summary.teams] == ["Platform"]
    assert [meeting.team for meeting in summary.meetings] == ["Platform"]
    assert summary.teams[0].members >= 1
    assert summary.teams[0].items.not_started + summary.teams[0].items.in_progress >= 0
    assert len(summary.assigned_items) == 2


def test_the_viewers_own_metrics_are_returned_per_meeting(
    client: TestClient, client_as: ClientAs, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Scenario: The viewer's own metrics are returned per meeting."""
    freeze_today(monkeypatch)
    other = "jan@example.com"
    team = team_with(client, "Platform", VIEWER, other)
    viewer, jan = member_id(team, VIEWER), member_id(team, other)
    meeting = open_meeting(client, team["id"], "2026-10-14", "09:30")
    scheduled = team_with(client, "Payments", VIEWER)
    set_schedule(client, scheduled["id"], weekday=5, time="09:30")
    add_metric(client, scheduled["id"], "Refunds", owner_employee_id=member_id(scheduled, VIEWER))
    project = add_project(client, team["id"], code="PC-2026-07")
    lead_time = add_metric(client, team["id"], "Lead time", owner_employee_id=viewer)
    status = add_rag_metric(
        client, team["id"], "Status projektu", project_id=project["id"], owner_employee_id=viewer
    )
    product = add_product(client, team["id"])
    add_metric_of(client, team["id"], "NPS", product_id=product["id"], owner_employee_id=viewer)
    set_active(client, team["id"], "products", product["id"], False)
    add_metric(client, team["id"], "Open bugs", owner_employee_id=jan)
    record(client, team["id"], meeting["id"], lead_time["id"], value="4")

    meetings = dashboard_of(client_as(VIEWER))["meetings"]

    opened, proposed = meetings
    assert opened["meeting_id"] == meeting["id"]
    assert sorted(
        (m["name"], m["project_code"], m["product_name"], m["value_domain"], m["recorded"])
        for m in opened["own_metrics"]
    ) == [
        ("Lead time", None, None, "number", True),
        ("Status projektu", "PC-2026-07", None, "rag", False),
    ]
    assert {m["id"] for m in opened["own_metrics"]} == {lead_time["id"], status["id"]}
    assert proposed["meeting_id"] is None
    assert proposed["own_metrics"] == []


def test_the_summary_requires_authentication(anonymous_client: TestClient) -> None:
    """Scenario: The summary requires authentication."""
    response = anonymous_client.get("/dashboard")

    assert response.status_code == 401
    assert response.json()["errors"][0]["code"] == "auth.token_missing"


def test_the_identity_is_the_authenticated_callers(client_as: ClientAs) -> None:
    """Scenario: The identity is the authenticated caller's."""
    first = client_as("jan.kowalski@example.com").get("/dashboard").json()["current_user"]
    second = client_as("anna.nowak@pse.pl").get("/dashboard").json()["current_user"]

    # Nothing is stored for either, so both are named from the email.
    assert first == {
        "email": "jan.kowalski@example.com",
        "display_name": "Jan Kowalski",
        "initials": "JK",
    }
    assert second == {"email": "anna.nowak@pse.pl", "display_name": "Anna Nowak", "initials": "AN"}


def test_stored_names_give_the_initials(
    client: TestClient, client_as: ClientAs, session: Session
) -> None:
    """The summary names the viewer by their stored name, on a team or on none."""
    on_a_team = "adam.walek@example.com"
    on_none = "ewa.nowak@pse.pl"
    team = team_with(client, "Platform", on_a_team, on_none)
    session.execute(
        sa.update(Employee).where(Employee.email == on_a_team).values(name="Adam", surname="Wałek")
    )
    session.execute(sa.update(Employee).where(Employee.email == on_none).values(name="Ewa"))
    session.commit()
    removed = client.delete(f"/teams/{team['id']}/members/{member_id(team, on_none)}")
    assert removed.status_code == 200, removed.json()

    named = client_as(on_a_team).get("/dashboard").json()["current_user"]
    teamless = client_as(on_none).get("/dashboard").json()

    assert (named["display_name"], named["initials"]) == ("Adam Wałek", "AW")
    assert teamless["teams"] == []
    assert (teamless["current_user"]["display_name"], teamless["current_user"]["initials"]) == (
        "Ewa",
        "E",
    )


def test_the_summary_changes_nothing(client_as: ClientAs, assigned: Any, session: Session) -> None:
    """Scenario: The summary changes nothing."""
    (meeting,) = dashboard_of(client_as(VIEWER))["meetings"]

    assert meeting["meeting_id"] is None
    assert (meeting["date"], meeting["start_time"]) == ("2026-10-14", "13:00")
    session.expire_all()
    assert session.scalar(sa.select(sa.func.count()).select_from(Meeting)) == 0


def _busy_team(client: TestClient, client_as: ClientAs, name: str, viewer: str) -> None:
    """A team of `viewer` with two meetings ahead, metrics, values, an answer and items."""
    team = team_with(client, name, viewer)
    set_schedule(client, team["id"])
    today = open_meeting(client, team["id"], "2026-10-12")
    open_meeting(client, team["id"], "2026-10-19")
    metric = add_metric(client, team["id"], f"{name} lead time")
    add_metric(client, team["id"], f"{name} open bugs")
    record(client, team["id"], today["id"], metric["id"], value="3")
    answer(client_as(viewer), team["id"], today["id"])
    problem = problem_for(client, team, viewer, f"{name} builds are flaky", metric_id=metric["id"])
    task_for(client, team, viewer, f"{name} retry", problem_id=problem["id"], stage="do")
    task_for(client, team, viewer, f"{name} closed", stage="act")


def _statements(session: Session, client: TestClient) -> tuple[Any, list[str]]:
    """The dashboard read through `client`, and the statements it cost."""
    session.expire_all()
    statements: list[str] = []

    def count(*args: object) -> None:
        statements.append(str(args[2]))

    connection = session.connection()
    sa.event.listen(connection, "before_cursor_execute", count)
    try:
        summary = dashboard_of(client)
    finally:
        sa.event.remove(connection, "before_cursor_execute", count)
    return summary, statements


def test_the_dashboard_costs_a_fixed_number_of_statements(
    client: TestClient,
    client_as: ClientAs,
    session: Session,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """A viewer on one team and one on three teams with two meetings each cost the same."""
    freeze_today(monkeypatch)
    lone, busy = "lone@example.com", "busy@example.com"
    _busy_team(client, client_as, "Platform", lone)
    for name in ("Payments", "Data Plane", "Identity"):
        _busy_team(client, client_as, name, busy)

    one, one_cost = _statements(session, client_as(lone))
    three, three_cost = _statements(session, client_as(busy))

    # Two opened meetings per team, and the date the schedule proposes after them.
    assert (len(one["teams"]), len(one["meetings"]), len(one["assigned_items"])) == (1, 3, 2)
    assert (len(three["teams"]), len(three["meetings"]), len(three["assigned_items"])) == (3, 9, 6)
    assert all(m["recorded"] is not None for m in three["meetings"] if m["meeting_id"])
    assert len(one_cost) == len(three_cost), (one_cost, three_cost)
    # The teams, their meetings from today on, their active metrics, the values
    # at the listed meetings, the pulse answers, who still owes data, each
    # team's problems and tasks, the metrics the viewer owns and which have
    # values, and the assigned items. The token needs no statement at all.
    assert len(three_cost) == 10, three_cost
