"""Constrained source-image graph cut around an evidence-based silhouette.

OpenCV GrabCut is used through its public API. This is local segmentation, not
generative retouching: only the narrow uncertain mask band may change.
"""
import cv2
import numpy as np
from PIL import Image,ImageFilter


def refine(original,alpha):
    binary=(alpha>=128).astype(np.uint8)*255
    band=max(2,round(min(original.size)/180))
    kernel=band*2+1
    image=Image.fromarray(binary)
    inside=np.array(image.filter(ImageFilter.MinFilter(kernel)))==255
    outside=np.array(image.filter(ImageFilter.MaxFilter(kernel)))==0
    labels=np.where(binary>0,cv2.GC_PR_FGD,cv2.GC_PR_BGD).astype(np.uint8)
    labels[inside]=cv2.GC_FGD
    labels[outside]=cv2.GC_BGD
    if inside.sum()<20 or outside.sum()<20:
        # An almost full-frame close-up is valid evidence, but does not supply
        # the two seed classes GrabCut requires. Keep its alpha explicitly.
        return alpha.copy(),{'method':'not-applied','reason':'insufficient-two-class-seeds',
                             'warnings':['boundary-refinement-not-applied'],
                             'requiresVisualInspection':True}
    colors=np.array(original.convert('RGB'))[:,:,::-1].copy()
    cv2.setRNGSeed(0)
    cv2.grabCut(colors,labels,None,np.zeros((1,65),np.float64),np.zeros((1,65),np.float64),3,cv2.GC_INIT_WITH_MASK)
    foreground=(labels==cv2.GC_FGD)|(labels==cv2.GC_PR_FGD)
    refined=np.where(foreground,255,0).astype(np.uint8)
    if not np.all(refined[inside]==255) or not np.all(refined[outside]==0):
        raise ValueError('Boundary solver modified certain interior/exterior pixels')
    return refined,{'method':'source-seeded-grabcut','bandPixels':band,
                    'changedPixels':int(np.sum(refined!=alpha)),
                    'interiorSeedsPreserved':True,'requiresVisualInspection':True}
