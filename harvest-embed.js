"use strict";


const harvestLaunch =
  document.getElementById("harvest-launch");

const harvestFrame =
  document.getElementById("harvest-interactive-frame");

const harvestCover =
  document.getElementById("harvest-interactive-cover");

const harvestStatus =
  document.getElementById("harvest-interactive-status");

let harvestRunning = false;


harvestLaunch.addEventListener("click", () => {
  harvestRunning = !harvestRunning;

  if (harvestRunning) {
    harvestFrame.hidden = false;
    harvestCover.hidden = true;
    harvestFrame.src = "interactive/levinas-harvest/index.html";
    harvestLaunch.textContent = "Close interactive project";
    harvestStatus.textContent = "Loading the artwork…";
  } else {
    harvestFrame.removeAttribute("src");
    harvestFrame.hidden = true;
    harvestCover.hidden = false;
    harvestLaunch.textContent = "Launch interactive project";
    harvestStatus.textContent = "Project closed. Launch again to restart.";
  }
});


harvestFrame.addEventListener("load", () => {
  if (!harvestRunning) {
    return;
  }

  harvestStatus.textContent =
    "Click inside to explore. Press M to mute or unmute.";
});
