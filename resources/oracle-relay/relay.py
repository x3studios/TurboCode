import os
import time
import secrets
from typing import Optional
from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from fastapi.responses import JSONResponse, StreamingResponse
import httpx

APP_SECRET = os.environ.get("TURBOCODE_RELAY_SECRET", "")
if not APP_SECRET:
    raise RuntimeError("Set TURBOCODE_RELAY_SECRET before starting the relay.")

app = FastAPI(title="TurboCode Oracle Relay", version="0.2.1")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["GET", "POST"], allow_headers=["Authorization", "Content-Type"])
ORACLE_UPSTREAM = os.environ.get("TURBOCODE_OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
state = {"online": False, "endpoint": None, "api_key": None, "model": None, "session_id": None, "started_at": None, "stop_requested": False, "last_seen": None}

class RegisterPayload(BaseModel):
    endpoint: str = Field(min_length=8, max_length=500)
    api_key: str = Field(min_length=8, max_length=500)
    model: str = Field(min_length=1, max_length=120)
    session_id: str = Field(min_length=4, max_length=120)

class HeartbeatPayload(BaseModel):
    session_id: str = Field(min_length=4, max_length=120)

class StatusPayload(BaseModel):
    online: bool
    endpoint: Optional[str] = None
    model: Optional[str] = None
    session_id: Optional[str] = None
    started_at: Optional[int] = None
    stop_requested: bool = False
    api_key: Optional[str] = None
    error: Optional[str] = None

def check_auth(value: Optional[str]):
    expected = f"Bearer {APP_SECRET}"
    if not value or not secrets.compare_digest(value, expected):
        raise HTTPException(status_code=401, detail="Unauthorised")

@app.get("/health")
def health():
    return {"ok": True, "service": "turbocode-oracle-relay"}

@app.get("/v1/models")
async def oracle_models(authorization: Optional[str] = Header(default=None)):
    check_auth(authorization)
    async with httpx.AsyncClient(timeout=30.0) as client:
        upstream = await client.get(ORACLE_UPSTREAM + "/v1/models")
    return JSONResponse(status_code=upstream.status_code, content=upstream.json())

@app.post("/v1/chat/completions")
async def oracle_chat(request: Request, authorization: Optional[str] = Header(default=None)):
    check_auth(authorization)
    payload = await request.json()
    if payload.get("stream"):
        client = httpx.AsyncClient(timeout=httpx.Timeout(240.0, read=None))
        try:
            upstream_request = client.build_request("POST", ORACLE_UPSTREAM + "/v1/chat/completions", json=payload)
            upstream = await client.send(upstream_request, stream=True)
        except Exception:
            await client.aclose()
            raise
        async def forward_stream():
            try:
                async for chunk in upstream.aiter_raw():
                    yield chunk
            finally:
                await upstream.aclose()
                await client.aclose()
        headers = {key: upstream.headers[key] for key in ("cache-control", "x-accel-buffering") if key in upstream.headers}
        return StreamingResponse(forward_stream(), status_code=upstream.status_code, media_type=upstream.headers.get("content-type", "text/event-stream"), headers=headers)
    async with httpx.AsyncClient(timeout=240.0) as client:
        upstream = await client.post(ORACLE_UPSTREAM + "/v1/chat/completions", json=payload)
    try:
        content = upstream.json()
    except Exception:
        content = {"error": {"message": upstream.text[:1000]}}
    return JSONResponse(status_code=upstream.status_code, content=content)

@app.post("/v1/gpu/register")
def register(payload: RegisterPayload, authorization: Optional[str] = Header(default=None)):
    check_auth(authorization)
    state.update({"online": True, "endpoint": payload.endpoint.rstrip("/"), "api_key": payload.api_key, "model": payload.model, "session_id": payload.session_id, "started_at": int(time.time()), "stop_requested": False, "last_seen": int(time.time())})
    return {"ok": True}

@app.get("/v1/gpu/status", response_model=StatusPayload)
def status(authorization: Optional[str] = Header(default=None)):
    check_auth(authorization)
    if state.get("last_seen") and time.time() - state["last_seen"] > 90:
        state.update({"online": False, "endpoint": None, "api_key": None, "stop_requested": False})
    return {k: state.get(k) for k in ("online", "endpoint", "model", "session_id", "started_at", "stop_requested", "api_key")}

@app.post("/v1/gpu/heartbeat")
def heartbeat(payload: HeartbeatPayload, authorization: Optional[str] = Header(default=None)):
    check_auth(authorization)
    if payload.session_id != state.get("session_id"):
        raise HTTPException(status_code=409, detail="Unknown session")
    state["last_seen"] = int(time.time())
    return {"ok": True, "stop_requested": bool(state.get("stop_requested"))}

@app.post("/v1/gpu/stop")
def stop(authorization: Optional[str] = Header(default=None)):
    check_auth(authorization)
    if not state.get("online"):
        return {"ok": True, "message": "No GPU session is registered."}
    state["stop_requested"] = True
    return {"ok": True, "message": "Stop requested."}

@app.post("/v1/gpu/clear")
def clear(authorization: Optional[str] = Header(default=None)):
    check_auth(authorization)
    state.update({"online": False, "endpoint": None, "api_key": None, "model": None, "session_id": None, "started_at": None, "stop_requested": False, "last_seen": None})
    return {"ok": True}
