"""Conservative disocclusion bounds; never invent hidden subject pixels."""
import cv2
import numpy as np
from PIL import Image


def safe_motion_range(occluder_alpha, unknown):
    """An L-infinity erosion proves simultaneous x/y translation coverage.

    Units are source pixels. One pixel is reserved for bilinear sampling.
    Z is locked: a translation proof is not a perspective/scale proof.
    Unknown must be derived from missing underlay, not a semantic guess.
    """
    if occluder_alpha.shape != unknown.shape:
        raise ValueError('Occlusion masks use different coordinate systems')
    opaque = occluder_alpha == 255
    if np.any(unknown & ~opaque):
        raise ValueError('Unknown underlay is not covered by opaque occluder')
    if np.any(unknown):
        padded = np.pad(opaque.astype(np.uint8), 1)
        distance = cv2.distanceTransform(padded, cv2.DIST_C, 3)[1:-1, 1:-1]
        radius = max(0.0, float(distance[unknown].min()) - 1)
    else:
        radius = float(max(unknown.shape))
    return {'x': radius, 'y': radius, 'lift': 0, 'units': 'source-px',
            'proof': 'opaque-coverage-chebyshev', 'unknownPixels': int(unknown.sum())}


SAFE_FILL_REGIONS = {'sky', 'wall', 'ground', 'plants', 'blurred-distance', 'continuous-clothing-texture'}


def split_occluder(combined, occluder, underlay=None, protected=None):
    """Partition observed pixels only; retain zero-offset composition exactly.

    This no-fill route deliberately allows a separately inspectable third layer
    even when its additional motion budget is zero. It does not create a fake
    completed face or leave a duplicate occluder hidden in the receiver.
    """
    parent, front = np.array(combined), np.array(occluder)
    if parent.shape != front.shape:
        raise ValueError('Occluder and receiver dimensions differ')
    a, b = parent[:, :, 3], front[:, :, 3]
    if not np.all((a == 0) | (a == 255)) or not np.all((b == 0) | (b == 255)):
        raise ValueError('Occluder partition currently requires binary alpha; soft-alpha partition needs a separate coverage proof')
    if not np.any(b):
        raise ValueError('Occluder is empty')
    # The occluder may extend beyond the person's silhouette. Outside the
    # receiver it reveals the already reconstructed background, not a face.
    unknown = (b > 0) & (a > 0)
    parent[b > 0] = 0
    if underlay is not None:
        fill = np.array(underlay)
        if fill.shape != parent.shape:
            raise ValueError('Underlay dimensions differ')
        if not np.all((fill[:, :, 3] == 0) | (fill[:, :, 3] == 255)):
            raise ValueError('Known underlay requires a binary coverage mask')
        known = fill[:, :, 3] == 255
        if not np.any(known) or np.any(known & ~unknown):
            raise ValueError('Fill must be nonempty and confined to occluded pixels')
        if protected is None or protected.shape != unknown.shape:
            raise ValueError('Fill requires an explicit full-canvas protected-content mask')
        if np.any(known & protected):
            raise ValueError('Fill intersects protected identity/semantic content')
        parent[known] = fill[known]
        unknown = unknown & ~known
    if not np.any(parent[:, :, 3]):
        raise ValueError('Occluder consumes the complete subject')
    return Image.fromarray(parent), safe_motion_range(b, unknown)
