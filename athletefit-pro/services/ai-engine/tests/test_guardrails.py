from models.injury_guardrail import (
    SAFE_RECOVERY_REPLACEMENTS,
    apply_injury_guardrails,
)


def _sample_exercises():
    return [
        {
            "exercise_id": "e1",
            "name": "Heavy Prowler Sled Drive",
            "category": "Scrum & Maul Engine",
            "target_sets": 5,
            "target_reps": "20m",
            "target_rpe": 9.0,
            "is_contact_heavy": True,
        },
        {
            "exercise_id": "e2",
            "name": "Back Squat",
            "category": "Strength & Power",
            "target_sets": 4,
            "target_reps": "5 reps",
            "target_rpe": 8.5,
            "is_contact_heavy": False,
        },
        {
            "exercise_id": "e3",
            "name": "Banded Pallof Press",
            "category": "Core & Anti-Rotation",
            "target_sets": 3,
            "target_reps": "10 per side",
            "target_rpe": 7.0,
            "is_contact_heavy": False,
        },
    ]


def test_full_load_cleared_returns_all_exercises_without_warnings():
    exercises = _sample_exercises()
    safe, warnings = apply_injury_guardrails(
        exercises,
        contact_cleared=True,
        is_concussion=False,
        recommendation_mode="full_load",
    )
    assert len(safe) == 3
    assert warnings == []
    # Returned items are copies, not mutating caller input
    safe[0]["target_rpe"] = 1.0
    assert exercises[0]["target_rpe"] == 9.0


def test_active_recovery_replaces_all_blocks():
    safe, warnings = apply_injury_guardrails(
        _sample_exercises(),
        contact_cleared=True,
        is_concussion=False,
        recommendation_mode="active_recovery",
    )
    assert safe == SAFE_RECOVERY_REPLACEMENTS
    assert any("Active Recovery Flush" in w for w in warnings)


def test_non_contact_hold_excludes_only_contact_heavy_drills():
    safe, warnings = apply_injury_guardrails(
        _sample_exercises(),
        contact_cleared=False,
        is_concussion=False,
        recommendation_mode="full_load",
    )
    names = [ex["name"] for ex in safe]
    assert "Heavy Prowler Sled Drive" not in names
    assert "Back Squat" in names
    assert "Banded Pallof Press" in names
    assert any("NON-CONTACT MEDICAL HOLD" in w for w in warnings)


def test_non_contact_hold_falls_back_when_all_exercises_are_contact_heavy():
    only_contact = [_sample_exercises()[0]]
    safe, warnings = apply_injury_guardrails(
        only_contact,
        contact_cleared=False,
        is_concussion=False,
        recommendation_mode="full_load",
    )
    assert len(safe) == 1
    assert safe[0]["exercise_id"] == SAFE_RECOVERY_REPLACEMENTS[0]["exercise_id"]
    assert any("NON-CONTACT MEDICAL HOLD" in w for w in warnings)


def test_concussion_protocol_keeps_low_impact_and_caps_rpe_at_5_5():
    safe, warnings = apply_injury_guardrails(
        _sample_exercises(),
        contact_cleared=True,
        is_concussion=True,
        recommendation_mode="full_load",
    )
    names = [ex["name"] for ex in safe]
    assert names == ["Banded Pallof Press"]
    assert safe[0]["target_rpe"] == 5.5
    assert any("CONCUSSION PROTOCOL ACTIVE" in w for w in warnings)


def test_concussion_protocol_falls_back_when_all_drills_blocked():
    risky_only = _sample_exercises()[:2]  # Prowler Sled + Back Squat
    safe, warnings = apply_injury_guardrails(
        risky_only,
        contact_cleared=False,
        is_concussion=True,
        recommendation_mode="full_load",
    )
    assert len(safe) == 1
    assert safe[0]["exercise_id"] == SAFE_RECOVERY_REPLACEMENTS[0]["exercise_id"]
    assert any("CONCUSSION" in w for w in warnings)
