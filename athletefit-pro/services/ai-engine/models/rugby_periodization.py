from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple


# Default baseline values used on Day-1 cold start (when athlete has < 3 days of history)
COLD_START_HRV_BASELINE_MS = 65.0
COLD_START_RHR_BASELINE_BPM = 56.0
TARGET_SLEEP_MINUTES = 480.0  # 8 hours

MICROCYCLE_VOLUME_CAPS: Dict[str, Tuple[float, float]] = {
    "MD-4": (1.00, 9.0),
    "MD-3": (0.85, 9.0),
    "MD-2": (0.60, 7.0),
    "MD-1": (0.35, 6.0),
    "MD": (1.00, 10.0),
    "MD+1": (0.30, 4.0),
    "MD+2": (0.70, 8.0),
}


@dataclass
class BiometricInput:
    hrv_rmssd: Optional[float] = None
    hrv_baseline_ms: Optional[float] = None
    sleep_minutes: Optional[int] = None
    resting_heart_rate: Optional[int] = None
    rhr_baseline_bpm: Optional[float] = None
    collision_soreness_score: Optional[int] = None  # 1 (fresh) to 10 (severe soreness)


@dataclass
class ReadinessResult:
    readiness_score: float
    readiness_state: str  # "optimal" | "attention" | "critical_hold"
    volume_scaling_factor: float
    rpe_cap: float
    used_cold_start_fallback: bool
    recommendation_mode: str  # "full_load" | "scaled_load" | "active_recovery"
    rationale: List[str]


def _clamp(value: float, low: float = 0.0, high: float = 100.0) -> float:
    return max(low, min(high, value))


def calculate_readiness(
    biometrics: BiometricInput,
    microcycle_day: str = "MD-3",
) -> ReadinessResult:
    """
    Weighted readiness algorithm:
      - HRV: 35%
      - Sleep Duration: 30%
      - Resting Heart Rate: 20%
      - Inverse Collision Soreness: 15%
    Includes safe Day-1 cold-start defaults to prevent ZeroDivisionError or NaN.
    """
    rationale: List[str] = []
    used_fallback = False

    # 1. HRV component (35%)
    hrv_baseline = biometrics.hrv_baseline_ms or COLD_START_HRV_BASELINE_MS
    if hrv_baseline <= 0:
        hrv_baseline = COLD_START_HRV_BASELINE_MS
    if biometrics.hrv_rmssd is not None and biometrics.hrv_rmssd > 0:
        hrv_ratio = biometrics.hrv_rmssd / hrv_baseline
        hrv_score = _clamp(hrv_ratio * 85.0)
    else:
        hrv_score = 78.0
        used_fallback = True
        rationale.append("HRV missing: applied cold-start baseline default.")

    # 2. Sleep component (30%)
    if biometrics.sleep_minutes is not None and biometrics.sleep_minutes > 0:
        sleep_score = _clamp((biometrics.sleep_minutes / TARGET_SLEEP_MINUTES) * 100.0)
    else:
        sleep_score = 75.0
        used_fallback = True
        rationale.append("Sleep duration missing: applied neutral 75% sleep score.")

    # 3. Resting Heart Rate component (20%) — lower RHR vs baseline is better
    rhr_baseline = biometrics.rhr_baseline_bpm or COLD_START_RHR_BASELINE_BPM
    if rhr_baseline <= 0:
        rhr_baseline = COLD_START_RHR_BASELINE_BPM
    if biometrics.resting_heart_rate is not None and biometrics.resting_heart_rate > 0:
        rhr_diff = biometrics.resting_heart_rate - rhr_baseline
        # Each +1 bpm above baseline subtracts 4 pts; below baseline adds points
        rhr_score = _clamp(85.0 - (rhr_diff * 4.0))
    else:
        rhr_score = 80.0
        used_fallback = True
        rationale.append("Resting HR missing: applied baseline default.")

    # 4. Inverse Collision Soreness component (15%) — 1 is fresh (100%), 10 is severe (10%)
    if biometrics.collision_soreness_score is not None:
        soreness_clamped = max(1, min(10, biometrics.collision_soreness_score))
        soreness_score = _clamp(((11 - soreness_clamped) / 10.0) * 100.0)
    else:
        soreness_score = 80.0
        used_fallback = True
        rationale.append("Collision soreness missing: applied default readiness.")

    total_score = round(
        (0.35 * hrv_score)
        + (0.30 * sleep_score)
        + (0.20 * rhr_score)
        + (0.15 * soreness_score),
        1,
    )

    # Readiness state & volume scaling thresholds
    if total_score >= 80.0:
        state = "optimal"
        scale = 1.0
        rpe_cap = 9.5
        mode = "full_load"
        rationale.append(
            f"Readiness {total_score}% (>= 80%): cleared for 100% prescribed volume."
        )
    elif total_score >= 50.0:
        state = "attention"
        scale = 0.75
        rpe_cap = 7.0
        mode = "scaled_load"
        rationale.append(
            f"Readiness {total_score}% (50-79%): reduced volume by 25% and capped effort at RPE 7."
        )
    else:
        state = "critical_hold"
        scale = 0.35
        rpe_cap = 4.0
        mode = "active_recovery"
        rationale.append(
            f"Readiness {total_score}% (< 50%): swapped heavy training to active recovery flush."
        )

    # Apply microcycle day cap (e.g., MD-1 taper cannot exceed 35% volume or RPE 6)
    day_key = microcycle_day.upper().strip()
    if day_key in MICROCYCLE_VOLUME_CAPS:
        day_vol_cap, day_rpe_cap = MICROCYCLE_VOLUME_CAPS[day_key]
        if day_vol_cap < scale:
            scale = day_vol_cap
            rationale.append(
                f"Microcycle {day_key} cap applied: volume capped at {int(day_vol_cap * 100)}%."
            )
        if day_rpe_cap < rpe_cap:
            rpe_cap = day_rpe_cap

    return ReadinessResult(
        readiness_score=total_score,
        readiness_state=state,
        volume_scaling_factor=round(scale, 2),
        rpe_cap=round(rpe_cap, 1),
        used_cold_start_fallback=used_fallback,
        recommendation_mode=mode,
        rationale=rationale,
    )
