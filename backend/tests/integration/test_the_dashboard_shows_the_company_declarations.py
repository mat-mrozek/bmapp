"""The API half of "The dashboard shows the company declarations" in specs/dashboard/spec.md.

How the declarations are laid out and redisplayed on a language change is
the frontend's; this is which declarations the summary carries.
"""

from fastapi.testclient import TestClient

from tests.integration.dashboard_api import dashboard_of


def test_the_declarations_are_the_companys(client: TestClient) -> None:
    """Scenario: The declarations are the company's."""
    declarations = dashboard_of(client)["declarations"]

    assert declarations["mission"]["pl"] == "Jesteśmy po to, aby zmieniać energetykę na lepsze"
    assert declarations["vision"]["pl"] == "Tworzymy rozwiązania dla energetyki przyszłości"
    assert [value["name"]["pl"] for value in declarations["values"]] == [
        "Skuteczność",
        "Innowacyjność",
        "Pasja",
        "Współdziałanie",
    ]
    assert [
        (group["year"], [item["pl"] for item in group["items"]]) for group in declarations["goals"]
    ] == [(2030, ["TTM ≤ 3 miesiące", "NPS 50+", "eNPS 35+"])]
    assert set(declarations) == {"mission", "vision", "values", "goals"}


def test_the_declarations_are_translated(client: TestClient) -> None:
    """Scenario: The declarations are translated (the API half)."""
    declarations = dashboard_of(client)["declarations"]

    assert declarations["mission"]["en"] == (
        "We are here to change the energy sector for the better"
    )
    assert [value["name"]["en"] for value in declarations["values"]] == [
        "Effectiveness",
        "Innovation",
        "Passion",
        "Collaboration",
    ]
    assert [item["en"] for group in declarations["goals"] for item in group["items"]] == [
        "TTM ≤ 3 months",
        "NPS 50+",
        "eNPS 35+",
    ]
