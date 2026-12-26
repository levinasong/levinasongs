"use strict";


/* =========================================================
   Shared helpers
========================================================= */

const currentYearElements =
  document.querySelectorAll(
    "[data-current-year]"
  );


currentYearElements.forEach(
  (element) => {
    element.textContent =
      new Date().getFullYear();
  }
);


function updateTransparentHeader(header) {
  if (!header) {
    return;
  }

  header.classList.toggle(
    "is-scrolled",
    window.scrollY > 20
  );
}


/* =========================================================
   Homepage
========================================================= */

const siteHeader =
  document.getElementById(
    "site-header"
  );

const projectTrack =
  document.getElementById(
    "project-track"
  );

const soundToggle =
  document.getElementById(
    "sound-toggle"
  );

const currentProject =
  document.getElementById(
    "current-project"
  );

const totalProjects =
  document.getElementById(
    "total-projects"
  );


const projectCards = projectTrack
  ? Array.from(
      projectTrack.querySelectorAll(
        ".project-card"
      )
    )
  : [];


const homepageVideos = projectTrack
  ? Array.from(
      projectTrack.querySelectorAll(
        ".project-card video"
      )
    )
  : [];


let activeProjectIndex = 0;
let homepageSoundEnabled = false;
let homepageVideosInitialized = false;

let galleryAnimationFrame = null;
let galleryScrollTimer = null;


/* =========================================================
   Homepage video helpers
========================================================= */

function playHomepageVideo(video) {
  if (!video) {
    return;
  }


  const playRequest =
    video.play();


  if (
    playRequest &&
    typeof playRequest.catch === "function"
  ) {
    playRequest.catch(() => {
      /*
        Muted autoplay may temporarily be blocked
        while the page is loading.
      */
    });
  }
}


function setNormalPlaybackSpeed(video) {
  if (!video) {
    return;
  }


  video.defaultPlaybackRate = 1;
  video.playbackRate = 1;
}


function muteAllHomepageVideos() {
  homepageVideos.forEach(
    (video) => {
      video.muted = true;
      video.volume = 0;

      setNormalPlaybackSpeed(video);
    }
  );
}


/* =========================================================
   Find the centered project
========================================================= */

function findActiveProjectIndex() {
  if (
    !projectTrack ||
    projectCards.length === 0
  ) {
    return 0;
  }


  const trackRectangle =
    projectTrack.getBoundingClientRect();


  const trackCenter =
    trackRectangle.left +
    trackRectangle.width / 2;


  let closestIndex = 0;
  let closestDistance = Infinity;


  projectCards.forEach(
    (card, index) => {
      const cardRectangle =
        card.getBoundingClientRect();


      const cardCenter =
        cardRectangle.left +
        cardRectangle.width / 2;


      const distance =
        Math.abs(
          cardCenter - trackCenter
        );


      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    }
  );


  return closestIndex;
}


/* =========================================================
   Homepage counter
========================================================= */

function updateHomepageCounter(index) {
  if (!currentProject) {
    return;
  }


  currentProject.textContent =
    String(index + 1)
      .padStart(2, "0");
}


/* =========================================================
   Sound button
========================================================= */

function updateHomepageSoundButton() {
  if (!soundToggle) {
    return;
  }


  soundToggle.setAttribute(
    "aria-pressed",
    String(homepageSoundEnabled)
  );


  soundToggle.setAttribute(
    "aria-label",
    homepageSoundEnabled
      ? "Turn sound off"
      : "Turn sound on"
  );


  soundToggle.textContent =
    homepageSoundEnabled
      ? "Sound on"
      : "Sound off";
}


/* =========================================================
   Activate one homepage project
========================================================= */

function activateHomepageProject(
  nextIndex,
  restartVideo = false
) {
  if (
    homepageVideos.length === 0
  ) {
    updateHomepageSoundButton();
    return;
  }


  const projectChanged =
    nextIndex !== activeProjectIndex;


  activeProjectIndex =
    nextIndex;


  updateHomepageCounter(
    activeProjectIndex
  );


  /*
    Always mute every video first.

    This prevents two videos from briefly
    playing sound together while scrolling.
  */

  muteAllHomepageVideos();


  const activeVideo =
    homepageVideos[activeProjectIndex];


  if (!activeVideo) {
    updateHomepageSoundButton();
    return;
  }


  setNormalPlaybackSpeed(
    activeVideo
  );


  /*
    Restart the newly selected project.

    This makes the sound begin cleanly instead
    of returning halfway through the audio.
  */

  if (
    restartVideo &&
    projectChanged
  ) {
    try {
      activeVideo.currentTime = 0;
    } catch {
      /*
        The video may not be ready yet.
      */
    }
  }


  playHomepageVideo(
    activeVideo
  );


  if (homepageSoundEnabled) {
    activeVideo.muted = false;
    activeVideo.volume = 1;
  }


  updateHomepageSoundButton();
}


/* =========================================================
   Initialize homepage videos
========================================================= */

function initializeHomepageVideos() {
  if (
    !projectTrack ||
    homepageVideosInitialized
  ) {
    return;
  }


  homepageVideosInitialized = true;


  homepageVideos.forEach(
    (video) => {
      video.defaultMuted = true;
      video.muted = true;
      video.volume = 0;

      video.loop = true;
      video.autoplay = true;
      video.playsInline = true;

      setNormalPlaybackSpeed(video);


      video.setAttribute(
        "muted",
        ""
      );

      video.setAttribute(
        "autoplay",
        ""
      );

      video.setAttribute(
        "playsinline",
        ""
      );


      playHomepageVideo(
        video
      );
    }
  );


  homepageSoundEnabled = false;


  activeProjectIndex =
    findActiveProjectIndex();


  updateHomepageCounter(
    activeProjectIndex
  );


  muteAllHomepageVideos();


  updateHomepageSoundButton();
}


/* =========================================================
   Homepage transparent navigation
========================================================= */

if (siteHeader) {
  const updateHomepageHeader =
    () => {
      updateTransparentHeader(
        siteHeader
      );
    };


  window.addEventListener(
    "scroll",
    updateHomepageHeader,
    {
      passive: true
    }
  );


  updateHomepageHeader();
}


/* =========================================================
   Total homepage project count
========================================================= */

if (totalProjects) {
  totalProjects.textContent =
    String(projectCards.length)
      .padStart(2, "0");
}


/* =========================================================
   Horizontal project scrolling
========================================================= */

if (projectTrack) {
  projectTrack.addEventListener(
    "scroll",
    () => {
      /*
        Turn off all sound while the gallery
        is actively moving.
      */

      muteAllHomepageVideos();


      /*
        Update the project number during scroll.
      */

      if (
        galleryAnimationFrame !== null
      ) {
        cancelAnimationFrame(
          galleryAnimationFrame
        );
      }


      galleryAnimationFrame =
        requestAnimationFrame(
          () => {
            const visibleIndex =
              findActiveProjectIndex();


            updateHomepageCounter(
              visibleIndex
            );


            galleryAnimationFrame = null;
          }
        );


      /*
        Wait until scrolling stops before
        activating the new video's sound.
      */

      clearTimeout(
        galleryScrollTimer
      );


      galleryScrollTimer =
        setTimeout(
          () => {
            const nextIndex =
              findActiveProjectIndex();


            activateHomepageProject(
              nextIndex,
              true
            );
          },
          180
        );
    },
    {
      passive: true
    }
  );
}


/* =========================================================
   Sound On / Sound Off button
========================================================= */

if (soundToggle) {
  soundToggle.addEventListener(
    "click",
    () => {
      clearTimeout(
        galleryScrollTimer
      );


      const centeredIndex =
        findActiveProjectIndex();


      const projectChanged =
        centeredIndex !==
        activeProjectIndex;


      homepageSoundEnabled =
        !homepageSoundEnabled;


      activateHomepageProject(
        centeredIndex,
        projectChanged
      );
    }
  );
}


/* =========================================================
   Returning to the page
========================================================= */

window.addEventListener(
  "pageshow",
  () => {
    homepageVideos.forEach(
      (video) => {
        setNormalPlaybackSpeed(
          video
        );


        playHomepageVideo(
          video
        );
      }
    );


    const centeredIndex =
      findActiveProjectIndex();


    activateHomepageProject(
      centeredIndex,
      false
    );
  }
);


/* =========================================================
   Returning to the browser tab
========================================================= */

document.addEventListener(
  "visibilitychange",
  () => {
    if (
      document.visibilityState !==
      "visible"
    ) {
      return;
    }


    homepageVideos.forEach(
      (video) => {
        setNormalPlaybackSpeed(
          video
        );


        playHomepageVideo(
          video
        );
      }
    );


    const centeredIndex =
      findActiveProjectIndex();


    activateHomepageProject(
      centeredIndex,
      false
    );
  }
);


/* =========================================================
   Resize
========================================================= */

window.addEventListener(
  "resize",
  () => {
    const centeredIndex =
      findActiveProjectIndex();


    activateHomepageProject(
      centeredIndex,
      false
    );
  }
);


/* =========================================================
   Initial homepage setup
========================================================= */

initializeHomepageVideos();


/* =========================================================
   Project information
========================================================= */

const projects = [

  {
    id: "semanis-goela",

    number: "01",

    title: "Semanis Goela",

    category:
      "3D Motion Graphics",

    video:
      "assets/videos/semanis-goela.mp4",

    summary:
      "A whimsical motion project combining makeup products, candy-inspired visuals, and playful animation inside a fictional pastel world.",

    details: [
      [
        "Project",
        "Personal motion project"
      ],
      [
        "Focus",
        "3D art, animation, and visual storytelling"
      ],
      [
        "Language",
        "Indonesian title"
      ]
    ],

    sections: [

      {
        type: "text",

        label:
          "01 — Concept",

        title:
          "Creating a whimsical world that still feels personal.",

        paragraphs: [
          "The original idea was to create something unique yet still representative of me. I chose to use my mother tongue for the title and build a whimsical world that reflects my creativity.",

          "The concept takes familiar real-world objects—in this case, makeup products—and reimagines them within a cute fictional universe. Familiar elements are combined with imaginative details to highlight the fun and carefree side of beauty and creativity."
        ]
      },


      {
        type: "text",

        label:
          "02 — Visual Direction",

        title:
          "As sweet as sugar.",

        paragraphs: [
          "“Semanis Goela” means “as sweet as sugar” in Indonesian. I wanted to translate that meaning into a playful, candy-like world filled with cute forms and energetic movement.",

          "The makeup products appear slightly realistic, while the environment is intentionally stylized. This contrast keeps the objects recognizable while allowing the overall world to feel imaginative and playful."
        ]
      },


      {
        type:
          "featureImage",

        label:
          "03 — Storyboard",

        image:
          "assets/images/sg-storyboard.png",

        alt:
          "Storyboard for the Semanis Goela animation",

        caption:
          "Initial sequence and camera-planning storyboard",

        paragraphs: [
          "The animation begins with cotton-candy clouds drifting through a pastel sky. As the clouds separate, a vibrant candy land is gradually revealed.",

          "Makeup products appear one at a time—bouncing, spinning, and floating through the environment. The camera then moves upward along a rainbow, leading to the final logo reveal."
        ]
      },


      {
        type: "gallery",

        label:
          "04 — Final Stills",

        images: [

          {
            src:
              "assets/images/sg-1.png",

            alt:
              "Wide still from Semanis Goela",

            wide: true
          },


          {
            src:
              "assets/images/sg-2.png",

            alt:
              "Still from Semanis Goela"
          },


          {
            src:
              "assets/images/sg-3.png",

            alt:
              "Still from Semanis Goela"
          },


          {
            src:
              "assets/images/sg-4.png",

            alt:
              "Still from Semanis Goela"
          },


          {
            src:
              "assets/images/sg-5.png",

            alt:
              "Still from Semanis Goela"
          }

        ]
      }

    ]
  },


  {
    id:
      "cyber-city",

    number:
      "02",

    title:
      "8Bit Cyber City",

    category:
      "Pixel Motion Design",

    video:
      "assets/videos/camera-panning.mp4",

    summary:
      "A pixel-art motion project inspired by 8-bit games, built from illustrated assets and animated with layered depth.",

    details: [
      [
        "Project",
        "Personal motion project"
      ],
      [
        "Tools",
        "Adobe Illustrator and After Effects"
      ],
      [
        "Focus",
        "Pixel art, camera movement, and depth"
      ]
    ],

    sections: [

      {
        type: "text",

        label:
          "01 — Process",

        title:
          "Translating an 8-bit world into layered motion.",

        paragraphs: [
          "Inspired by 8-bit games, I chose to explore pixel art for this project. I first created the pixel assets in Adobe Illustrator, then brought them into After Effects for animation.",

          "To add depth, I set each layer as a 3D object. Some elements sit closer to the camera while others remain further in the background, creating a more dimensional and immersive composition."
        ]
      },


      {
        type:
          "gallery",

        label:
          "02 — Still Images",

        images: [

          {
            src:
              "assets/images/8bit-1.jpg",

            alt:
              "Still from 8Bit Cyber City"
          },


          {
            src:
              "assets/images/8bit-2.jpg",

            alt:
              "Still from 8Bit Cyber City"
          }

        ]
      }

    ]
  },


  {
    id:
      "ppg-opening",

    number:
      "03",

    title:
      "The Powerpuff Girls",

    category:
      "Title Sequence",

    video:
      "assets/videos/ppg-opening.mov",

    summary:
      "A motion-design project exploring energetic title-sequence pacing, graphic transitions, and a character-inspired visual language.",

    details: [
      [
        "Project",
        "Personal motion project"
      ],
      [
        "Focus",
        "Title design, pacing, and transitions"
      ],
      [
        "Status",
        "Process documentation in progress"
      ]
    ],

    sections: [

      {
        type:
          "comingSoon",

        label:
          "Process",

        title:
          "Behind-the-scenes material coming soon.",

        paragraph:
          "Add your concept explanation, storyboard, style frames, animation tests, software, and final still images here when they are ready."
      }

    ]
  },


  {
    id:
      "pinball-animation",

    number:
      "04",

    title:
      "Pinball Animation",

    category:
      "Motion Exercise",

    video:
      "assets/videos/pinball-animation.mp4",

    summary:
      "A playful animation study centered on rhythm, collision, timing, and the movement of objects through a pinball-inspired environment.",

    details: [
      [
        "Project",
        "Personal motion project"
      ],
      [
        "Focus",
        "Timing, rhythm, and object animation"
      ],
      [
        "Status",
        "Process documentation in progress"
      ]
    ],

    sections: [

      {
        type:
          "comingSoon",

        label:
          "Process",

        title:
          "Behind-the-scenes material coming soon.",

        paragraph:
          "Add your sketches, movement tests, timing experiments, design development, and final still images here when they are ready."
      }

    ]
  },


  {
    id:
      "abstract",

    number:
      "05",

    title:
      "Abstract",

    category:
      "Experimental Motion",

    video:
      "assets/videos/abstract.mp4",

    summary:
      "An experimental motion piece exploring abstract form, composition, repetition, and visual rhythm.",

    details: [
      [
        "Project",
        "Personal motion project"
      ],
      [
        "Focus",
        "Abstract form, composition, and rhythm"
      ],
      [
        "Status",
        "Process documentation in progress"
      ]
    ],

    sections: [

      {
        type:
          "comingSoon",

        label:
          "Process",

        title:
          "Behind-the-scenes material coming soon.",

        paragraph:
          "Add your visual experiments, shape studies, color explorations, motion tests, and final still images here when they are ready."
      }

    ]
  },


  {
    id:
      "take-a-chance-with-me",

    number:
      "06",

    title:
      "Take A Chance With Me",

    category:
      "Kinetic Typography",

    video:
      "assets/videos/take-a-chance-with-me.mp4",

    summary:
      "A kinetic-typography project translating music into movement through expressive type, timing, and visual emphasis.",

    details: [
      [
        "Project",
        "Personal motion project"
      ],
      [
        "Focus",
        "Kinetic typography, music, and timing"
      ],
      [
        "Status",
        "Process documentation in progress"
      ]
    ],

    sections: [

      {
        type:
          "comingSoon",

        label:
          "Process",

        title:
          "Behind-the-scenes material coming soon.",

        paragraph:
          "Add your typographic choices, lyric breakdown, timing tests, style frames, animation process, and final still images here when they are ready."
      }

    ]
  }
,
{
  "id": "indomie",
  "number": "07",
  "title": "Indomie: Your Taste, Your Way",
  "category": "Advertisement",
  "video": "assets/videos/indomie.mp4",
  "summary": "An advertisement project for Indomie.",
  "details": [
    [
      "Project",
      "Personal work"
    ]
  ],
  "sections": []
},
{
  "id": "graduation-game",
  "number": "08",
  "title": "A Taste of Home",
  "category": "Graduation Project · Game Design",
  "video": null,
  "summary": "A Taste of Home — a personal graduation game project.",
  "details": [
    [
      "Project",
      "Personal work"
    ],
    [
      "Status",
      "Portfolio preview in preparation"
    ]
  ],
  "sections": [
    {"type":"featureImage","label":"A Taste of Home","image":"assets/images/a-taste-of-home.webp","alt":"Interior artwork from A Taste of Home","caption":"Project introduction artwork","paragraphs":[]},
    {
      "type": "text",
      "label": "Project artwork",
      "title": "A Taste of Home",
      "paragraphs": ["A personal graduation project exploring game design."]
    }
  ]
}
];


/* =========================================================
   Project-page elements
========================================================= */

const projectTopbar =
  document.getElementById(
    "project-topbar"
  );


const projectTitle =
  document.getElementById(
    "project-title"
  );


const projectNumber =
  document.getElementById(
    "project-number"
  );


const projectCategory =
  document.getElementById(
    "project-category"
  );


const projectSummary =
  document.getElementById(
    "project-summary"
  );


const projectDetails =
  document.getElementById(
    "project-details"
  );


const projectVideo =
  document.getElementById(
    "project-video"
  );


const projectContent =
  document.getElementById(
    "project-content"
  );


const previousProject =
  document.getElementById(
    "previous-project"
  );


const previousTitle =
  document.getElementById(
    "previous-title"
  );


const nextProject =
  document.getElementById(
    "next-project"
  );


const nextTitle =
  document.getElementById(
    "next-title"
  );


/* =========================================================
   Project rendering functions
========================================================= */

function renderDetails(details) {
  if (!projectDetails) {
    return;
  }


  projectDetails.innerHTML =
    details
      .map(
        (
          [
            term,
            description
          ]
        ) => {
          return `
            <div>
              <dt>${term}</dt>
              <dd>${description}</dd>
            </div>
          `;
        }
      )
      .join("");
}


function renderTextSection(section) {
  const paragraphs =
    section.paragraphs
      .map(
        (paragraph) => {
          return `
            <p>${paragraph}</p>
          `;
        }
      )
      .join("");


  return `
    <section class="case-study-section">

      <div class="section-label">
        <p>${section.label}</p>
      </div>

      <div class="case-study-copy">

        <h2>
          ${section.title}
        </h2>

        <div class="case-study-text-columns">
          ${paragraphs}
        </div>

      </div>

    </section>
  `;
}


function renderFeatureImageSection(
  section
) {
  const paragraphs =
    section.paragraphs
      .map(
        (paragraph) => {
          return `
            <p>${paragraph}</p>
          `;
        }
      )
      .join("");


  return `
    <section class="case-study-media-section">

      <div class="section-label">
        <p>${section.label}</p>
      </div>

      <figure class="case-study-wide-image">

        <img
          src="${section.image}"
          alt="${section.alt}"
        >

        <figcaption>
          ${section.caption}
        </figcaption>

      </figure>

      <div class="case-study-copy-small">
        ${paragraphs}
      </div>

    </section>
  `;
}


function renderGallerySection(
  section
) {
  const images =
    section.images
      .map(
        (image) => {
          const wideClass =
            image.wide
              ? " gallery-item-wide"
              : "";


          return `
            <figure class="gallery-item${wideClass}">

              <img
                src="${image.src}"
                alt="${image.alt}"
              >

            </figure>
          `;
        }
      )
      .join("");


  return `
    <section class="case-study-media-section">

      <div class="section-label">
        <p>${section.label}</p>
      </div>

      <div class="case-study-gallery">
        ${images}
      </div>

    </section>
  `;
}


function renderComingSoonSection(
  section
) {
  return `
    <section class="coming-soon-section">

      <div class="section-label">
        <p>${section.label}</p>
      </div>

      <div class="coming-soon-copy">

        <h2>
          ${section.title}
        </h2>

        <p>
          ${section.paragraph}
        </p>

      </div>

    </section>
  `;
}


function renderProjectSections(
  sections
) {
  if (!projectContent) {
    return;
  }


  projectContent.innerHTML =
    sections
      .map(
        (section) => {
          switch (
            section.type
          ) {
            case "text":
              return renderTextSection(
                section
              );


            case "featureImage":
              return renderFeatureImageSection(
                section
              );


            case "gallery":
              return renderGallerySection(
                section
              );


            case "comingSoon":
              return renderComingSoonSection(
                section
              );


            default:
              return "";
          }
        }
      )
      .join("");
}


/* =========================================================
   Load the selected project
========================================================= */

function loadProjectPage() {
  if (!projectTitle) {
    return;
  }


  const parameters =
    new URLSearchParams(
      window.location.search
    );


  const requestedId =
    parameters.get("id");


  const projectIndex =
    projects.findIndex(
      (project) => {
        return (
          project.id === requestedId
        );
      }
    );


  const safeIndex =
    projectIndex >= 0
      ? projectIndex
      : 0;


  const project =
    projects[safeIndex];


  const previousIndex =
    (
      safeIndex -
      1 +
      projects.length
    ) %
    projects.length;


  const nextIndex =
    (
      safeIndex +
      1
    ) %
    projects.length;


  const previous =
    projects[previousIndex];


  const next =
    projects[nextIndex];


  document.title =
    `${project.title} — Levina's Motion Playground`;


  projectNumber.textContent =
    project.id === "graduation-game" ? "Graduation Project" : `Project ${project.number}`;


  projectCategory.textContent =
    project.category;


  projectTitle.textContent =
    project.title;


  projectSummary.textContent =
    project.summary;


  if (project.video) {
    projectVideo.src = project.video;
  } else {
    projectVideo.closest(".case-study-video").hidden = true;
  }


  renderDetails(
    project.details
  );


  renderProjectSections(
    project.sections
  );


  previousProject.href =
    `project.html?id=${previous.id}`;


  previousTitle.textContent =
    previous.title;


  nextProject.href =
    `project.html?id=${next.id}`;


  nextTitle.textContent =
    next.title;
}


/* =========================================================
   Project-page transparent navigation
========================================================= */

if (projectTopbar) {
  const updateProjectHeader =
    () => {
      updateTransparentHeader(
        projectTopbar
      );
    };


  window.addEventListener(
    "scroll",
    updateProjectHeader,
    {
      passive: true
    }
  );


  updateProjectHeader();
}


loadProjectPage();