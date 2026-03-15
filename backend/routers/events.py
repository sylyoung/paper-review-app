import asyncio
import json
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from .. import crud

router = APIRouter(prefix="/api/papers", tags=["events"])

@router.get("/{paper_id}/stream")
async def sse_stream(paper_id: int):
    q: asyncio.Queue = asyncio.Queue()
    crud.add_listener(paper_id, q)

    async def event_generator():
        try:
            yield "data: {\"type\": \"connected\"}\n\n"
            while True:
                try:
                    event = await asyncio.wait_for(q.get(), timeout=30)
                    yield f"data: {json.dumps(event)}\n\n"
                except asyncio.TimeoutError:
                    yield "data: {\"type\": \"heartbeat\"}\n\n"
        finally:
            crud.remove_listener(paper_id, q)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )
