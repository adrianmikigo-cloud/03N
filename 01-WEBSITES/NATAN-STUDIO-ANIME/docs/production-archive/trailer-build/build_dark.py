import sys; sys.path.insert(0, "/tmp/trailers")
from edl2 import build
entries = [
    ("SHOT_45_GLITCH_MOMENT.mp4", 0, 1.5, "noir"),
    ("SHOT_23_CHARACTER_SILHOUETTE.mp4", 0, 3.42, "noir"),
    ("SHOT_16_BUILD_UP.mp4", 0, 3.5, "noir"),
    ("SHOT_04_FACIAL_EXPRESSION.mp4", 0, 3.25, "noir"),
    ("SHOT_13_REACTION.mp4", 0, 3.0, "noir"),
    ("SHOT_22_HIGH_CONTRAST.mp4", 0, 1.58, "noir"),
    ("SHOT_26_MATCH_CUT.mp4", 0, 4.71, "noir"),
    ("SHOT_27_WHIP_TRANSITION.mp4", 0, 3.21, "noir"),
    ("SHOT_01_EYES.mp4", 0, 3.42, "noir"),
    ("SHOT_39_BACKLIGHT.mp4", 0, 4.0, "noir"),
    ("SHOT_50_EPIC_FINAL.mp4", 0, 3.0, "noir"),
]
overlays = {2: [("EVERY SECRET HAS A PRICE", 0.9, 3.2, 34, "0xdfe7ff", 0.72)]}
build("dark", entries, "16:9", 0.35, 4.0, 26, overlays)
