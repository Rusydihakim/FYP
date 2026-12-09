import math
import time
from typing import List, Optional

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from models.injury_guardrail import apply_injury_guardrails
from models.rugby_periodization import BiometricInput, calculate_readiness

app = FastAPI(
    title="AthleteFit Pro AI Periodization & Safety Engine",
    version="1.0.0",
    description="Calculates weighted readiness scores, scales workout volume, and enforces concussion/injury safety guardrails.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ExerciseItem(BaseModel):
    exercise_id: str
    name: str
    category: str = "Strength & Power"
    target_sets: int = Field(default=4, ge=1, le=12)
    target_reps: str = "4 reps"
    target_rpe: float = Field(default=8.0, ge=1.0, le=10.0)
    is_contact_heavy: bool = False
    positional_bias: str = "neutral"


class RecommendationRequest(BaseModel):
    athlete_id: str
    sport: str = "rugby_union"
    positional_unit: str = "neutral"
    microcycle_day: str = "MD-3"
    hrv_rmssd: Optional[float] = None
    hrv_baseline_ms: Optional[float] = None
    sleep_minutes: Optional[int] = None
    resting_heart_rate: Optional[int] = None
    rhr_baseline_bpm: Optional[float] = None
    collision_soreness_score: Optional[int] = None
    contact_cleared: bool = True
    is_concussion: bool = False
    exercises: List[ExerciseItem] = Field(default_factory=list)


class AdjustedExercise(BaseModel):
    exercise_id: str
    name: str
    category: str
    target_sets: int
    target_reps: str
    target_rpe: float
    is_contact_heavy: bool
    safety_note: Optional[str] = None


class RecommendationResponse(BaseModel):
    athlete_id: str
    readiness_score: float
    readiness_state: str
    volume_scaling_factor: float
    rpe_cap: float
    recommendation_mode: str
    used_cold_start_fallback: bool
    contact_cleared_snapshot: bool
    computed_latency_ms: float
    warnings: List[str]
    rationale: List[str]
    adjusted_exercises: List[AdjustedExercise]


class SquadAthleteBiometric(BaseModel):
    athlete_id: str
    full_name: str
    microcycle_day: str = "MD-3"
    hrv_rmssd: Optional[float] = None
    hrv_baseline_ms: Optional[float] = None
    sleep_minutes: Optional[int] = None
    resting_heart_rate: Optional[int] = None
    rhr_baseline_bpm: Optional[float] = None
    collision_soreness_score: Optional[int] = None
    contact_cleared: bool = True
    is_concussion: bool = False


class ReadinessAuditRequest(BaseModel):
    athletes: List[SquadAthleteBiometric]


class AthleteAuditSummary(BaseModel):
    athlete_id: str
    full_name: str
    readiness_score: float
    readiness_state: str
    volume_scaling_factor: float
    recommendation_mode: str
    medical_hold: bool


class ReadinessAuditResponse(BaseModel):
    total_athletes: int
    optimal_count: int
    attention_count: int
    critical_count: int
    computed_latency_ms: float
    results: List[AthleteAuditSummary]


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "athletefit-ai-engine",
        "version": "1.0.0",
    }


@app.post("/recommendations", response_model=RecommendationResponse)
def generate_recommendations(payload: RecommendationRequest):
    start = time.perf_counter()

    readiness = calculate_readiness(
        BiometricInput(
            hrv_rmssd=payload.hrv_rmssd,
            hrv_baseline_ms=payload.hrv_baseline_ms,
            sleep_minutes=payload.sleep_minutes,
            resting_heart_rate=payload.resting_heart_rate,
            rhr_baseline_bpm=payload.rhr_baseline_bpm,
            collision_soreness_score=payload.collision_soreness_score,
        ),
        microcycle_day=payload.microcycle_day,
    )

    raw_exercises = [ex.model_dump() for ex in payload.exercises]
    safe_exercises, warnings = apply_injury_guardrails(
        raw_exercises,
        contact_cleared=payload.contact_cleared,
        is_concussion=payload.is_concussion,
        recommendation_mode=readiness.recommendation_mode,
    )

    adjusted: List[AdjustedExercise] = []
    for ex in safe_exercises:
        scaled_sets = max(1, int(math.floor(ex["target_sets"] * readiness.volume_scaling_factor + 0.5)))
        capped_rpe = min(float(ex["target_rpe"]), readiness.rpe_cap)
        adjusted.append(
            AdjustedExercise(
                exercise_id=ex["exercise_id"],
                name=ex["name"],
                category=ex.get("category", "Strength & Power"),
                target_sets=scaled_sets,
                target_reps=ex["target_reps"],
                target_rpe=round(capped_rpe, 1),
                is_contact_heavy=bool(ex.get("is_contact_heavy", False)),
                safety_note=ex.get("safety_note"),
            )
        )

    elapsed_ms = round((time.perf_counter() - start) * 1000, 2)

    return RecommendationResponse(
        athlete_id=payload.athlete_id,
        readiness_score=readiness.readiness_score,
        readiness_state=readiness.readiness_state,
        volume_scaling_factor=readiness.volume_scaling_factor,
        rpe_cap=readiness.rpe_cap,
        recommendation_mode=readiness.recommendation_mode,
        used_cold_start_fallback=readiness.used_cold_start_fallback,
        contact_cleared_snapshot=payload.contact_cleared and not payload.is_concussion,
        computed_latency_ms=elapsed_ms,
        warnings=warnings,
        rationale=readiness.rationale,
        adjusted_exercises=adjusted,
    )


@app.post("/readiness-audit", response_model=ReadinessAuditResponse)
def audit_squad_readiness(payload: ReadinessAuditRequest):
    start = time.perf_counter()
    results: List[AthleteAuditSummary] = []
    optimal = 0
    attention = 0
    critical = 0

    for athlete in payload.athletes:
        r = calculate_readiness(
            BiometricInput(
                hrv_rmssd=athlete.hrv_rmssd,
                hrv_baseline_ms=athlete.hrv_baseline_ms,
                sleep_minutes=athlete.sleep_minutes,
                resting_heart_rate=athlete.resting_heart_rate,
                rhr_baseline_bpm=athlete.rhr_baseline_bpm,
                collision_soreness_score=athlete.collision_soreness_score,
            ),
            microcycle_day=athlete.microcycle_day,
        )

        is_hold = (not athlete.contact_cleared) or athlete.is_concussion
        if is_hold or r.readiness_state == "critical_hold":
            critical += 1
        elif r.readiness_state == "attention":
            attention += 1
        else:
            optimal += 1

        results.append(
            AthleteAuditSummary(
                athlete_id=athlete.athlete_id,
                full_name=athlete.full_name,
                readiness_score=r.readiness_score,
                readiness_state="critical_hold" if is_hold else r.readiness_state,
                volume_scaling_factor=0.35 if is_hold else r.volume_scaling_factor,
                recommendation_mode="active_recovery" if is_hold else r.recommendation_mode,
                medical_hold=is_hold,
            )
        )

    elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
    return ReadinessAuditResponse(
        total_athletes=len(results),
        optimal_count=optimal,
        attention_count=attention,
        critical_count=critical,
        computed_latency_ms=elapsed_ms,
        results=results,
    )
