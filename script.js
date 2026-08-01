"use strict";


const projectTrack = document.getElementById("project-track");
const projectCards = Array.from(
  document.querySelectorAll(".project-card")
);

const projectVideos = Array.from(
  document.querySelectorAll(".project-video")
);

const currentProjectText =
  document.getElementById("current-project");

const totalProjectsText =
  document.getElementById("total-projects");

const soundButton =
  document.getElementById("sound-toggle");

const currentYearText =
  document.getElementById("current-year");


let activeProjectIndex = 0;
let soundEnabled = false;
let animationFrameId = null;


/*
  Display the correct total number of projects.
*/

totalProjectsText.textContent =
  String(projectCards.length).padStart(2, "0");


/*
  Automatically display the current year.
*/

currentYearText.textContent =
  new Date().getFullYear();


/*
  Safely attempt to play a video.

  Browsers sometimes block automatic playback.
  Muted videos are normally allowed, but this
  prevents an error from appearing in the console.
*/

function safelyPlayVideo(video) {
  const playAttempt = video.play();

  if (playAttempt !== undefined) {
    playAttempt.catch(() => {
      // Playback was blocked by the browser.
    });
  }
}


/*
  Find the card closest to the horizontal
  center of the browser window.
*/

function findClosestProject() {
  const screenCenter = window.innerWidth / 2;

  let closestIndex = 0;
  let closestDistance = Infinity;

  projectCards.forEach((card, index) => {
    const cardPosition = card.getBoundingClientRect();

    const cardCenter =
      cardPosition.left + cardPosition.width / 2;

    const distanceFromCenter =
      Math.abs(screenCenter - cardCenter);

    if (distanceFromCenter < closestDistance) {
      closestDistance = distanceFromCenter;
      closestIndex = index;
    }
  });

  return closestIndex;
}


/*
  Activate one project and pause all others.
*/

function activateProject(index) {
  activeProjectIndex = index;

  projectCards.forEach((card, cardIndex) => {
    const video = projectVideos[cardIndex];
    const isActive = cardIndex === index;

    card.classList.toggle("active", isActive);

    if (isActive) {
      video.muted = !soundEnabled;
      safelyPlayVideo(video);
    } else {
      video.pause();
      video.muted = true;
    }
  });

  currentProjectText.textContent =
    String(index + 1).padStart(2, "0");
}


/*
  Update the active project during scrolling.
*/

function updateActiveProject() {
  const closestProjectIndex = findClosestProject();

  activateProject(closestProjectIndex);

  animationFrameId = null;
}


/*
  Limit the number of updates performed during
  fast scrolling for smoother performance.
*/

function handleProjectScroll() {
  if (animationFrameId !== null) {
    return;
  }

  animationFrameId =
    window.requestAnimationFrame(updateActiveProject);
}


/*
  Scroll to a specific project card.
*/

function scrollToProject(index) {
  const safeIndex = Math.max(
    0,
    Math.min(index, projectCards.length - 1)
  );

  projectCards[safeIndex].scrollIntoView({
    behavior: "smooth",
    block: "nearest",
    inline: "center"
  });
}


/*
  Allow keyboard navigation with the
  left and right arrow keys.
*/

function handleKeyboardNavigation(event) {
  if (event.key === "ArrowRight") {
    event.preventDefault();
    scrollToProject(activeProjectIndex + 1);
  }

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    scrollToProject(activeProjectIndex - 1);
  }

  if (event.key === "Home") {
    event.preventDefault();
    scrollToProject(0);
  }

  if (event.key === "End") {
    event.preventDefault();
    scrollToProject(projectCards.length - 1);
  }
}


/*
  Toggle sound for the active video.

  The videos begin muted because browsers
  generally require muted autoplay.
*/

function toggleSound() {
  soundEnabled = !soundEnabled;

  soundButton.textContent =
    soundEnabled ? "Sound on" : "Sound off";

  soundButton.setAttribute(
    "aria-pressed",
    String(soundEnabled)
  );

  projectVideos.forEach((video, index) => {
    video.muted =
      index === activeProjectIndex
        ? !soundEnabled
        : true;
  });

  if (soundEnabled) {
    safelyPlayVideo(projectVideos[activeProjectIndex]);
  }
}


/*
  Pause videos when the browser tab is hidden.
*/

function handlePageVisibility() {
  if (document.hidden) {
    projectVideos.forEach((video) => {
      video.pause();
    });

    return;
  }

  activateProject(activeProjectIndex);
}


/*
  Event listeners
*/

projectTrack.addEventListener(
  "scroll",
  handleProjectScroll,
  { passive: true }
);

projectTrack.addEventListener(
  "keydown",
  handleKeyboardNavigation
);

soundButton.addEventListener(
  "click",
  toggleSound
);

window.addEventListener(
  "resize",
  updateActiveProject
);

window.addEventListener(
  "load",
  updateActiveProject
);

document.addEventListener(
  "visibilitychange",
  handlePageVisibility
);


/*
  Run once immediately in case the page
  has already finished loading.
*/

updateActiveProject();