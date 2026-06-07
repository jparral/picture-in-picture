// Copyright 2025 Google LLC
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

try {
  // Request video to automatically enter picture-in-picture when eligible.
  navigator.mediaSession?.setActionHandler?.("enterpictureinpicture", async () => {
    const video = universalPipUtils.findLargestPlayingVideo();

    if (!video) {
      return;
    }

    try {
      await universalPipUtils.requestPictureInPicture(video);
    } catch (error) {
      console.error("Failed to enter Picture-in-Picture mode:", error);
    }
  });
} catch (error) {
  console.warn("Automatic Picture-in-Picture registration failed on this page:", error);
}

if (!navigator.mediaSession?.setActionHandler) {
  console.warn("Automatic Picture-in-Picture is not available on this page.");
}
