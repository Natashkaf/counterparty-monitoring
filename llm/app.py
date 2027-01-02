from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from llm.config import settings
from llm.schemas import (
    AdviseRequest,
    AdviseResponse,
    DiffPayload,
    ExplainResponse,
    ExtractRequest,
    ExtractResponse,
    HealthResponse,
    PrioritizeResponse,
    SummaryRequest,
    SummaryResponse,
)
from llm import service


app = FastAPI(title="Контрагент.Монитор LLM")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        model_enabled=settings.model_enabled,
        model=settings.llm_model if settings.model_enabled else None,
    )


@app.post("/extract", response_model=ExtractResponse)
def extract(payload: ExtractRequest) -> ExtractResponse:
    return service.extract(payload)


@app.post("/explain", response_model=ExplainResponse)
def explain(payload: DiffPayload) -> ExplainResponse:
    return service.explain(payload)


@app.post("/prioritize", response_model=PrioritizeResponse)
def rank(payload: DiffPayload) -> PrioritizeResponse:
    return service.rank(payload)


@app.post("/advise", response_model=AdviseResponse)
def advise(payload: AdviseRequest) -> AdviseResponse:
    return service.advise(payload)


@app.post("/summary", response_model=SummaryResponse)
def summary(payload: SummaryRequest) -> SummaryResponse:
    return service.summarize(payload)
