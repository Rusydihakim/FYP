from fastapi.testclient import TestClient

from main import app
from models.rugby_periodization import BiometricInput, calculate_readiness

client = TestClient(app)


def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_cold_start_missing_biometrics_no_crash():
    result = calculate_readiness(BiometricInput(), microcycle_day="MD-3")
    assert 0 <= result.readiness_score <= 100
    assert result.used_cold_start_fallback is True
    assert result.volume_scaling_factor > 0


def test_attention_readiness_scales_volume_25_percent():
    # Moderate HRV, 6h sleep, slightly elevated RHR, moderate soreness -> ~65%
    result = calculate_readiness(
        BiometricInput(
            hrv_rmssd=48.0,
            hrv_baseline_ms=65.0,
            sleep_minutes=360,
            resting_heart_rate=62,
            rhr_baseline_bpm=56.0,
            collision_soreness_score=6,
        ),
        microcycle_day="MD-4",
    )
    assert 50.0 <= result.readiness_score < 80.0
    assert result.readiness_state == "attention"
    assert result.volume_scaling_factor == 0.75
    assert result.rpe_cap == 7.0


def test_concussion_blocks_contact_heavy_and_axial_drills():
    res = client.post(
        "/recommendations",
        json={
            "athlete_id": "a-1",
            "microcycle_day": "MD-4",
            "hrv_rmssd": 70.0,
            "sleep_minutes": 480,
            "resting_heart_rate": 52,
            "collision_soreness_score": 2,
            "contact_cleared": False,
            "is_concussion": True,
            "exercises": [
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
                    "name": "Zercher Squat",
                    "category": "Scrum & Maul Engine",
                    "target_sets": 4,
                    "target_reps": "5 reps",
                    "target_rpe": 8.5,
                    "is_contact_heavy": False,
                },
            ],
        },
    )
    assert res.status_code == 200
    body = res.json()
    names = [ex["name"] for ex in body["adjusted_exercises"]]
    assert "Heavy Prowler Sled Drive" not in names
    assert "Zercher Squat" not in names
    assert all(not ex["is_contact_heavy"] for ex in body["adjusted_exercises"])
    assert any("CONCUSSION" in w for w in body["warnings"])


def test_readiness_audit_counts():
    res = client.post(
        "/readiness-audit",
        json={
            "athletes": [
                {
                    "athlete_id": "u1",
                    "full_name": "Joe Marler",
                    "hrv_rmssd": 72,
                    "sleep_minutes": 490,
                    "resting_heart_rate": 52,
                    "collision_soreness_score": 2,
                    "contact_cleared": True,
                },
                {
                    "athlete_id": "u2",
                    "full_name": "Marcus Smith",
                    "hrv_rmssd": 35,
                    "sleep_minutes": 250,
                    "resting_heart_rate": 70,
                    "collision_soreness_score": 9,
                    "contact_cleared": False,
                },
            ]
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["total_athletes"] == 2
    assert body["optimal_count"] == 1
    assert body["critical_count"] == 1
