import sys, time
sys.path.insert(0, "/tmp/trailers")
from edl2 import build

JOBS = [
    ("official", [
        ("SHOT_41_SILENT_WIDE_FRAME.mp4", 0, 5.0, "cine"),
        ("SHOT_18_MASTER_WIDE.mp4", 0, 7.92, "cine"),
        ("SHOT_35_OVER_THE_SHOULDER.mp4", 0, 3.5, "cine"),
        ("SHOT_01_EYES.mp4", 0, 3.42, "cine"),
        ("SHOT_23_CHARACTER_SILHOUETTE.mp4", 0, 3.42, "cine"),
        ("SHOT_48_CINEMATIC_FLASHBACK.mp4", 0, 4.0, "flashback"),
        ("SHOT_16_BUILD_UP.mp4", 0, 3.5, "cine"),
        ("SHOT_46_DOUBLE_EXPOSURE.mp4", 0, 4.0, "cine"),
        ("SHOT_10_FULL_BODY_MOTION.mp4", 0, 4.0, "golden"),
        ("SHOT_09_KEY_ACTION_MOMENT.mp4", 0, 1.5, "golden"),
        ("SHOT_15_QUICK_ACTION_BURST.mp4", 0, 0.71, "golden"),
        ("SHOT_34_ACTION_IMPACT.mp4", 0, 1.45, "golden"),
        ("SHOT_22_HIGH_CONTRAST.mp4", 0, 1.58, "noir"),
        ("SHOT_50_EPIC_FINAL.mp4", 0, 5.0, "cine"),
    ], "16:9", 0.3, 4.5, 26,
     {0: [("NATAN STUDIO PRESENTS", 1.0, 4.2, 34, "0x9fb4d8", 0.72)],
      3: [("THE CITY HAS A SECRET", 0.5, 2.9, 32, "0xffd166", 0.78)],
      5: [("A NEW SEASON", 0.9, 3.4, 76, "0xffffff", 0.40)]}),

    ("action", [
        ("SHOT_27_WHIP_TRANSITION.mp4", 0, 3.21, "golden"),
        ("SHOT_10_FULL_BODY_MOTION.mp4", 0, 4.0, "golden"),
        ("SHOT_15_QUICK_ACTION_BURST.mp4", 0, 0.71, "golden"),
        ("SHOT_09_KEY_ACTION_MOMENT.mp4", 0, 1.5, "golden"),
        ("SHOT_34_ACTION_IMPACT.mp4", 0, 1.45, "golden"),
        ("SHOT_43_FLASH_CUT.mp4", 0, 1.5, "golden"),
        ("SHOT_25_FREEZE_FRAME.mp4", 0, 3.25, "cine"),
        ("SHOT_24_SPEED_RAMP.mp4", 0, 5.13, "golden"),
        ("SHOT_46_DOUBLE_EXPOSURE.mp4", 0, 4.0, "cine"),
        ("SHOT_15_QUICK_ACTION_BURST.mp4", 0, 0.71, "golden"),
        ("SHOT_09_KEY_ACTION_MOMENT.mp4", 0, 1.5, "golden"),
        ("SHOT_34_ACTION_IMPACT.mp4", 0, 1.45, "golden"),
        ("SHOT_50_EPIC_FINAL.mp4", 0, 3.5, "cine"),
    ], "16:9", 0.12, 3.5, 27,
     {6: [("ONE NAME. ONE LEGEND.", 0.7, 2.9, 44, "0xffffff", 0.72)]}),

    ("emotional", [
        ("SHOT_41_SILENT_WIDE_FRAME.mp4", 0, 5.0, "warm"),
        ("SHOT_18_MASTER_WIDE.mp4", 0, 7.92, "warm"),
        ("SHOT_48_CINEMATIC_FLASHBACK.mp4", 0, 4.0, "flashback"),
        ("SHOT_46_DOUBLE_EXPOSURE.mp4", 0, 4.0, "warm"),
        ("SHOT_35_OVER_THE_SHOULDER.mp4", 0, 3.5, "warm"),
        ("SHOT_39_BACKLIGHT.mp4", 0, 4.0, "warm"),
        ("SHOT_20_HIGH_ANGLE.mp4", 0, 4.0, "warm"),
        ("SHOT_23_CHARACTER_SILHOUETTE.mp4", 0, 3.42, "warm"),
        ("SHOT_01_EYES.mp4", 0, 3.42, "warm"),
        ("SHOT_04_FACIAL_EXPRESSION.mp4", 0, 3.25, "warm"),
        ("SHOT_13_REACTION.mp4", 0, 3.0, "warm"),
        ("SHOT_50_EPIC_FINAL.mp4", 0, 5.0, "warm"),
    ], "16:9", 0.7, 4.0, 26,
     {10: [("EVERY WARRIOR HAS A NAME", 0.7, 2.8, 30, "0xffe6c4", 0.76)]}),

    ("opening", [
        ("SHOT_43_FLASH_CUT.mp4", 0, 1.5, "cine"),
        ("SHOT_10_FULL_BODY_MOTION.mp4", 0, 3.0, "golden"),
        ("SHOT_15_QUICK_ACTION_BURST.mp4", 0, 0.71, "golden"),
        ("SHOT_22_HIGH_CONTRAST.mp4", 0, 1.58, "noir"),
        ("SHOT_23_CHARACTER_SILHOUETTE.mp4", 0, 1.5, "cine"),
        ("SHOT_24_SPEED_RAMP.mp4", 0, 3.5, "golden"),
        ("SHOT_01_EYES.mp4", 1.0, 1.5, "cine"),
        ("SHOT_09_KEY_ACTION_MOMENT.mp4", 0, 1.5, "golden"),
        ("SHOT_27_WHIP_TRANSITION.mp4", 0.6, 1.3, "cine"),
        ("SHOT_04_FACIAL_EXPRESSION.mp4", 0.5, 1.6, "noir"),
        ("SHOT_26_MATCH_CUT.mp4", 0.3, 2.4, "cine"),
        ("SHOT_13_REACTION.mp4", 0.4, 1.25, "noir"),
        ("SHOT_16_BUILD_UP.mp4", 1.0, 2.0, "cine"),
        ("SHOT_39_BACKLIGHT.mp4", 0, 1.4, "golden"),
        ("SHOT_34_ACTION_IMPACT.mp4", 0, 1.45, "golden"),
        ("SHOT_46_DOUBLE_EXPOSURE.mp4", 0, 1.2, "cine"),
        ("SHOT_50_EPIC_FINAL.mp4", 1.0, 4.0, "cine"),
    ], "16:9", 0.2, 4.0, 27,
     {0: [("NATAN", 0.15, 1.35, 150, "0xffffff", 0.36)],
      5: [("THE HIDDEN WARRIOR", 0.3, 3.1, 88, "0xffffff", 0.42)],
      14: [("NEW SEASON", 0.1, 1.25, 96, "0x4da3ff", 0.40)]}),

    ("social", [
        ("SHOT_11_SPEED_UP.mp4", 0, 1.29, "golden"),
        ("SHOT_12_SLOW_MOTION.mp4", 0, 2.0, "golden"),
        ("SHOT_19_LOW_ANGLE.mp4", 0, 2.0, "golden"),
        ("SHOT_03_EYE_MOVEMENT.mp4", 0, 2.21, "cine"),
        ("SHOT_07_SLOW_PUSH_IN.mp4", 0.8, 2.5, "cine"),
        ("SHOT_47_RADIAL_ZOOM.mp4", 0, 2.0, "cine"),
        ("SHOT_30_FINAL_PULL_BACK.mp4", 0, 2.3, "cine"),
    ], "9:16", 0.1, 2.2, 28,
     {1: [("NEW SEASON", 0.2, 1.75, 132, "0xffffff", 0.40)],
      3: [("WATCH THE TRAILER", 0.2, 1.9, 54, "0x4da3ff", 0.86)]}),
]

for name, entries, aspect, fade, ecdur, crf, overlays in JOBS:
    t = time.time()
    print(f"=== {name} ===", flush=True)
    build(name, entries, aspect, fade, ecdur, crf, overlays)
    print(f"=== {name} DONE in {time.time()-t:.0f}s ===", flush=True)
print("ALL DONE", flush=True)
