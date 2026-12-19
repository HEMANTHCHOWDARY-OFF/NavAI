import asyncio
import base64
import json
import sys
import edge_tts


async def synthesize_one(req_id, text, voice, rate, pitch):
    try:
        communicate = edge_tts.Communicate(
            text=text,
            voice=voice,
            rate=rate,
            pitch=pitch,
            boundary="WordBoundary",
        )
        total_bytes = 0
        max_end_ms = 0.0

        async for chunk in communicate.stream():
            ctype = chunk.get("type")
            if ctype == "audio":
                data = chunk.get("data")
                if data:
                    total_bytes += len(data)
                    b64 = base64.b64encode(data).decode("ascii")
                    payload = {"type": "audio", "data": b64}
                    if req_id is not None:
                        payload["id"] = req_id
                    sys.stdout.write(json.dumps(payload) + "\n")
                    sys.stdout.flush()
            elif ctype == "WordBoundary":
                offset_ms = float(chunk.get("offset", 0)) / 10000.0
                duration_ms = float(chunk.get("duration", 0)) / 10000.0
                end_ms = offset_ms + duration_ms
                if end_ms > max_end_ms:
                    max_end_ms = end_ms
                payload = {
                    "type": "word",
                    "text": chunk.get("text", ""),
                    "offsetMs": round(offset_ms, 1),
                    "durationMs": round(duration_ms, 1),
                }
                if req_id is not None:
                    payload["id"] = req_id
                sys.stdout.write(json.dumps(payload) + "\n")
                sys.stdout.flush()

        done_payload = {
            "type": "done",
            "bytes": total_bytes,
            "durationMs": round(max_end_ms, 1),
        }
        if req_id is not None:
            done_payload["id"] = req_id
        sys.stdout.write(json.dumps(done_payload) + "\n")
        sys.stdout.flush()
    except Exception as exc:
        err_payload = {"type": "error", "message": str(exc)}
        if req_id is not None:
            err_payload["id"] = req_id
        sys.stdout.write(json.dumps(err_payload) + "\n")
        sys.stdout.flush()


async def run_daemon():
    loop = asyncio.get_running_loop()
    tasks = set()
    sys.stdout.write(json.dumps({"type": "ready"}) + "\n")
    sys.stdout.flush()

    while True:
        line = await loop.run_in_executor(None, sys.stdin.readline)
        if not line:
            break
        line = line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
        except Exception:
            continue

        req_id = req.get("id")
        text = str(req.get("text") or "").strip()
        voice = str(req.get("voice") or "en-GB-RyanNeural")
        rate = str(req.get("rate") or "+4%")
        pitch = str(req.get("pitch") or "+0Hz")

        if not text:
            sys.stdout.write(json.dumps({"id": req_id, "type": "error", "message": "Empty text"}) + "\n")
            sys.stdout.flush()
            continue

        task = asyncio.create_task(synthesize_one(req_id, text, voice, rate, pitch))
        tasks.add(task)
        task.add_done_callback(tasks.discard)

    if tasks:
        await asyncio.gather(*tasks, return_exceptions=True)


async def main():
    if "--daemon" in sys.argv:
        await run_daemon()
        return 0

    voice = sys.argv[1] if len(sys.argv) > 1 else "en-GB-RyanNeural"
    rate = sys.argv[2] if len(sys.argv) > 2 else "+4%"
    pitch = sys.argv[3] if len(sys.argv) > 3 else "+0Hz"
    text = sys.stdin.read().strip()

    if not text:
        sys.stdout.write(json.dumps({"type": "error", "message": "Empty text"}) + "\n")
        sys.stdout.flush()
        return 1

    await synthesize_one(None, text, voice, rate, pitch)
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
