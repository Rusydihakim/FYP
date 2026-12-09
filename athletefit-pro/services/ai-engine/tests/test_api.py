from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_recommendations_applies_md_minus_1_taper_and_rpe_cap():
    res = client.post(
        "/recommendations",
        json={
            "athlete_id": "a-taper",
            "microcycle_day": "MD-1",
            "hrv_rmssd": 78.0,
            "hrv_baseline_ms": 65.0,
            "sleep_minutes": 480,
            "resting_heart_rate": 52,
            "rhr_baseline_bpm": 56.0,
            "collision_soreness_score": 1,
            "contact_cleared": True,
            "is_concussion": False,
            "exercises": [
                {
                    "exercise_id": "e1",
                    "name": "Trap Bar Deadlift Jump",
                    "category": "Ballistic Power",
                    "target_sets": 4,
                    "target_reps": "3 reps",
                    "target_rpe": 9.0,
                    "is_contact_heavy": False,
                }
            ],
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["readiness_state"] == "optimal"
    assert body["volume_scaling_factor"] == 0.35
    assert body["rpe_cap"] == 6.0
    assert body["computed_latency_ms"] >= 0
    ex = body["adjusted_exercises"][0]
    assert ex["target_sets"] == 1  # round(4 * 0.35) = 1
    assert ex["target_rpe"] == 6.0  # capped from 9.0 to 6.0


def test_recommendations_rejects_invalid_exercise_bounds():
    res = client.post(
        "/recommendations",
        json={
            "athlete_id": "a-invalid",
            "exercises": [
                {
                    "exercise_id": "e1",
                    "name": "Bad Sets",
                    "target_sets": 99,  # > le=12
                    "target_rpe": 8.0,
                }
            ],
        },
    )
    assert res.status_code == 422


def test_readiness_audit_empty_squad_and_medical_hold_flags():
    empty_res = client.post("/readiness-audit", json={"athletes": []})
    assert empty_res.status_code == 200
    empty_body = empty_res.json()
    assert empty_body["total_athletes"] == 0
    assert empty_body["results"] == []

    res = client.post(
        "/readiness-audit",
        json={
            "athletes": [
                {
                    "athlete_id": "u1",
                    "full_name": "Cleared Athlete",
                    "hrv_rmssd": 70,
                    "sleep_minutes": 480,
                    "resting_heart_rate": 54,
                    "collision_soreness_score": 2,
                    "contact_cleared": True,
                    "is_concussion": False,
                },
                {
                    "athlete_id": "u2",
                    "full_name": "Concussion Hold",
                    "hrv_rmssd": 70,
                    "sleep_minutes": 480,
                    "resting_heart_rate": 54,
                    "collision_soreness_score": 2,
                    "contact_cleared": True,
                    "is_concussion": True,
                },
            ]
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["total_athletes"] == 2
    by_id = {r["athlete_id"]: r for r in body["results"]}
    assert by_id["u1"]["medical_hold"] is False
    assert by_id["u2"]["medical_hold"] is True
