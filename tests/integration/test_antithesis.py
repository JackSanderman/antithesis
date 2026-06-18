from gltest import get_contract_factory
from gltest.assertions import tx_execution_succeeded

LEANINGS = ("AFFIRM", "NEGATE", "HUNG")


def test_contest_consensus():
    factory = get_contract_factory("Antithesis")
    contract = factory.deploy(args=[])

    # Baseline: nothing tabled, nothing contested.
    stats0 = contract.get_stats(args=[]).call()
    assert int(stats0["theses"]) == 0
    assert int(stats0["contests"]) == 0

    # Table a real proposition with a robust, lopsided leaning. A steelman
    # exists for both sides, but the affirmative is decisively stronger, so
    # independent validator runs reliably converge on the same leaning (the
    # contract requires the leaning to match exactly across validators).
    thesis_id = contract.table_thesis(
        args=[
            "Using version control is better than emailing zip files of source code.",
        ]
    ).transact()
    assert tx_execution_succeeded(thesis_id)

    stats1 = contract.get_stats(args=[]).call()
    assert int(stats1["theses"]) == 1

    # The tabled proposition is OPEN with empty cases until it is contested.
    rec = contract.get_thesis(args=["thesis-0"]).call()
    assert rec["status"] == "OPEN"
    assert rec["leaning"] == ""
    assert rec["for_case"] == ""

    # The AI consensus write: the Dialectician authors both steelmen and rules
    # the contest under validator consensus (leaning exact, margin within
    # tolerance). The deterministic backstop then seals the verdict.
    rc = contract.contest(args=["thesis-0"]).transact(wait_interval=5000, wait_retries=120)
    assert tx_execution_succeeded(rc)

    # The contest must have landed a verdict and updated the tallies.
    stats2 = contract.get_stats(args=[]).call()
    assert int(stats2["contests"]) == 1
    assert int(stats2["affirm"]) + int(stats2["negate"]) + int(stats2["hung"]) == 1

    settled = contract.get_thesis(args=["thesis-0"]).call()
    assert settled["status"] == "SETTLED"
    assert settled["leaning"] in LEANINGS
    margin = int(settled["margin"])
    assert 0 <= margin <= 100
    # Both honest steelmen must have been authored by the Dialectician.
    assert isinstance(settled["for_case"], str) and len(settled["for_case"]) > 0
    assert isinstance(settled["against_case"], str) and len(settled["against_case"]) > 0

    # The closeness floor backstop: a sub-floor margin is always sealed HUNG.
    if margin < 12:
        assert settled["leaning"] == "HUNG"

    print(
        f"\nDIALECTIC VERDICT: {settled['leaning']}  margin={margin}"
        f"\n  FOR:     {settled['for_case'][:120]!r}"
        f"\n  AGAINST: {settled['against_case'][:120]!r}"
    )

    # The settled proposition appears in the paged ledger.
    page = contract.get_theses(args=[0]).call()
    assert any(t.get("id") == "thesis-0" for t in page)
