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


  const isKorean = document.documentElement.lang === "ko";

  soundToggle.setAttribute(
    "aria-label",
    isKorean
      ? (homepageSoundEnabled ? "소리 끄기" : "소리 켜기")
      : (homepageSoundEnabled ? "Turn sound off" : "Turn sound on")
  );

  soundToggle.textContent = isKorean
    ? (homepageSoundEnabled ? "소리 켜짐" : "소리 꺼짐")
    : (homepageSoundEnabled ? "Sound on" : "Sound off");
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
        type: "gallery",
        label: "01 — Storyboard",
        layout: "storyboard",
        images: [
          { src: "assets/images/ppg-storyboard-01.png", alt: "Storyboard frame 1: sugar, chemicals, and playful symbols" },
          { src: "assets/images/ppg-storyboard-02.png", alt: "Storyboard frame 2: Chemical X" },
          { src: "assets/images/ppg-storyboard-03.png", alt: "Storyboard frame 3: the Powerpuff Girls enter" },
          { src: "assets/images/ppg-storyboard-04.png", alt: "Storyboard frame 4: Blossom" },
          { src: "assets/images/ppg-storyboard-05.png", alt: "Storyboard frame 5: Bubbles" },
          { src: "assets/images/ppg-storyboard-06.png", alt: "Storyboard frame 6: Buttercup" },
          { src: "assets/images/ppg-storyboard-07.png", alt: "Storyboard frame 7: title and characters" },
          { src: "assets/images/ppg-storyboard-08.png", alt: "Storyboard frame 8: final title reveal" }
        ]
      },

      {
        type: "gallery",
        label: "02 — Style Frames",
        layout: "fullWidth",
        images: [
          { src: "assets/images/ppg-style-frame-01.jpg", alt: "Style frame 1: sugar, spice, and everything nice" },
          { src: "assets/images/ppg-style-frame-02.jpg", alt: "Style frame 2: Chemical X" },
          { src: "assets/images/ppg-style-frame-03.jpg", alt: "Style frame 3: the Powerpuff Girls" },
          { src: "assets/images/ppg-style-frame-04.jpg", alt: "Style frame 4: Blossom" },
          { src: "assets/images/ppg-style-frame-05.jpg", alt: "Style frame 5: Bubbles" },
          { src: "assets/images/ppg-style-frame-06.jpg", alt: "Style frame 6: Buttercup" },
          { src: "assets/images/ppg-style-frame-07.jpg", alt: "Style frame 7: final title reveal" }
        ]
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
        type: "gallery",
        label: "01 — Planning",
        layout: "fullWidth",
        images: [
          { src: "assets/images/pinball-planning.png", alt: "Pinball animation plan with movement paths and notes" }
        ]
      },

      {
        type: "gallery",
        label: "02 — Design",
        layout: "fullWidth",
        images: [
          { src: "assets/images/pinball-design.png", alt: "Final pinball scene design" }
        ]
      }

    ]
  },


  {
    id:
      "abstract",

    number:
      "05",

    title:
      "Confusion and Silence When One Cannot Understand Oneself",

    category:
      "Experimental Motion",

    video:
      "assets/videos/abstract.mp4",

    summary:
      "A motion piece about the confusion and silence of not understanding oneself, expressed through reflections, distortion, and fragments.",

    details: [
      [
        "Project",
        "Personal motion project"
      ],
      ["Focus", "Identity, reflection, and fragmentation"]
    ],

    sections: [
      {
        type: "text",
        label: "01 — Concept",
        title: "Looking inward through a distorted reflection.",
        paragraphs: [
          "The project began with the phrase ‘the confusion and silence of not understanding oneself.’ A mirror, a solitary sphere, and a gaze turned toward the self became the starting images for that feeling.",
          "The plan explored warped reflections, broken glass, delayed shadows, blurred silhouettes, and overlapping images. These visual ideas move from uncertainty and fragmentation toward a quieter, empty space."
        ]
      },
      {
        type: "gallery",
        label: "02 — Original Storyboard",
        layout: "fullWidth",
        note: "N.B. Some parts of this original storyboard changed in the final animation.",
        images: [
          { src: "assets/images/abstract-original-storyboard.png", alt: "Original storyboard for Confusion and Silence When One Cannot Understand Oneself" }
        ]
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
        type: "gallery",
        label: "01 — References",
        images: [
          { src: "assets/images/chance-reference-image.png", alt: "Visual references from the planning document" },
          { src: "assets/images/chance-reference-typography.png", alt: "Typography references from the planning document" }
        ]
      },

      {
        type: "gallery",
        label: "02 — Storyboard",
        layout: "storyboard",
        images: [
          { src: "assets/images/chance-storyboard-01.png", alt: "Storyboard frame 1: Doesn't know that I'd stop" },
          { src: "assets/images/chance-storyboard-02.png", alt: "Storyboard frame 2: Time and space" },
          { src: "assets/images/chance-storyboard-03.png", alt: "Storyboard frame 3: Space stretches" },
          { src: "assets/images/chance-storyboard-04.png", alt: "Storyboard frame 4: Just to make him smile" },
          { src: "assets/images/chance-storyboard-05.png", alt: "Storyboard frame 5: Make him smile" },
          { src: "assets/images/chance-storyboard-06.png", alt: "Storyboard frame 6: A smile appears" },
          { src: "assets/images/chance-storyboard-07.png", alt: "Storyboard frame 7: Text messages" },
          { src: "assets/images/chance-storyboard-08.png", alt: "Storyboard frame 8: Oh why can't you for once" },
          { src: "assets/images/chance-storyboard-09.png", alt: "Storyboard frame 9: Disregard the world" },
          { src: "assets/images/chance-storyboard-10.png", alt: "Storyboard frame 10: And" },
          { src: "assets/images/chance-storyboard-11.png", alt: "Storyboard frame 11: Run" },
          { src: "assets/images/chance-storyboard-12.png", alt: "Storyboard frame 12: What you know is real" },
          { src: "assets/images/chance-storyboard-13.png", alt: "Storyboard frame 13: Take a chance with me" }
        ]
      },

      {
        type: "gallery",
        label: "03 — Style Frames",
        layout: "fullWidth",
        images: [
          { src: "assets/images/chance-style-frame-01.png", alt: "Style frame 1: Doesn't know that I'd stop" },
          { src: "assets/images/chance-style-frame-03.png", alt: "Style frame 2: Time and space" },
          { src: "assets/images/chance-style-frame-02.png", alt: "Style frame 3: Space stretches" },
          { src: "assets/images/chance-style-frame-04.png", alt: "Style frame 4: Make him smile" },
          { src: "assets/images/chance-style-frame-05.png", alt: "Style frame 5: Text messages" },
          { src: "assets/images/chance-style-frame-06.png", alt: "Style frame 6: What you know is real" },
          { src: "assets/images/chance-style-frame-07.png", alt: "Style frame 7: Take a chance with me" }
        ]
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
  "summary": "A brand motion concept that presents Indomie as an affordable, familiar meal that anyone can make their own.",
  "details": [
    [
      "Project",
      "Brand motion concept"
    ]
  ],
  "sections": [
    {
      type: "text",
      label: "01 — Concept",
      title: "One meal, many ways to enjoy it.",
      paragraphs: [
        "I chose Indomie because it is a brand I know and love. The plan highlights its accessibility, nostalgic appeal, and the small joy of making an everyday meal feel special.",
        "The motion concept begins with the brand’s colored stripes turning into noodles. A coin leads into a vending machine and a topping selection screen; ingredients then build a plate before a grid reveals how differently people enjoy their noodles."
      ]
    },
    {
      type: "gallery",
      label: "02 — Storyboard",
      layout: "storyboardSheet",
      images: [
        { src: "assets/images/indomie-storyboard.jpg", alt: "Indomie animation storyboard with ten timed scenes" }
      ]
    },
    {
      type: "gallery",
      label: "03 — Key Visuals",
      layout: "fullWidth",
      images: [
        { src: "assets/images/indomie-key-visual-01.jpg", alt: "Indomie key visual with ingredient cards lined up above noodles" },
        { src: "assets/images/indomie-key-visual-02.jpg", alt: "Indomie key visual with ingredient cards floating above a plate of noodles" }
      ]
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
  const layoutClass = section.layout
    ? ` case-study-gallery-${section.layout}`
    : "";

  const images =
    section.images
      .map(
        (image) => {
          const wideClass =
            image.wide
              ? " gallery-item-wide"
              : "";

          const pinballTranslation = image.src === "assets/images/pinball-planning.png"
            ? `<div class="pinball-planning-translation" aria-label="English translation of handwritten planning notes">
                <span class="pinball-note pinball-note-loop">Can loop after<br>dropping down</span>
                <span class="pinball-note pinball-note-cherry">Eat the cherry</span>
                <span class="pinball-note pinball-note-ghosts">Move back and forth<br>like a pinball machine</span>
              </div>`
            : "";


          return `
            <figure class="gallery-item${wideClass}">

              <img
                src="${image.src}"
                alt="${image.alt}"
                loading="lazy"
              >

              ${pinballTranslation}

            </figure>
          `;
        }
      )
      .join("");


  return `
    <section class="case-study-media-section${section.layout === "fullWidth" ? " case-study-media-full-width" : ""}">

      <div class="section-label">
        <p>${section.label}</p>
      </div>

      <div class="case-study-gallery${layoutClass}">
        ${images}
      </div>

      ${section.note ? `<p class="case-study-gallery-note">${section.note}</p>` : ""}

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
    `Project ${project.number}`;


  projectCategory.textContent =
    project.category;


  projectTitle.textContent =
    project.title;

  projectTitle.classList.toggle(
    "chance-project-title",
    project.id === "take-a-chance-with-me"
  );

  document.body.classList.toggle(
    "chance-project-page",
    project.id === "take-a-chance-with-me"
  );

  if (project.id === "take-a-chance-with-me") {
    projectTitle.innerHTML =
      "<span>Take A Chance</span><span>With Me</span>";
  }


  projectSummary.textContent =
    project.summary;


  if (project.video) {
    projectVideo.src = project.video;
    projectVideo.muted = true;
    projectVideo.defaultMuted = true;
  } else {
    projectVideo.closest(".case-study-video").hidden = true;
  }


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

if (projectVideo && !projectVideo.closest('.case-study-video').hidden) {
  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.intersectionRatio >= 0.15) {
        const playRequest = projectVideo.play();
        if (playRequest && typeof playRequest.catch === 'function') {
          playRequest.catch(() => {
            // The video controls remain available if autoplay is blocked.
          });
        }
      } else {
        projectVideo.pause();
      }
    });
  }, { threshold: [0, 0.15] });

  videoObserver.observe(projectVideo);
}
