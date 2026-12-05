#!/usr/bin/env python3
"""Renderiza el tráiler: Chromium (GPU) -> fotogramas CDP -> ffmpeg h264_nvenc (GPU) + música."""
import asyncio, json, subprocess, sys, os, time, base64, urllib.request, signal, argparse, shutil
import websockets
ap = argparse.ArgumentParser(); ap.add_argument("--out", default="trailer.mp4"); ap.add_argument("--fps", type=int, default=30); ap.add_argument("--dur", type=float, default=70)
ap.add_argument("--still", type=float, nargs="*"); ap.add_argument("--stilldir", default="stills"); ap.add_argument("--music", default="/home/gabriel-plasencia/Música/soundtrack/soundtrackofficial/Light the Fire.mp3")
ap.add_argument("--js", default=""); ap.add_argument("--nocam", action="store_true"); ap.add_argument("--scale", type=float, default=1.5); ap.add_argument("--from_t", type=float, default=0)
a = ap.parse_args(); HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
PORT, DPORT = 8781, 9334
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
prof = os.path.expanduser("~/ftp-chromium-profile"); shutil.rmtree(prof, ignore_errors=True)
chrome = subprocess.Popen(["chromium", "--headless=new", f"--remote-debugging-port={DPORT}", f"--user-data-dir={prof}", "--no-sandbox", "--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--enable-zero-copy", "--use-gl=angle", "--use-angle=gl", "--hide-scrollbars", "--mute-audio", "--autoplay-policy=no-user-gesture-required", "--window-size=1280,720", "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def cleanup():
    for p in (chrome, srv):
        try: p.terminate()
        except Exception: pass

import numpy as np, wave
def make_sfx(marks, dur, path, sr=44100):
    n = int(dur * sr); L = np.zeros(n, np.float32); rng = np.random.default_rng(7); t_all = np.arange(n) / sr
    def add(t0, x, g=1.0):
        i = int(t0 * sr); 
        if i < 0 or i >= n: return
        x = x[: n - i]; L[i:i + len(x)] += (x * g).astype(np.float32)
    def boom(g=1.0):
        t = np.arange(int(1.6 * sr)) / sr; f = 38 + 70 * np.exp(-t * 5); ph = 2 * np.pi * np.cumsum(f) / sr
        body = np.sin(ph) * np.exp(-t * 2.6); nz = rng.standard_normal(len(t)); k = np.exp(-t * 14)
        k2 = np.convolve(nz, np.ones(40) / 40, mode="same") * k * 0.9
        return (body * 1.0 + k2 * 0.6) * g
    def hit(g=1.0):
        t = np.arange(int(0.5 * sr)) / sr; f = 55 + 120 * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / sr
        nz = rng.standard_normal(len(t)); click = np.convolve(nz, np.ones(6) / 6, mode="same") * np.exp(-t * 60)
        return (np.sin(ph) * np.exp(-t * 9) + click * 0.5) * g
    def riser(d, g=1.0):
        t = np.arange(int(d * sr)) / sr; u = t / d; nz = rng.standard_normal(len(t))
        # ruido con filtro paso-alto que sube: diferencia de ruido suavizado
        out = np.zeros_like(nz); 
        for w in (60, 25, 10, 4, 1):
            sm = np.convolve(nz, np.ones(w) / w, mode="same"); seg = (u > 1 - (w ** 0.25) / 3.0).astype(float) if False else 1.0
            out += (nz - sm) * 0.0 if w == 60 else 0
        hp = nz - np.convolve(nz, np.ones(8) / 8, mode="same")
        sweep = np.sin(2 * np.pi * np.cumsum(180 + 2400 * u ** 2) / sr)
        return (hp * 0.5 * u ** 2.5 + sweep * 0.35 * u ** 3) * g
    def whoosh(g=1.0):
        t = np.arange(int(0.45 * sr)) / sr; env = np.sin(np.pi * np.clip(t / 0.45, 0, 1)) ** 2; nz = rng.standard_normal(len(t))
        return (nz - np.convolve(nz, np.ones(14) / 14, mode="same")) * env * 0.35 * g
    # momentos fijos: subidas y golpes grandes
    add(22.0 - 3.2, riser(3.2, 0.9)); add(22.0, boom(1.0)); add(34.0, boom(0.7)); add(39.5, boom(0.55)); add(45.8, boom(0.7)); add(52.0, boom(0.7)); add(63.5 - 1.8, riser(1.8, 0.8)); add(63.6, boom(1.0)); add(64.9, boom(0.45))
    for t in (7.65,): add(t, boom(0.5))
    for t in (7.0, 33.6, 39.2, 45.4, 51.7, 63.0): add(t, whoosh(1.0))
    for im in marks["im"]:
        if im["t"] > 60: continue
        add(im["t"], hit(min(1.0, 0.45 + 0.25 * im["amp"])))
    for fl in marks["fl"]:
        if fl["a"] >= 0.8 and fl["t"] not in (22.0, 63.6, 7.7): add(fl["t"], hit(0.6))
    pk = np.max(np.abs(L)) or 1; L = np.tanh(L * 1.1) * 0.9
    pcm = (np.stack([L, L], 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())

seen_err = set()
async def main():
    for _ in range(60):
        try: tabs = json.load(urllib.request.urlopen(f"http://127.0.0.1:{DPORT}/json")); break
        except Exception: await asyncio.sleep(0.5)
    ws_url = [t for t in tabs if t["type"] == "page"][0]["webSocketDebuggerUrl"]
    async with websockets.connect(ws_url, max_size=2**27) as ws:
        n = 0
        async def cmd(m, **p):
            nonlocal n; n += 1; await ws.send(json.dumps({"id": n, "method": m, "params": p}))
            while True:
                r = json.loads(await ws.recv())
                if r.get("id") == n: return r
        async def ev(js):
            r = await cmd("Runtime.evaluate", expression=js, returnByValue=True)
            if "exceptionDetails" in r.get("result", {}):
                d = r["result"]["exceptionDetails"]; k = (d.get("exception") or {}).get("description", "")[:260]
                if k not in seen_err: seen_err.add(k); print("JS ERR", k.replace("\n", " | "))
            return r.get("result", {}).get("result", {}).get("value")
        await cmd("Emulation.setDeviceMetricsOverride", width=1280, height=720, deviceScaleFactor=a.scale, mobile=False)
        await cmd("Page.enable"); await cmd("Runtime.enable")
        await cmd("Page.navigate", url=f"http://127.0.0.1:{PORT}/trailer/trailer.html?fps={a.fps}&nocam={1 if a.nocam else 0}")
        for _ in range(120):
            await asyncio.sleep(0.5)
            if await ev("typeof __ready==='function' && __ready()"): break
        print("ERRS", await ev("JSON.stringify(__errs)"), "ready", await ev("typeof __ready"), await ev("typeof __frame"))
        await ev("dispatchEvent(new Event('resize'))"); await asyncio.sleep(0.5)
        total = int(a.dur * a.fps)
        async def shot():
            r = await cmd("Page.captureScreenshot", format="jpeg", quality=93)
            return base64.b64decode(r["result"]["data"])
        if a.still is not None:
            os.makedirs(a.stilldir, exist_ok=True); want = sorted(a.still); wi = 0
            for i in range(total):
                await ev(f"__frame({i})")
                if wi < len(want) and i >= int(want[wi] * a.fps):
                    open(f"{a.stilldir}/t{want[wi]:05.1f}.jpg", "wb").write(await shot()); wi += 1
                if wi >= len(want): break
            if a.js: print("JS>", await ev(a.js))
            print("ERRS_END", (await ev("JSON.stringify(__errs.slice(0,4))")) or "")
            return
        silent = a.out + ".silent.mp4"
        ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-framerate", str(a.fps), "-c:v", "mjpeg", "-i", "-",
            "-c:v", "h264_nvenc", "-preset", "p5", "-tune", "hq", "-rc", "vbr", "-cq", "19", "-b:v", "0", "-pix_fmt", "yuv420p", "-r", str(a.fps), "-t", str(a.dur), silent], stdin=subprocess.PIPE)
        t0 = time.time()
        for i in range(total):
            await ev(f"__frame({i})"); ff.stdin.write(await shot())
            if i % 120 == 0: print(f"{i}/{total} {time.time()-t0:.0f}s", flush=True)
        ff.stdin.close(); ff.wait()
        marks = json.loads(await ev("JSON.stringify({im:IMPACTS,fl:FLASHES})"))
        make_sfx(marks, a.dur, os.path.join(HERE, "sfx.wav"))
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", silent, "-i", a.music, "-i", os.path.join(HERE, "sfx.wav"), "-filter_complex",
            f"[1:a]afade=t=in:d=1.2,afade=t=out:st=64:d=2.5,apad=whole_dur={a.dur},volume=1.0[m];[2:a]volume=0.85[s];[m][s]amix=inputs=2:normalize=0:duration=longest,alimiter=limit=0.95[a]",
            "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-t", str(a.dur), "-movflags", "+faststart", a.out], check=True)
        os.remove(silent); print("OK", a.out)
try: asyncio.run(main())
finally: cleanup()
