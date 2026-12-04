"""Two-pass trailer assembler (CPU-friendly, fade-to-black transitions)."""
import json, subprocess, sys, os, shutil

R = "NATAN_STUDIO_ANIME/08_FINAL_RENDERS"
FF = "ffmpeg"
FONT = "/home/user/03N/.agents/skills/canvas-design/canvas-fonts/BigShoulders-Bold.ttf"
FONT_BODY = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

GRADES = {
 "cine":     "eq=contrast=1.12:saturation=0.92:gamma=0.98,vignette=PI/4.6",
 "noir":     "eq=contrast=1.38:saturation=0.52:brightness=-0.05,colorbalance=bs=0.09:bm=0.07:bh=0.045,vignette=PI/4.0",
 "warm":     "colorbalance=rh=0.075:rm=0.055:bh=-0.045,eq=saturation=1.12:gamma=1.03,vignette=PI/4.8",
 "golden":   "colorbalance=rh=0.10:rm=0.065:bh=-0.05,eq=saturation=1.08:contrast=1.1,vignette=PI/4.6",
 "flashback":"eq=saturation=0.78:contrast=0.96:gamma=1.10,vignette=PI/4.3",
}

def has_audio(path):
    out = subprocess.run([FF, "-hide_banner", "-i", path], capture_output=True, text=True).stderr
    return "Audio:" in out

def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def seg_text(drawtexts):
    if not drawtexts: return ""
    chain = []
    for dt in drawtexts:
        (text, start, end, size, color, yf) = dt
        chain.append(
            f"drawtext=fontfile={FONT}:text='{text}':fontcolor={color}:fontsize={size}:"
            f"x=(w-text_w)/2:y=h*{yf}:enable='between(t\\,{start}\\,{end})':alpha='min(1\\,t/{start + 0.25})'")
    return "," + ",".join(chain)

def build(name, entries, aspect, fade, end_card_dur, crf, overlays, bed_order=None):
    W, H = (1920, 1080) if aspect == "16:9" else (1080, 1920)
    wdir = f"/tmp/trailers/work_{name}"
    shutil.rmtree(wdir, ignore_errors=True)
    os.makedirs(wdir)

    segs = []
    for i, (f, ss, d, g) in enumerate(entries):
        src = f"{R}/{f}"
        assert os.path.isfile(src), src
        out = f"{wdir}/seg_{i:02d}.mp4"
        vf = (f"fps=24,scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,"
              f"{GRADES[g]},fade=t=in:st=0:d={fade},fade=t=out:st={max(0.0, d - fade):.3f}:d={fade},format=yuv420p")
        ov = overlays.get(i)
        if ov:
            vf += seg_text(ov)
        cmd = [FF, "-hide_banner", "-y", "-ss", str(ss), "-t", str(d), "-i", src]
        if has_audio(src):
            af = f"aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume=0.35,afade=t=in:st=0:d=0.2,afade=t=out:st={max(0.0, d - 0.2):.3f}:d=0.2"
            cmd += ["-af", af, "-c:a", "aac", "-b:a", "96k"]
        else:
            cmd += ["-f", "lavfi", "-t", str(d), "-i", "anullsrc=r=48000:cl=stereo", "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "96k", "-shortest"]
        cmd += ["-vf", vf, "-c:v", "libx264", "-preset", "veryfast", "-crf", str(crf), "-movflags", "+faststart", out]
        run(cmd)
        segs.append(out)
        print(f"seg {i+1}/{len(entries)} done ({f})", flush=True)

    # end card segment
    ec = f"{wdir}/endcard.mp4"
    ec_vf = (f"drawtext=fontfile={FONT}:text='NATAN\\: THE HIDDEN WARRIOR':fontcolor=white:fontsize={int(H*0.062)}:"
             f"x=(w-text_w)/2:y=h*0.33:alpha='min(1\\,t/0.6)',"
             f"drawtext=fontfile={FONT}:text='NEW SEASON':fontcolor=0x4da3ff:fontsize={int(H*0.10)}:"
             f"x=(w-text_w)/2:y=h*0.44:alpha='min(1\\,max(0\\,(t-0.4)/0.6))',"
             f"drawtext=fontfile={FONT_BODY}:text='COMING SOON':fontcolor=0x9fb4d8:fontsize={int(H*0.028)}:"
             f"x=(w-text_w)/2:y=h*0.615:alpha='min(1\\,max(0\\,(t-0.9)/0.7))',"
             f"drawtext=fontfile={FONT_BODY}:text='N A T A N   S T U D I O':fontcolor=0x5b6c94:fontsize={int(H*0.020)}:"
             f"x=(w-text_w)/2:y=h*0.78:alpha='min(1\\,max(0\\,(t-1.2)/0.8))',fade=t=out:st={end_card_dur-0.7:.2f}:d=0.7")
    run([FF, "-hide_banner", "-y", "-f", "lavfi", "-i", f"color=c=black:s={W}x{H}:r=24:d={end_card_dur}",
         "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo:d={end_card_dur}",
         "-map", "0:v", "-map", "1:a", "-vf", ec_vf, "-c:v", "libx264", "-preset", "veryfast",
         "-crf", "26", "-c:a", "aac", "-b:a", "96k", "-pix_fmt", "yuv420p", "-shortest", ec])
    segs.append(ec)

    # concat list
    lst = f"{wdir}/list.txt"
    with open(lst, "w") as fh:
        for sg in segs:
            fh.write(f"file '{os.path.abspath(sg)}'\n")
    joined = f"{wdir}/joined.mp4"
    run([FF, "-hide_banner", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", joined])

    # mix with bed + loudnorm
    out_final = f"/tmp/trailers/{name}.tmp.mp4"
    bed = f"/tmp/trailers/bed_{name}.wav"
    if os.path.isfile(bed):
        run([FF, "-hide_banner", "-y", "-i", joined, "-i", bed,
             "-filter_complex",
             "[0:a]aresample=48000[a0];[1:a]aresample=48000[a1];[a0][a1]amix=inputs=2:normalize=0,loudnorm=I=-13:TP=-1.5:LRA=11,aresample=48000[aud]",
             "-map", "0:v", "-map", "[aud]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
             "-movflags", "+faststart", out_final])
    else:
        shutil.copy(joined, out_final)
    print("FINAL", out_final, flush=True)
