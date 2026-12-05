# Provenance and dependencies

This distribution contains newly authored implementation code and procedural optical patterns. It does not include the prior private Demo implementation, Kutis5 source/scripts/shaders/textures or BIAsia textures. User-selected demonstration recordings contain third-party artwork as disclosed below; standalone private test images and processing layers are not included. This is not a clean-room claim: the developer previously inspected those projects. The publishable implementation was written from the behavioral requirements, not translated or mechanically transformed from those sources.

Conceptual references (not licensed components of this package):
- https://github.com/Kutis5/create-holographic-card-skill — background reconstruction, original-RGB foreground isolation, layered-card workflow.
- https://github.com/BIAsia/holo-card-studio — foil interaction and collectible surface feel.

Dependencies are installed separately, not vendored:
- Python: PSF License, https://docs.python.org/3/license.html
- Pillow: MIT-CMU (see installed version's notices), https://github.com/python-pillow/Pillow/blob/main/LICENSE
- NumPy: BSD-3-Clause and bundled notices, https://github.com/numpy/numpy/blob/main/LICENSE.txt
- opencv-python-headless wrapper: MIT, https://github.com/opencv/opencv-python/blob/4.x/LICENSE.txt ; OpenCV 4.x: Apache-2.0, https://github.com/opencv/opencv/blob/4.x/LICENSE . Binary wheels include their own third-party notices. Used through its installed public GrabCut API; no source or model weights are vendored.
- Node.js (development tests only): MIT with bundled notices, https://github.com/nodejs/node/blob/main/LICENSE
- React (optional adapter peer dependency): MIT, https://github.com/facebook/react/blob/main/LICENSE
- Playwright (development browser tests only): Apache-2.0, https://github.com/microsoft/playwright/blob/main/LICENSE
- TypeScript (development adapter check): Apache-2.0; see installed `typescript/LICENSE.txt`.
- React type declarations and csstype (development adapter check): MIT; see installed package licenses. These packages are installed separately, not vendored.

Our MIT license covers our code and documentation, not dependencies, user inputs, or third-party trademarks. Generated sample images, when shipped, have separate provenance alongside the sample. Image-editing provider terms and user-image rights remain the user's responsibility. Inclusion of user-selected recordings does not establish redistribution rights for depicted artwork.

## User-supplied demonstration GIF

`assets/demo/layered-holo-card-demo.gif` was supplied by the repository owner for the README demonstration and copied byte-for-byte, without re-encoding, resizing or timing changes. It depicts a card based on album artwork bearing the title “blond”. The recording and depicted third-party artwork are not covered by the project's MIT license; no ownership or redistribution permission for the underlying artwork is claimed. The publisher must confirm applicable rights before public distribution. This recording is not a default image-processing input; the runnable example remains the separately documented generated still life.

## Additional layered-depth recording

`assets/demo/layered-holo-card-occlusion-demo.gif` is a second owner-supplied recording, copied byte-for-byte without re-encoding, cropping, resizing or timing changes. It depicts a character and fairy in the earlier reference demonstration, not the current packaged preview UI. It illustrates layered accent motion, not validation of the current occluder safety calculation. Its filename is retained as supplied. The recording and depicted third-party character artwork are outside the MIT license; the publisher must confirm applicable public-use rights. No underlying private source image, extraction assets or prior Demo code are included with this recording.
