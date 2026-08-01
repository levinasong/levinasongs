"use strict";


const projectTopbar =
  document.getElementById("project-topbar");

const currentYear =
  document.getElementById("current-year");


/*
  Keep the project navigation transparent
  at the top of the page.

  After scrolling, it becomes slightly
  opaque and blurred.
*/

function updateProjectTopbar() {
  if (!projectTopbar) {
    return;
  }

  projectTopbar.classList.toggle(
    "is-scrolled",
    window.scrollY > 20
  );
}


/*
  Automatically update copyright year.
*/

if (currentYear) {
  currentYear.textContent =
    new Date().getFullYear();
}


window.addEventListener(
  "scroll",
  updateProjectTopbar,
  {
    passive: true
  }
);


window.addEventListener(
  "load",
  updateProjectTopbar
);


updateProjectTopbar();