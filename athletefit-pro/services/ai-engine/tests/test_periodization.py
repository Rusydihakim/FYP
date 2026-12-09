import pytest

from models.rugby_periodization import (
    MICROCYCLE_VOLUME_CAPS,
    BiometricInput,
    calculate_readiness,
)


def test_optimal_readiness_full_load():
    result = calculate_readiness(
        BiometricInput(
            hrv_rmssd=75.0,
            hrv_baseline_ms=65.0,
            sleep_minutes=480,
            resting_heart_rate=52,
            rhr_baseline_bpm=56.0,
            collision_soreness_score=1,
        ),
        microcycle_day="MD-4",
    )
    assert result.readiness_score >= 80.0
    assert result.readiness_state == "optimal"
    assert result.volume_scaling_factor == 1.0
    assert result.rpe_cap == 9.0  # capped by MD-4 microcycle RPE cap (9.0 vs 9.5)
    assert result.recommendation_mode == "full_load"
    assert result.used_cold_start_fallback is False


def test_critical_readiness_triggers_active_recovery():
    result = calculate_readiness(
        BiometricInput(
            hrv_rmssd=28.0,
            hrv_baseline_ms=70.0,
            sleep_minutes=210,
            resting_heart_rate=74,
            rhr_baseline_bpm=55.0,
            collision_soreness_score=10,
        ),
        microcycle_day="MD-4",
    )
    assert result.readiness_score < 50.0
    assert result.readiness_state == "critical_hold"
    assert result.volume_scaling_factor == 0.35
    assert result.rpe_cap == 4.0
    assert result.recommendation_mode == "active_recovery"


@pytest.mark.parametrize(
    "field_kwargs,expected_msg",
    [
        ({"hrv_rmssd": None, "sleep_minutes": 480, "resting_heart_rate": 54, "collision_soreness_score": 2}, "HRV missing"),
        ({"hrv_rmssd": 65.0, "sleep_minutes": None, "resting_heart_rate": 54, "collision_soreness_score": 2}, "Sleep duration missing"),
        ({"hrv_rmssd": 65.0, "sleep_minutes": 480, "resting_heart_rate": None, "collision_soreness_score": 2}, "Resting HR missing"),
        ({"hrv_rmssd": 65.0, "sleep_minutes": 480, "resting_heart_rate": 54, "collision_soreness_score": None}, "Collision soreness missing"),
    ],
)
def test_individual_missing_biometric_triggers_fallback(field_kwargs, expected_msg):
    result = calculate_readiness(BiometricInput(**field_kwargs), microcycle_day="MD-4")
    assert result.used_cold_start_fallback is True
    assert any(expected_msg in r for r in result.rationale)


def test_zero_and_negative_baselines_do_not_divide_by_zero():
    result = calculate_readiness(
        BiometricInput(
            hrv_rmssd=65.0,
            hrv_baseline_ms=0.0,
            sleep_minutes=480,
            resting_heart_rate=56,
            rhr_baseline_bpm=-10.0,
            collision_soreness_score=3,
        ),
        microcycle_day="MD-3",
    )
    assert 0.0 <= result.readiness_score <= 100.0
    assert result.used_cold_start_fallback is False


def test_extreme_biometrics_are_clamped_between_0_and_100():
    high = calculate_readiness(
        BiometricInput(
            hrv_rmssd=300.0,
            hrv_baseline_ms=50.0,
            sleep_minutes=900,
            resting_heart_rate=30,
            rhr_baseline_bpm=60.0,
            collision_soreness_score=-5,
        ),
        microcycle_day="MD",
    )
    assert high.readiness_score == 100.0

    low = calculate_readiness(
        BiometricInput(
            hrv_rmssd=1.0,
            hrv_baseline_ms=100.0,
            sleep_minutes=1,
            resting_heart_rate=120,
            rhr_baseline_bpm=50.0,
            collision_soreness_score=99,
        ),
        microcycle_day="MD",
    )
    assert 0.0 <= low.readiness_score <= 5.0


@pytest.mark.parametrize("day_code,caps", list(MICROCYCLE_VOLUME_CAPS.items()))
def test_microcycle_caps_enforced_case_insensitively(day_code, caps):
    vol_cap, rpe_cap = caps
    result = calculate_readiness(
        BiometricInput(
            hrv_rmssd=80.0,
            hrv_baseline_ms=65.0,
            sleep_minutes=480,
            resting_heart_rate=50,
            rhr_baseline_bpm=56.0,
            collision_soreness_score=1,
        ),
        microcycle_day=day_code.lower(),
    )
    assert result.volume_scaling_factor <= vol_cap
    assert result.rpe_cap <= rpe_cap


def test_unknown_microcycle_day_uses_readiness_defaults():
    result = calculate_readiness(
        BiometricInput(
            hrv_rmssd=80.0,
            hrv_baseline_ms=65.0,
            sleep_minutes=480,
            resting_heart_rate=50,
            rhr_baseline_bpm=56.0,
            collision_soreness_score=1,
        ),
        microcycle_day="CUSTOM-DAY",
    )
    assert result.volume_scaling_factor == 1.0
    assert result.rpe_cap == 9.5
