// Copyright 2018 Google LLC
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

async function requestPictureInPicture(video) {
  try {
    await universalPipUtils.requestPictureInPicture(video);
    video.setAttribute("__pip__", true);
    video.addEventListener("leavepictureinpicture", () => {
      video.removeAttribute("__pip__");
    }, { once: true });
    new ResizeObserver(maybeUpdatePictureInPictureVideo).observe(video);
    return true;
  } catch (error) {
    console.error("Failed to enter Picture-in-Picture mode:", error);
    return false;
  }
}

function maybeUpdatePictureInPictureVideo(entries, observer) {
  const observedVideo = entries[0].target;
  if (!document.querySelector("[__pip__]")) {
    observer.unobserve(observedVideo);
    return;
  }

  const video = universalPipUtils.findLargestPlayingVideo();
  if (video && !video.hasAttribute("__pip__")) {
    observer.unobserve(observedVideo);
    requestPictureInPicture(video);
  }
}

(async () => {
  const video = universalPipUtils.findLargestPlayingVideo();
  if (!video) {
    return { status: "no-video" };
  }

  if (video.hasAttribute("__pip__")) {
    video.removeAttribute("__pip__");
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
    }
    return { status: "exited" };
  }

  const didEnter = await requestPictureInPicture(video);
  return { status: didEnter ? "entered" : "failed" };
})();
