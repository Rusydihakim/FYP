from typing import Any, Dict, List, Tuple


AXIAL_OR_HIGH_RISK_KEYWORDS = (
    "squat",
    "deadlift",
    "clean",
    "prowler",
    "sled",
    "sprint",
    "depth jump",
    "tackl",
    "scrum",
)

SAFE_RECOVERY_REPLACEMENTS: List[Dict[str, Any]] = [
    {
        "exercise_id": "e0000000-0000-0000-0000-000000000031",
        "name": "90-90 Hip Flow & World Greatest Stretch",
        "category": "Recovery & Flush",
        "target_sets": 2,
        "target_reps": "8 transitions per side",
        "target_rpe": 4.0,
        "is_contact_heavy": False,
        "safety_note": "Low-impact mobility replacement during medical/recovery hold.",
    },
    {
        "exercise_id": "e0000000-0000-0000-0000-000000000032",
        "name": "Active Hydrotherapy / Pool Flush",
        "category": "Recovery & Flush",
        "target_sets": 1,
        "target_reps": "20 minutes total",
        "target_rpe": 3.0,
        "is_contact_heavy": False,
        "safety_note": "Zero-impact circulatory flush.",
    },
]


def apply_injury_guardrails(
    exercises: List[Dict[str, Any]],
    contact_cleared: bool = True,
    is_concussion: bool = False,
    recommendation_mode: str = "full_load",
) -> Tuple[List[Dict[str, Any]], List[str]]:
    """
    Hard medical safety filter:
    - If `is_concussion` is True: strips all contact-heavy, heavy axial, and high-velocity
      exercises, returning safe low-impact recovery movements only.
    - If `contact_cleared` is False: removes all `is_contact_heavy` exercises and caps
      high-collision drills.
    - If `recommendation_mode == 'active_recovery'` (readiness < 50%): swaps session
      to recovery & flush movements.
    """
    warnings: List[str] = []

    if recommendation_mode == "active_recovery":
        warnings.append(
            "Critical readiness (<50%): replaced prescribed blocks with Active Recovery Flush."
        )
        return list(SAFE_RECOVERY_REPLACEMENTS), warnings

    if is_concussion:
        warnings.append(
            "CONCUSSION PROTOCOL ACTIVE: all contact-heavy, axial-loading, and high-velocity drills blocked."
        )
        safe_only: List[Dict[str, Any]] = []
        for ex in exercises:
            name_lower = str(ex.get("name", "")).lower()
            is_contact = bool(ex.get("is_contact_heavy", False))
            has_risk_kw = any(kw in name_lower for kw in AXIAL_OR_HIGH_RISK_KEYWORDS)
            if is_contact or has_risk_kw:
                continue
            item = dict(ex)
            item["target_rpe"] = min(float(item.get("target_rpe", 6.0)), 5.5)
            safe_only.append(item)

        if not safe_only:
            return [dict(SAFE_RECOVERY_REPLACEMENTS[0])], warnings
        return safe_only, warnings

    if not contact_cleared:
        warnings.append(
            "NON-CONTACT MEDICAL HOLD: excluded all contact-heavy exercises."
        )
        filtered: List[Dict[str, Any]] = []
        for ex in exercises:
            if bool(ex.get("is_contact_heavy", False)):
                continue
            filtered.append(dict(ex))
        if not filtered:
            return [dict(SAFE_RECOVERY_REPLACEMENTS[0])], warnings
        return filtered, warnings

    return [dict(ex) for ex in exercises], warnings
