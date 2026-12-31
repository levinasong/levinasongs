/* =========================================================
   LEV'S HARVEST
   Vanilla HTML Canvas Version

   - Floating fruits
   - Floating decorative PNGs
   - Fruit information overlays
   - Weight-based fruit movement
   - Fruit collisions
   - B = change background
   - SPACE = whirlwind + smooth explosion
   - Title click = introduction
   - Home + fruit-specific music
   - Click / suck / whoosh / pop SFX
========================================================= */


/* =========================================================
   HTML ELEMENTS
========================================================= */

const canvas =
  document.getElementById("fruitCanvas");

const ctx =
  canvas.getContext("2d");

const titleButton =
  document.getElementById("titleButton");

const fruitInfoOverlay =
  document.getElementById("fruitInfoOverlay");

const fruitInfoClose =
  document.getElementById("fruitInfoClose");

const fruitInfoName =
  document.getElementById("fruitInfoName");

const fruitInfoImage =
  document.getElementById("fruitInfoImage");

const fruitInfoSubtitle =
  document.getElementById("fruitInfoSubtitle");


/* =========================================================
   INTRODUCTION ELEMENTS
========================================================= */

const introductionOverlay =
  document.getElementById(
    "introductionOverlay"
  );

const introductionClose =
  document.getElementById(
    "introductionClose"
  );

const introductionCard =
  document.getElementById(
    "introductionCard"
  );

const introductionGif =
  document.getElementById(
    "introductionGif"
  );


/* Hide the GIF cleanly if the file cannot be loaded. */

if (
  introductionGif
) {
  introductionGif.addEventListener(
    "error",

    () => {
      introductionGif.style.display =
        "none";
    }
  );
}


/* =========================================================
   CANVAS
========================================================= */

let canvasWidth =
  window.innerWidth;

let canvasHeight =
  window.innerHeight;

let pixelRatio =
  Math.min(
    window.devicePixelRatio || 1,
    2
  );


/* =========================================================
   GLOBAL STATE
========================================================= */

let fruits = [];

let decorations = [];

let selectedFruit =
  null;

let introductionOpen =
  false;

let backgroundColorIndex =
  0;


let whirlwindActive =
  false;

let whirlwindStartTime =
  0;

let whirlwindDirection =
  1;


let explosionAnimationActive =
  false;

let explosionAnimationStartTime =
  0;


let shockwaveActive =
  false;

let shockwaveRadius =
  0;

let shockwaveAlpha =
  0;


/* =========================================================
   FRUIT DATA
========================================================= */

const fruitFiles = [
  {
    name: "banana",
    file: "assets/fruits/banana.png",
    infoFile: "assets/fruits/banana-info.png",
    musicFile: "assets/music/banana.mp3",
    nameColor: "#f8de91",

    subtitle:
      "바나나는 익어갈수록 껍질이 초록색에서 노란색, \n갈색으로 변하며 시간의 흐름을 표면에 그대로 보여준다.",

    size: 210,
    collisionScale: 0.30,
    speedMultiplier: 0.85,
    mass: 3
  },

  {
    name: "lemon",
    file: "assets/fruits/lemon.png",
    infoFile: "assets/fruits/lemon-info.png",
    musicFile: "assets/music/lemon.mp3",
    nameColor: "#fef103",

    subtitle:
      "레몬 껍질의 작은 오일샘에는 특유의 상큼한 향이 담겨 있어, \n문지르거나 비틀면 향이 강하게 퍼진다.",

    size: 170,
    collisionScale: 0.38,
    speedMultiplier: 1.00,
    mass: 2
  },

  {
    name: "strawberry",
    file: "assets/fruits/strawberry.png",
    infoFile: "assets/fruits/strawberry-info.png",
    musicFile: "assets/music/strawberry.mp3",
    nameColor: "#fe3430",

    subtitle:
      "딸기 표면의 작은 점들은 단순한 씨앗이 아니라 각각 하나의 열매이기 때문에, \n진짜 열매가 겉으로 드러나 있다.",

    size: 155,
    collisionScale: 0.36,
    speedMultiplier: 1.15,
    mass: 1
  },

  {
    name: "pear",
    file: "assets/fruits/pear.png",
    infoFile: "assets/fruits/pear-info.png",
    musicFile: "assets/music/pear.mp3",
    nameColor: "#b2d69e",

    subtitle:
      "배의 얇은 껍질은 부드럽고 수분이 많은 과육을 보호하지만, \n작은 충격이나 멍도 쉽게 드러낸다.",

    size: 185,
    collisionScale: 0.36,
    speedMultiplier: 0.80,
    mass: 4
  },

  {
    name: "grapes",
    file: "assets/fruits/grapes-2.png",
    infoFile: "assets/fruits/grapes-info.png",
    musicFile: "assets/music/grapes.mp3",
    nameColor: "#400858",

    subtitle:
      "포도의 얇은 껍질에는 과일의 색을 만드는 색소가 집중되어 있어, \n포도 전체의 인상과 특징을 결정한다.",

    size: 235,
    collisionScale: 0.38,
    speedMultiplier: 0.85,
    mass: 3
  },

  {
    name: "orange",
    file: "assets/fruits/orange.png",
    infoFile: "assets/fruits/orange-info.png",
    musicFile: "assets/music/orange.mp3",
    nameColor: "#fe9002",

    subtitle:
      "오렌지 껍질은 향을 담은 오일샘과 선명한 색으로 과일의 첫인상을 만들지만, \n겉의 색이 속의 익은 정도와 항상 같지는 않다.",

    size: 185,
    collisionScale: 0.39,
    speedMultiplier: 0.90,
    mass: 3
  },

  {
    name: "watermelon",
    file: "assets/fruits/watermelon.png",
    infoFile: "assets/fruits/watermelon-info.png",
    musicFile: "assets/music/watermelon.mp3",
    nameColor: "#2d5503",

    subtitle:
      "수박의 두껍고 단단한 껍질은 수분이 많고 \n무거운 과육이 형태를 유지하도록 보호한다.",

    size: 260,
    collisionScale: 0.40,
    speedMultiplier: 0.60,
    mass: 8
  },

  {
    name: "cherry",
    file: "assets/fruits/cherry.png",
    infoFile: "assets/fruits/cherry-info.png",
    musicFile: "assets/music/cherry.mp3",
    nameColor: "#d31b1b",

    subtitle:
      "체리의 선명한 껍질색은 익은 정도를 보여주지만, \n표면이 매우 얇아 쉽게 갈라지거나 멍이 든다.",

    size: 120,
    collisionScale: 0.34,
    speedMultiplier: 1.30,
    mass: 1
  },

  {
    name: "mango",
    file: "assets/fruits/mango.png",
    infoFile: "assets/fruits/mango-info.png",
    musicFile: "assets/music/mango.mp3",
    nameColor: "#fecf2f",

    subtitle:
      "망고는 품종에 따라 껍질색이 다양하고 붉은빛이 돌아도 \n반드시 잘 익은 것은 아니기 때문에, 겉모습만으로 속의 상태를 판단하기 어렵다.",

    size: 205,
    collisionScale: 0.36,
    speedMultiplier: 0.75,
    mass: 5
  }
];


/* =========================================================
   DECORATION DATA
========================================================= */

const decorationFiles = [
  {
    name: "red-star",
    file: "assets/decorations/red-star.png",
    size: 62,
    copies: 3
  },

  {
    name: "yellow-star",
    file: "assets/decorations/yellow-star.png",
    size: 56,
    copies: 3
  },

  {
    name: "green-star",
    file: "assets/decorations/green-star.png",
    size: 54,
    copies: 3
  },

  {
    name: "purple-flower",
    file: "assets/decorations/purple-flower.png",
    size: 65,
    copies: 3
  },

  {
    name: "red-flower",
    file: "assets/decorations/red-flower.png",
    size: 58,
    copies: 3
  },

  {
    name: "yellow-flower",
    file: "assets/decorations/yellow-flower.png",
    size: 62,
    copies: 3
  },

  {
    name: "green-confetti",
    file: "assets/decorations/green-confetti.png",
    size: 42,
    copies: 5
  },

  {
    name: "yellow-confetti",
    file: "assets/decorations/yellow-confetti.png",
    size: 40,
    copies: 5
  },

  {
    name: "orange-confetti",
    file: "assets/decorations/orange-confetti.png",
    size: 44,
    copies: 5
  },

  {
    name: "green-confetti",
    file: "assets/decorations/green-confetti.png",
    size: 60,
    copies: 5
  },

  {
    name: "yellow-confetti",
    file: "assets/decorations/yellow-confetti.png",
    size: 58,
    copies: 5
  },

  {
    name: "orange-confetti",
    file: "assets/decorations/orange-confetti.png",
    size: 62,
    copies: 5
  }
];


/* =========================================================
   BACKGROUND COLORS
========================================================= */

const BACKGROUND_COLORS = [
  "#FFFBE5",
  "#FFF0F0",
  "#EAF7DF",
  "#efe6ff",
  "#DEFBFF"
];


/* =========================================================
   NORMAL FRUIT MOVEMENT
========================================================= */

const MIN_HORIZONTAL_SPEED =
  0.55;

const MAX_HORIZONTAL_SPEED =
  1.25;

const MIN_VERTICAL_SPEED =
  0.50;

const MAX_VERTICAL_SPEED =
  1.10;

const FLOAT_MIN_AMOUNT =
  4;

const FLOAT_MAX_AMOUNT =
  8;

const FLOAT_MIN_SPEED =
  0.012;

const FLOAT_MAX_SPEED =
  0.022;

const FRUIT_ROTATION_MAX_SPEED =
  0.0012;


/* =========================================================
   COLLISION SETTINGS
========================================================= */

const FRUIT_BOUNCE_STRENGTH =
  0.88;


/* =========================================================
   DECORATION SETTINGS
========================================================= */

const DECORATION_MIN_SPEED =
  0.12;

const DECORATION_MAX_SPEED =
  0.32;

const DECORATION_FLOAT_AMOUNT =
  5;

const DECORATION_ROTATION_SPEED =
  0.004;

const DECORATION_MIN_SCALE =
  0.8;

const DECORATION_MAX_SCALE =
  1;

const DECORATION_OPACITY =
  0.8;


/* =========================================================
   WHIRLWIND SETTINGS
========================================================= */

const WHIRLWIND_DURATION =
  1250;

const SUCK_SFX_DELAY =
  180;

const WHOOSH_SFX_EARLY =
  140;

const WHIRLWIND_TURNS =
  3.2;

const WHIRLWIND_TARGET_RADIUS_MIN =
  18;

const WHIRLWIND_TARGET_RADIUS_MAX =
  55;


/* =========================================================
   EXPLOSION SETTINGS
========================================================= */

const EXPLOSION_ANIMATION_DURATION =
  900;

const POST_EXPLOSION_SPEED_BLEND =
  0.006;


/* =========================================================
   UTILITY FUNCTIONS
========================================================= */

function randomBetween(
  minimum,
  maximum
) {
  return (
    minimum +
    Math.random() *
    (
      maximum -
      minimum
    )
  );
}


function randomSign() {
  return (
    Math.random() <
    0.5
      ? -1
      : 1
  );
}


function clamp(
  value,
  minimum,
  maximum
) {
  return Math.max(
    minimum,
    Math.min(
      maximum,
      value
    )
  );
}


function lerp(
  start,
  end,
  amount
) {
  return (
    start +
    (
      end -
      start
    ) *
    amount
  );
}


function easeOutQuart(
  amount
) {
  return (
    1 -
    Math.pow(
      1 -
      amount,
      4
    )
  );
}


function hermitePosition(
  start,
  end,
  startVelocity,
  endVelocity,
  progress,
  frameCount
) {
  const t =
    progress;

  const t2 =
    t * t;

  const t3 =
    t2 * t;

  const h00 =
    2 * t3 -
    3 * t2 +
    1;

  const h10 =
    t3 -
    2 * t2 +
    t;

  const h01 =
    -2 * t3 +
    3 * t2;

  const h11 =
    t3 -
    t2;

  return (
    h00 * start +
    h10 * startVelocity * frameCount +
    h01 * end +
    h11 * endVelocity * frameCount
  );
}


function shuffleArray(
  array
) {
  const shuffled =
    [...array];

  for (
    let index =
      shuffled.length - 1;

    index > 0;

    index--
  ) {
    const randomIndex =
      Math.floor(
        Math.random() *
        (
          index +
          1
        )
      );

    [
      shuffled[index],
      shuffled[randomIndex]
    ] =
    [
      shuffled[randomIndex],
      shuffled[index]
    ];
  }

  return shuffled;
}


/* =========================================================
   IMAGE LOADER
========================================================= */

function loadImage(
  source
) {
  return new Promise(
    (
      resolve,
      reject
    ) => {
      const image =
        new Image();

      image.onload =
        () =>
          resolve(
            image
          );

      image.onerror =
        () =>
          reject(
            new Error(
              `Could not load ${source}`
            )
          );

      image.src =
        source;
    }
  );
}


/* =========================================================
   FULLSCREEN
========================================================= */

function enterFullscreen() {
  // Keep the embedded artwork inside the portfolio until opened separately.
  if (window.self !== window.top) return;
  const element =
    document.documentElement;

  if (
    document.fullscreenElement ||
    document.webkitFullscreenElement
  ) {
    return;
  }

  try {
    if (
      element.requestFullscreen
    ) {
      const fullscreenPromise =
        element.requestFullscreen();

      if (
        fullscreenPromise &&
        fullscreenPromise.catch
      ) {
        fullscreenPromise.catch(
          error => {
            console.log(
              "Fullscreen could not start:",
              error
            );
          }
        );
      }
    }

    else if (
      element.webkitRequestFullscreen
    ) {
      element.webkitRequestFullscreen();
    }

  } catch (
    error
  ) {
    console.log(
      "Fullscreen could not start:",
      error
    );
  }
}


/* =========================================================
   CANVAS RESIZE
========================================================= */

function resizeCanvas() {
  canvasWidth =
    window.innerWidth;

  canvasHeight =
    window.innerHeight;

  pixelRatio =
    Math.min(
      window.devicePixelRatio || 1,
      2
    );

  canvas.width =
    canvasWidth *
    pixelRatio;

  canvas.height =
    canvasHeight *
    pixelRatio;

  canvas.style.width =
    `${canvasWidth}px`;

  canvas.style.height =
    `${canvasHeight}px`;

  ctx.setTransform(
    pixelRatio,
    0,
    0,
    pixelRatio,
    0,
    0
  );

  keepEverythingInsideCanvas();
}


/* =========================================================
   FLOATING FRUIT
========================================================= */

class FloatingFruit {
  constructor(
    data,
    image,
    infoImage,
    x,
    y
  ) {
    this.data =
      data;

    this.name =
      data.name;

    this.nameColor =
      data.nameColor;

    this.subtitle =
      data.subtitle;

    this.image =
      image;

    this.infoImage =
      infoImage;

    this.x =
      x;

    this.y =
      y;

    this.size =
      data.size;

    this.collisionScale =
      data.collisionScale;

    this.speedMultiplier =
      data.speedMultiplier;

    this.mass =
      data.mass;

    this.aspectRatio =
      image.width /
      image.height;


    this.velocityX =
      randomBetween(
        MIN_HORIZONTAL_SPEED,
        MAX_HORIZONTAL_SPEED
      ) *
      randomSign() *
      this.speedMultiplier;


    this.velocityY =
      randomBetween(
        MIN_VERTICAL_SPEED,
        MAX_VERTICAL_SPEED
      ) *
      randomSign() *
      this.speedMultiplier;


    this.targetSpeed =
      Math.sqrt(
        this.velocityX *
        this.velocityX +

        this.velocityY *
        this.velocityY
      );


    this.smoothingResume =
      false;

    this.lastExplosionVelocityX =
      0;

    this.lastExplosionVelocityY =
      0;

    this.burstVelocityX =
      0;

    this.burstVelocityY =
      0;


    this.floatPhase =
      randomBetween(
        0,
        Math.PI *
        2
      );


    this.floatSpeed =
      randomBetween(
        FLOAT_MIN_SPEED,
        FLOAT_MAX_SPEED
      );


    this.floatAmount =
      randomBetween(
        FLOAT_MIN_AMOUNT,
        FLOAT_MAX_AMOUNT
      );


    this.rotation =
      randomBetween(
        -0.035,
        0.035
      );


    this.rotationSpeed =
      randomBetween(
        -FRUIT_ROTATION_MAX_SPEED,
        FRUIT_ROTATION_MAX_SPEED
      );


    this.whirlStartRadius =
      0;

    this.whirlStartAngle =
      0;

    this.whirlTargetRadius =
      0;

    this.whirlExtraTurns =
      randomBetween(
        -0.25,
        0.25
      );


    this.explosionStartX =
      0;

    this.explosionStartY =
      0;

    this.explosionTargetX =
      0;

    this.explosionTargetY =
      0;

    this.explosionStartRotation =
      0;

    this.explosionTargetRotation =
      0;

    this.explosionLaunchVelocityX =
      0;

    this.explosionLaunchVelocityY =
      0;

    this.resumeVelocityX =
      0;

    this.resumeVelocityY =
      0;

    this.explosionFrameCount =
      0;


    this.clickScale =
      1;

    this.clickAnimationActive =
      false;

    this.clickAnimationStartTime =
      0;
  }


  getWidth() {
    if (
      this.aspectRatio >=
      1
    ) {
      return this.size;
    }

    return (
      this.size *
      this.aspectRatio
    );
  }


  getHeight() {
    if (
      this.aspectRatio >=
      1
    ) {
      return (
        this.size /
        this.aspectRatio
      );
    }

    return this.size;
  }


  getCollisionRadius() {
    return (
      Math.min(
        this.getWidth(),
        this.getHeight()
      ) *
      this.collisionScale
    );
  }


  getFloatOffset() {
    return (
      Math.sin(
        this.floatPhase
      ) *
      this.floatAmount
    );
  }


  getVisibleY() {
    return (
      this.y +
      this.getFloatOffset()
    );
  }


  update() {
    if (
      this.smoothingResume
    ) {
      const currentSpeed =
        Math.sqrt(
          this.velocityX *
          this.velocityX +

          this.velocityY *
          this.velocityY
        );


      const targetSpeed =
        this.targetSpeed;


      const newSpeed =
        lerp(
          currentSpeed,
          targetSpeed,
          POST_EXPLOSION_SPEED_BLEND
        );


      if (
        currentSpeed >
        0.0001
      ) {
        const directionX =
          this.velocityX /
          currentSpeed;


        const directionY =
          this.velocityY /
          currentSpeed;


        this.velocityX =
          directionX *
          newSpeed;


        this.velocityY =
          directionY *
          newSpeed;

      } else {
        const resumeSpeed =
          Math.sqrt(
            this.resumeVelocityX *
            this.resumeVelocityX +

            this.resumeVelocityY *
            this.resumeVelocityY
          );


        if (
          resumeSpeed >
          0.0001
        ) {
          this.velocityX =
            (
              this.resumeVelocityX /
              resumeSpeed
            ) *
            newSpeed;


          this.velocityY =
            (
              this.resumeVelocityY /
              resumeSpeed
            ) *
            newSpeed;
        }
      }


      if (
        Math.abs(
          newSpeed -
          targetSpeed
        ) <
        0.005
      ) {
        if (
          newSpeed >
          0.0001
        ) {
          const finalSpeed =
            Math.sqrt(
              this.velocityX *
              this.velocityX +

              this.velocityY *
              this.velocityY
            );


          if (
            finalSpeed >
            0.0001
          ) {
            this.velocityX =
              (
                this.velocityX /
                finalSpeed
              ) *
              targetSpeed;


            this.velocityY =
              (
                this.velocityY /
                finalSpeed
              ) *
              targetSpeed;
          }
        }


        this.smoothingResume =
          false;
      }
    }


    /* CLICK SCALE: 1 → 0.9 → 1 */

    if (
      this.clickAnimationActive
    ) {
      const elapsed =
        performance.now() -
        this.clickAnimationStartTime;


      const duration =
        160;


      const progress =
        clamp(
          elapsed /
          duration,
          0,
          1
        );


      if (
        progress <
        0.5
      ) {
        this.clickScale =
          lerp(
            1,
            0.9,
            progress *
            2
          );

      } else {
        this.clickScale =
          lerp(
            0.9,
            1,
            (
              progress -
              0.5
            ) *
            2
          );
      }


      if (
        progress >=
        1
      ) {
        this.clickScale =
          1;

        this.clickAnimationActive =
          false;
      }
    }


    this.x +=
      this.velocityX +
      this.burstVelocityX;


    this.y +=
      this.velocityY +
      this.burstVelocityY;


    this.floatPhase +=
      this.floatSpeed;


    this.rotation +=
      this.rotationSpeed;


    this.checkEdges();
  }


  checkEdges() {
    const halfWidth =
      this.getWidth() /
      2;

    const halfHeight =
      this.getHeight() /
      2;


    if (
      this.x <
      halfWidth
    ) {
      this.x =
        halfWidth;

      this.velocityX =
        Math.abs(
          this.velocityX
        );

      this.burstVelocityX =
        Math.abs(
          this.burstVelocityX
        );
    }


    if (
      this.x >
      canvasWidth -
      halfWidth
    ) {
      this.x =
        canvasWidth -
        halfWidth;

      this.velocityX =
        -Math.abs(
          this.velocityX
        );

      this.burstVelocityX =
        -Math.abs(
          this.burstVelocityX
        );
    }


    const visibleY =
      this.getVisibleY();


    if (
      visibleY <
      halfHeight
    ) {
      this.y +=
        halfHeight -
        visibleY;

      this.velocityY =
        Math.abs(
          this.velocityY
        );

      this.burstVelocityY =
        Math.abs(
          this.burstVelocityY
        );
    }


    if (
      visibleY >
      canvasHeight -
      halfHeight
    ) {
      this.y -=
        visibleY -
        (
          canvasHeight -
          halfHeight
        );

      this.velocityY =
        -Math.abs(
          this.velocityY
        );

      this.burstVelocityY =
        -Math.abs(
          this.burstVelocityY
        );
    }
  }


  startClickAnimation() {
    this.clickAnimationActive =
      true;

    this.clickAnimationStartTime =
      performance.now();
  }


  draw(
    opacity =
      1
  ) {
    ctx.save();


    ctx.globalAlpha =
      opacity;


    ctx.translate(
      this.x,
      this.getVisibleY()
    );


    ctx.rotate(
      this.rotation +

      Math.sin(
        this.floatPhase *
        0.7
      ) *
      0.012
    );


    ctx.scale(
      this.clickScale,
      this.clickScale
    );


    ctx.drawImage(
      this.image,

      -this.getWidth() /
      2,

      -this.getHeight() /
      2,

      this.getWidth(),

      this.getHeight()
    );


    ctx.restore();
  }


  containsPoint(
    pointX,
    pointY
  ) {
    const halfWidth =
      this.getWidth() /
      2;


    const halfHeight =
      this.getHeight() /
      2;


    const visibleY =
      this.getVisibleY();


    return (
      pointX >=
      this.x -
      halfWidth &&

      pointX <=
      this.x +
      halfWidth &&

      pointY >=
      visibleY -
      halfHeight &&

      pointY <=
      visibleY +
      halfHeight
    );
  }
}


/* =========================================================
   FLOATING DECORATION
========================================================= */

class FloatingDecoration {
  constructor(
    data,
    image,
    x,
    y,
    size
  ) {
    this.data =
      data;

    this.name =
      data.name;

    this.image =
      image;

    this.x =
      x;

    this.y =
      y;

    this.size =
      size;

    this.aspectRatio =
      image.width /
      image.height;


    this.velocityX =
      randomBetween(
        DECORATION_MIN_SPEED,
        DECORATION_MAX_SPEED
      ) *
      randomSign();


    this.velocityY =
      randomBetween(
        DECORATION_MIN_SPEED,
        DECORATION_MAX_SPEED
      ) *
      randomSign();


    this.targetSpeed =
      Math.sqrt(
        this.velocityX *
        this.velocityX +

        this.velocityY *
        this.velocityY
      );


    this.smoothingResume =
      false;

    this.lastExplosionVelocityX =
      0;

    this.lastExplosionVelocityY =
      0;

    this.burstVelocityX =
      0;

    this.burstVelocityY =
      0;


    this.floatPhase =
      randomBetween(
        0,
        Math.PI *
        2
      );


    this.floatSpeed =
      randomBetween(
        0.008,
        0.016
      );


    this.rotation =
      randomBetween(
        0,
        Math.PI *
        2
      );


    this.rotationSpeed =
      randomBetween(
        -DECORATION_ROTATION_SPEED,
        DECORATION_ROTATION_SPEED
      );


    this.whirlStartRadius =
      0;

    this.whirlStartAngle =
      0;

    this.whirlTargetRadius =
      0;

    this.whirlExtraTurns =
      randomBetween(
        -0.4,
        0.4
      );


    this.explosionStartX =
      0;

    this.explosionStartY =
      0;

    this.explosionTargetX =
      0;

    this.explosionTargetY =
      0;

    this.explosionStartRotation =
      0;

    this.explosionTargetRotation =
      0;

    this.explosionLaunchVelocityX =
      0;

    this.explosionLaunchVelocityY =
      0;

    this.resumeVelocityX =
      0;

    this.resumeVelocityY =
      0;

    this.explosionFrameCount =
      0;
  }


  getWidth() {
    if (
      this.aspectRatio >=
      1
    ) {
      return this.size;
    }

    return (
      this.size *
      this.aspectRatio
    );
  }


  getHeight() {
    if (
      this.aspectRatio >=
      1
    ) {
      return (
        this.size /
        this.aspectRatio
      );
    }

    return this.size;
  }


  update() {
    if (
      this.smoothingResume
    ) {
      const currentSpeed =
        Math.sqrt(
          this.velocityX *
          this.velocityX +

          this.velocityY *
          this.velocityY
        );


      const newSpeed =
        lerp(
          currentSpeed,
          this.targetSpeed,
          POST_EXPLOSION_SPEED_BLEND
        );


      if (
        currentSpeed >
        0.0001
      ) {
        const directionX =
          this.velocityX /
          currentSpeed;


        const directionY =
          this.velocityY /
          currentSpeed;


        this.velocityX =
          directionX *
          newSpeed;


        this.velocityY =
          directionY *
          newSpeed;

      } else {
        const resumeSpeed =
          Math.sqrt(
            this.resumeVelocityX *
            this.resumeVelocityX +

            this.resumeVelocityY *
            this.resumeVelocityY
          );


        if (
          resumeSpeed >
          0.0001
        ) {
          this.velocityX =
            (
              this.resumeVelocityX /
              resumeSpeed
            ) *
            newSpeed;


          this.velocityY =
            (
              this.resumeVelocityY /
              resumeSpeed
            ) *
            newSpeed;
        }
      }


      if (
        Math.abs(
          newSpeed -
          this.targetSpeed
        ) <
        0.005
      ) {
        this.smoothingResume =
          false;
      }
    }


    this.x +=
      this.velocityX +
      this.burstVelocityX;


    this.y +=
      this.velocityY +
      this.burstVelocityY;


    this.floatPhase +=
      this.floatSpeed;


    this.rotation +=
      this.rotationSpeed;


    this.checkEdges();
  }


  checkEdges() {
    const halfWidth =
      this.getWidth() /
      2;

    const halfHeight =
      this.getHeight() /
      2;


    if (
      this.x <
      halfWidth
    ) {
      this.x =
        halfWidth;

      this.velocityX =
        Math.abs(
          this.velocityX
        );

      this.burstVelocityX =
        Math.abs(
          this.burstVelocityX
        );
    }


    if (
      this.x >
      canvasWidth -
      halfWidth
    ) {
      this.x =
        canvasWidth -
        halfWidth;

      this.velocityX =
        -Math.abs(
          this.velocityX
        );

      this.burstVelocityX =
        -Math.abs(
          this.burstVelocityX
        );
    }


    if (
      this.y <
      halfHeight
    ) {
      this.y =
        halfHeight;

      this.velocityY =
        Math.abs(
          this.velocityY
        );

      this.burstVelocityY =
        Math.abs(
          this.burstVelocityY
        );
    }


    if (
      this.y >
      canvasHeight -
      halfHeight
    ) {
      this.y =
        canvasHeight -
        halfHeight;

      this.velocityY =
        -Math.abs(
          this.velocityY
        );

      this.burstVelocityY =
        -Math.abs(
          this.burstVelocityY
        );
    }
  }


  draw(
    opacity =
      DECORATION_OPACITY
  ) {
    const visibleY =
      this.y +

      Math.sin(
        this.floatPhase
      ) *
      DECORATION_FLOAT_AMOUNT;


    ctx.save();


    ctx.globalAlpha =
      opacity;


    ctx.translate(
      this.x,
      visibleY
    );


    ctx.rotate(
      this.rotation
    );


    ctx.drawImage(
      this.image,

      -this.getWidth() /
      2,

      -this.getHeight() /
      2,

      this.getWidth(),

      this.getHeight()
    );


    ctx.restore();
  }
}


/* =========================================================
   FRUIT COLLISIONS
========================================================= */

function resolveFruitCollisions() {
  for (
    let firstIndex =
      0;

    firstIndex <
    fruits.length;

    firstIndex++
  ) {
    for (
      let secondIndex =
        firstIndex +
        1;

      secondIndex <
      fruits.length;

      secondIndex++
    ) {
      const firstFruit =
        fruits[
          firstIndex
        ];


      const secondFruit =
        fruits[
          secondIndex
        ];


      const differenceX =
        secondFruit.x -
        firstFruit.x;


      const differenceY =
        secondFruit.getVisibleY() -
        firstFruit.getVisibleY();


      let distance =
        Math.sqrt(
          differenceX *
          differenceX +

          differenceY *
          differenceY
        );


      const minimumDistance =
        firstFruit.getCollisionRadius() +
        secondFruit.getCollisionRadius();


      if (
        distance >=
        minimumDistance
      ) {
        continue;
      }


      let normalX;

      let normalY;


      if (
        distance <
        0.001
      ) {
        const angle =
          randomBetween(
            0,
            Math.PI *
            2
          );


        normalX =
          Math.cos(
            angle
          );


        normalY =
          Math.sin(
            angle
          );


        distance =
          1;

      } else {
        normalX =
          differenceX /
          distance;


        normalY =
          differenceY /
          distance;
      }


      const inverseMassOne =
        1 /
        firstFruit.mass;


      const inverseMassTwo =
        1 /
        secondFruit.mass;


      const totalInverseMass =
        inverseMassOne +
        inverseMassTwo;


      const overlap =
        minimumDistance -
        distance;


      const firstMove =
        overlap *
        (
          inverseMassOne /
          totalInverseMass
        );


      const secondMove =
        overlap *
        (
          inverseMassTwo /
          totalInverseMass
        );


      firstFruit.x -=
        normalX *
        firstMove;


      firstFruit.y -=
        normalY *
        firstMove;


      secondFruit.x +=
        normalX *
        secondMove;


      secondFruit.y +=
        normalY *
        secondMove;


      const firstVelocityX =
        firstFruit.velocityX +
        firstFruit.burstVelocityX;


      const firstVelocityY =
        firstFruit.velocityY +
        firstFruit.burstVelocityY;


      const secondVelocityX =
        secondFruit.velocityX +
        secondFruit.burstVelocityX;


      const secondVelocityY =
        secondFruit.velocityY +
        secondFruit.burstVelocityY;


      const relativeVelocityX =
        secondVelocityX -
        firstVelocityX;


      const relativeVelocityY =
        secondVelocityY -
        firstVelocityY;


      const velocityAlongNormal =
        relativeVelocityX *
        normalX +

        relativeVelocityY *
        normalY;


      if (
        velocityAlongNormal >=
        0
      ) {
        continue;
      }


      const impulse =
        -(
          1 +
          FRUIT_BOUNCE_STRENGTH
        ) *
        velocityAlongNormal /
        totalInverseMass;


      firstFruit.velocityX -=
        impulse *
        inverseMassOne *
        normalX;


      firstFruit.velocityY -=
        impulse *
        inverseMassOne *
        normalY;


      secondFruit.velocityX +=
        impulse *
        inverseMassTwo *
        normalX;


      secondFruit.velocityY +=
        impulse *
        inverseMassTwo *
        normalY;


      firstFruit.checkEdges();


      secondFruit.checkEdges();
    }
  }
}


/* =========================================================
   DECORATION SPAWN POINTS
========================================================= */

function createDecorationSpawnPoints(
  totalDecorations
) {
  const screenRatio =
    canvasWidth /
    canvasHeight;


  const columns =
    Math.ceil(
      Math.sqrt(
        totalDecorations *
        screenRatio
      )
    );


  const rows =
    Math.ceil(
      totalDecorations /
      columns
    );


  const cellWidth =
    canvasWidth /
    columns;


  const cellHeight =
    canvasHeight /
    rows;


  const positions =
    [];


  for (
    let row =
      0;

    row <
    rows;

    row++
  ) {
    for (
      let column =
        0;

      column <
      columns;

      column++
    ) {
      positions.push({
        x:
          randomBetween(
            column *
            cellWidth +
            cellWidth *
            0.15,

            column *
            cellWidth +
            cellWidth *
            0.85
          ),

        y:
          randomBetween(
            row *
            cellHeight +
            cellHeight *
            0.15,

            row *
            cellHeight +
            cellHeight *
            0.85
          )
      });
    }
  }


  return shuffleArray(
    positions
  ).slice(
    0,
    totalDecorations
  );
}


/* =========================================================
   FRUIT SPAWN POINTS
========================================================= */

function createFruitSpawnPoints(
  totalFruits
) {
  const positions =
    [];


  const columns =
    Math.ceil(
      Math.sqrt(
        totalFruits *
        (
          canvasWidth /
          canvasHeight
        )
      )
    );


  const rows =
    Math.ceil(
      totalFruits /
      columns
    );


  const cellWidth =
    canvasWidth /
    columns;


  const cellHeight =
    canvasHeight /
    rows;


  for (
    let row =
      0;

    row <
    rows;

    row++
  ) {
    for (
      let column =
        0;

      column <
      columns;

      column++
    ) {
      positions.push({
        x:
          randomBetween(
            column *
            cellWidth +
            cellWidth *
            0.25,

            column *
            cellWidth +
            cellWidth *
            0.75
          ),

        y:
          randomBetween(
            row *
            cellHeight +
            cellHeight *
            0.25,

            row *
            cellHeight +
            cellHeight *
            0.75
          )
      });
    }
  }


  return shuffleArray(
    positions
  ).slice(
    0,
    totalFruits
  );
}


/* =========================================================
   LOAD FRUITS
========================================================= */

async function loadFruits() {
  fruits =
    [];


  const spawnPoints =
    createFruitSpawnPoints(
      fruitFiles.length
    );


  for (
    let index =
      0;

    index <
    fruitFiles.length;

    index++
  ) {
    const data =
      fruitFiles[
        index
      ];


    try {
      const image =
        await loadImage(
          data.file
        );


      let infoImage =
        null;


      try {
        infoImage =
          await loadImage(
            data.infoFile
          );

      } catch (
        error
      ) {
        console.warn(
          `${data.infoFile} could not be loaded.`
        );
      }


      const spawn =
        spawnPoints[
          index
        ];


      fruits.push(
        new FloatingFruit(
          data,
          image,
          infoImage,

          spawn.x,
          spawn.y
        )
      );

    } catch (
      error
    ) {
      console.error(
        error
      );
    }
  }
}


/* =========================================================
   LOAD DECORATIONS
========================================================= */

async function loadDecorations() {
  decorations =
    [];


  const loadedTypes =
    [];


  for (
    const data
    of decorationFiles
  ) {
    try {
      const image =
        await loadImage(
          data.file
        );


      loadedTypes.push({
        data:
          data,

        image:
          image
      });

    } catch (
      error
    ) {
      console.error(
        error
      );
    }
  }


  let decorationQueue =
    [];


  for (
    const item
    of loadedTypes
  ) {
    for (
      let copy =
        0;

      copy <
      item.data.copies;

      copy++
    ) {
      decorationQueue.push(
        item
      );
    }
  }


  decorationQueue =
    shuffleArray(
      decorationQueue
    );


  const spawnPoints =
    createDecorationSpawnPoints(
      decorationQueue.length
    );


  decorationQueue.forEach(
    (
      item,
      index
    ) => {
      const scale =
        randomBetween(
          DECORATION_MIN_SCALE,
          DECORATION_MAX_SCALE
        );


      const size =
        item.data.size *
        scale;


      decorations.push(
        new FloatingDecoration(
          item.data,
          item.image,

          spawnPoints[
            index
          ].x,

          spawnPoints[
            index
          ].y,

          size
        )
      );
    }
  );
}


/* =========================================================
   AUDIO - MUSIC
========================================================= */

const HOME_MUSIC_VOLUME =
  0.35;

const FRUIT_MUSIC_VOLUME =
  0.45;

const MUSIC_FADE_DURATION =
  500;


const homeMusic =
  new Audio(
    "assets/music/home.mp3"
  );


homeMusic.loop =
  true;


homeMusic.volume =
  HOME_MUSIC_VOLUME;


homeMusic.preload =
  "auto";


const fruitMusicPlayers =
  new Map();


for (
  const fruitData
  of fruitFiles
) {
  const music =
    new Audio(
      fruitData.musicFile
    );


  music.loop =
    true;


  music.volume =
    0;


  music.preload =
    "auto";


  fruitMusicPlayers.set(
    fruitData.name,
    music
  );
}


let currentFruitMusic =
  null;


let musicFadeAnimationId =
  null;


function crossfadeMusic(
  fromAudio,
  toAudio,
  targetVolume,
  restartTo =
    false
) {
  if (
    musicFadeAnimationId !==
    null
  ) {
    cancelAnimationFrame(
      musicFadeAnimationId
    );


    musicFadeAnimationId =
      null;
  }


  if (
    toAudio
  ) {
    if (
      restartTo
    ) {
      toAudio.currentTime =
        0;
    }


    const playPromise =
      toAudio.play();


    if (
      playPromise !==
      undefined
    ) {
      playPromise.catch(
        error => {
          console.log(
            "Music could not start:",
            error
          );
        }
      );
    }
  }


  const fromStartVolume =
    fromAudio
      ? fromAudio.volume
      : 0;


  const toStartVolume =
    toAudio
      ? toAudio.volume
      : 0;


  const startTime =
    performance.now();


  function updateFade(
    currentTime
  ) {
    const progress =
      clamp(
        (
          currentTime -
          startTime
        ) /
        MUSIC_FADE_DURATION,

        0,
        1
      );


    const eased =
      progress *
      progress *
      (
        3 -
        2 *
        progress
      );


    if (
      fromAudio &&
      fromAudio !==
      toAudio
    ) {
      fromAudio.volume =
        lerp(
          fromStartVolume,
          0,
          eased
        );
    }


    if (
      toAudio
    ) {
      toAudio.volume =
        lerp(
          toStartVolume,
          targetVolume,
          eased
        );
    }


    if (
      progress <
      1
    ) {
      musicFadeAnimationId =
        requestAnimationFrame(
          updateFade
        );

    } else {
      if (
        fromAudio &&
        fromAudio !==
        toAudio
      ) {
        fromAudio.pause();


        fromAudio.volume =
          0;
      }


      if (
        toAudio
      ) {
        toAudio.volume =
          targetVolume;
      }


      musicFadeAnimationId =
        null;
    }
  }


  musicFadeAnimationId =
    requestAnimationFrame(
      updateFade
    );
}


function playFruitMusic(
  fruit
) {
  const fruitMusic =
    fruitMusicPlayers.get(
      fruit.name
    );


  if (
    !fruitMusic
  ) {
    return;
  }


  if (
    currentFruitMusic &&
    currentFruitMusic !==
    fruitMusic
  ) {
    currentFruitMusic.pause();


    currentFruitMusic.currentTime =
      0;


    currentFruitMusic.volume =
      0;
  }


  currentFruitMusic =
    fruitMusic;


  crossfadeMusic(
    homeMusic,
    fruitMusic,
    FRUIT_MUSIC_VOLUME,
    true
  );
}


function returnToHomeMusic() {
  if (
    !currentFruitMusic
  ) {
    if (
      homeMusic.paused
    ) {
      homeMusic.volume =
        HOME_MUSIC_VOLUME;


      homeMusic.play()
        .catch(
          error => {
            console.log(
              "Home music could not resume:",
              error
            );
          }
        );
    }


    return;
  }


  const fruitMusic =
    currentFruitMusic;


  currentFruitMusic =
    null;


  crossfadeMusic(
    fruitMusic,
    homeMusic,
    HOME_MUSIC_VOLUME,
    false
  );
}


/* =========================================================
   AUDIO - SOUND EFFECTS
========================================================= */

const clickSfx =
  new Audio(
    "assets/sfx/click.mp3"
  );


const suckSfx =
  new Audio(
    "assets/sfx/suck.mp3"
  );


const whooshSfx =
  new Audio(
    "assets/sfx/whoosh.mp3"
  );


const popSfx =
  new Audio(
    "assets/sfx/pop.mp3"
  );


clickSfx.preload =
  "auto";

suckSfx.preload =
  "auto";

whooshSfx.preload =
  "auto";

popSfx.preload =
  "auto";


clickSfx.volume =
  0.55;

suckSfx.volume =
  0.55;

whooshSfx.volume =
  0.65;

popSfx.volume =
  0.55;


function playSoundEffect(
  sound
) {
  sound.currentTime =
    0;


  sound.play()
    .catch(
      error => {
        console.log(
          "Sound effect could not play:",
          error
        );
      }
    );
}


/* =========================================================
   MUTE / UNMUTE
========================================================= */

let isMuted =
  false;


function updateMuteState() {
  homeMusic.muted =
    isMuted;


  fruitMusicPlayers.forEach(
    music => {
      music.muted =
        isMuted;
    }
  );


  clickSfx.muted =
    isMuted;


  suckSfx.muted =
    isMuted;


  whooshSfx.muted =
    isMuted;


  popSfx.muted =
    isMuted;
}


function toggleMute() {
  isMuted =
    !isMuted;


  updateMuteState();


  console.log(
    isMuted
      ? "Audio muted"
      : "Audio unmuted"
  );
}


/* =========================================================
   WHIRLWIND
========================================================= */

function prepareWhirlwindItem(
  item
) {
  const differenceX =
    item.x -
    canvasWidth /
    2;


  const differenceY =
    item.y -
    canvasHeight /
    2;


  item.whirlStartRadius =
    Math.sqrt(
      differenceX *
      differenceX +

      differenceY *
      differenceY
    );


  item.whirlStartAngle =
    Math.atan2(
      differenceY,
      differenceX
    );


  item.whirlTargetRadius =
    randomBetween(
      WHIRLWIND_TARGET_RADIUS_MIN,
      WHIRLWIND_TARGET_RADIUS_MAX
    );


  item.burstVelocityX =
    0;


  item.burstVelocityY =
    0;
}


function startWhirlwind() {
  if (
    whirlwindActive ||
    explosionAnimationActive ||
    selectedFruit !==
    null ||
    introductionOpen
  ) {
    return;
  }


  whirlwindActive =
    true;


  whirlwindStartTime =
    performance.now();


  whirlwindDirection =
    Math.random() <
    0.5
      ? -1
      : 1;


  fruits.forEach(
    prepareWhirlwindItem
  );


  decorations.forEach(
    prepareWhirlwindItem
  );


  /* SUCK SOUND - slightly after the movement begins */

  setTimeout(
    () => {
      if (
        whirlwindActive
      ) {
        playSoundEffect(
          suckSfx
        );
      }
    },

    SUCK_SFX_DELAY
  );


  /* WHOOSH SOUND - slightly before the outward throw */

  setTimeout(
    () => {
      if (
        whirlwindActive
      ) {
        playSoundEffect(
          whooshSfx
        );
      }
    },

    WHIRLWIND_DURATION -
    WHOOSH_SFX_EARLY
  );
}


/* =========================================================
   WHIRLWIND POSITION
========================================================= */

function updateWhirlwindItem(
  item,
  progress
) {
  const eased =
    1 -
    Math.pow(
      1 -
      progress,

      3
    );


  const radius =
    lerp(
      item.whirlStartRadius,
      item.whirlTargetRadius,
      eased
    );


  const angle =
    item.whirlStartAngle +

    whirlwindDirection *
    Math.PI *
    2 *
    (
      WHIRLWIND_TURNS +
      item.whirlExtraTurns
    ) *
    eased;


  item.x =
    canvasWidth /
    2 +

    Math.cos(
      angle
    ) *
    radius;


  item.y =
    canvasHeight /
    2 +

    Math.sin(
      angle
    ) *
    radius;


  item.rotation +=
    whirlwindDirection *
    (
      0.05 +
      progress *
      0.16
    );
}


/* =========================================================
   UPDATE WHIRLWIND
========================================================= */

function updateWhirlwind(
  currentTime
) {
  const elapsed =
    currentTime -
    whirlwindStartTime;


  const progress =
    clamp(
      elapsed /
      WHIRLWIND_DURATION,

      0,
      1
    );


  for (
    const fruit
    of fruits
  ) {
    updateWhirlwindItem(
      fruit,
      progress
    );
  }


  for (
    const decoration
    of decorations
  ) {
    updateWhirlwindItem(
      decoration,
      progress
    );
  }


  if (
    progress >=
    1
  ) {
    whirlwindActive =
      false;


    explodeEverything();
  }
}


/* =========================================================
   SMOOTH EXPLOSION
========================================================= */

function explodeEverything() {
  explosionAnimationActive =
    true;


  explosionAnimationStartTime =
    performance.now();


  const referenceFrameCount =
    EXPLOSION_ANIMATION_DURATION /
    (
      1000 /
      60
    );


  const fruitTargets =
    createFruitSpawnPoints(
      fruits.length
    );


  fruitTargets.forEach(
    target => {
      const differenceX =
        target.x -
        canvasWidth /
        2;


      const differenceY =
        target.y -
        canvasHeight /
        2;


      const distance =
        Math.sqrt(
          differenceX *
          differenceX +

          differenceY *
          differenceY
        );


      const minimumDistance =
        Math.min(
          canvasWidth,
          canvasHeight
        ) *
        0.22;


      if (
        distance <
        minimumDistance &&
        distance >
        0
      ) {
        const multiplier =
          minimumDistance /
          distance;


        target.x =
          canvasWidth /
          2 +

          differenceX *
          multiplier;


        target.y =
          canvasHeight /
          2 +

          differenceY *
          multiplier;
      }
    }
  );


  fruits.forEach(
    (
      fruit,
      index
    ) => {
      fruit.explosionStartX =
        fruit.x;


      fruit.explosionStartY =
        fruit.y;


      fruit.explosionTargetX =
        fruitTargets[
          index
        ].x;


      fruit.explosionTargetY =
        fruitTargets[
          index
        ].y;


      fruit.explosionStartRotation =
        fruit.rotation;


      fruit.explosionTargetRotation =
        fruit.rotation +

        randomSign() *
        randomBetween(
          Math.PI *
          3,

          Math.PI *
          6
        );


      fruit.burstVelocityX =
        0;


      fruit.burstVelocityY =
        0;


      fruit.smoothingResume =
        false;


      const directionX =
        fruit.explosionTargetX -
        fruit.explosionStartX;


      const directionY =
        fruit.explosionTargetY -
        fruit.explosionStartY;


      const distance =
        Math.max(
          0.001,

          Math.sqrt(
            directionX *
            directionX +

            directionY *
            directionY
          )
        );


      const normalX =
        directionX /
        distance;


      const normalY =
        directionY /
        distance;


      const averageSpeed =
        distance /
        referenceFrameCount;


      const launchSpeed =
        clamp(
          averageSpeed *
          2.4,

          6,

          18
        );


      fruit.explosionLaunchVelocityX =
        normalX *
        launchSpeed;


      fruit.explosionLaunchVelocityY =
        normalY *
        launchSpeed;


      const normalVelocityX =
        randomBetween(
          MIN_HORIZONTAL_SPEED,
          MAX_HORIZONTAL_SPEED
        ) *
        fruit.speedMultiplier;


      const normalVelocityY =
        randomBetween(
          MIN_VERTICAL_SPEED,
          MAX_VERTICAL_SPEED
        ) *
        fruit.speedMultiplier;


      const normalSpeed =
        Math.sqrt(
          normalVelocityX *
          normalVelocityX +

          normalVelocityY *
          normalVelocityY
        );


      fruit.resumeVelocityX =
        normalX *
        normalSpeed;


      fruit.resumeVelocityY =
        normalY *
        normalSpeed;


      fruit.targetSpeed =
        normalSpeed;


      fruit.lastExplosionVelocityX =
        0;


      fruit.lastExplosionVelocityY =
        0;


      fruit.explosionFrameCount =
        referenceFrameCount;
    }
  );


  const decorationTargets =
    createDecorationSpawnPoints(
      decorations.length
    );


  decorations.forEach(
    (
      decoration,
      index
    ) => {
      decoration.explosionStartX =
        decoration.x;


      decoration.explosionStartY =
        decoration.y;


      decoration.explosionTargetX =
        decorationTargets[
          index
        ].x;


      decoration.explosionTargetY =
        decorationTargets[
          index
        ].y;


      decoration.explosionStartRotation =
        decoration.rotation;


      decoration.explosionTargetRotation =
        decoration.rotation +

        randomSign() *
        randomBetween(
          Math.PI *
          4,

          Math.PI *
          8
        );


      decoration.burstVelocityX =
        0;


      decoration.burstVelocityY =
        0;


      decoration.smoothingResume =
        false;


      const directionX =
        decoration.explosionTargetX -
        decoration.explosionStartX;


      const directionY =
        decoration.explosionTargetY -
        decoration.explosionStartY;


      const distance =
        Math.max(
          0.001,

          Math.sqrt(
            directionX *
            directionX +

            directionY *
            directionY
          )
        );


      const normalX =
        directionX /
        distance;


      const normalY =
        directionY /
        distance;


      const averageSpeed =
        distance /
        referenceFrameCount;


      const launchSpeed =
        clamp(
          averageSpeed *
          2.5,

          7,

          20
        );


      decoration.explosionLaunchVelocityX =
        normalX *
        launchSpeed;


      decoration.explosionLaunchVelocityY =
        normalY *
        launchSpeed;


      const normalSpeed =
        randomBetween(
          DECORATION_MIN_SPEED,
          DECORATION_MAX_SPEED
        );


      decoration.resumeVelocityX =
        normalX *
        normalSpeed;


      decoration.resumeVelocityY =
        normalY *
        normalSpeed;


      decoration.targetSpeed =
        normalSpeed;


      decoration.lastExplosionVelocityX =
        0;


      decoration.lastExplosionVelocityY =
        0;


      decoration.explosionFrameCount =
        referenceFrameCount;
    }
  );


  shockwaveActive =
    true;


  shockwaveRadius =
    15;


  shockwaveAlpha =
    1;
}


/* =========================================================
   UPDATE EXPLOSION
========================================================= */

function updateExplosionAnimation(
  currentTime
) {
  const elapsed =
    currentTime -
    explosionAnimationStartTime;


  const progress =
    clamp(
      elapsed /
      EXPLOSION_ANIMATION_DURATION,

      0,
      1
    );


  for (
    const fruit
    of fruits
  ) {
    const previousX =
      fruit.x;


    const previousY =
      fruit.y;


    fruit.x =
      hermitePosition(
        fruit.explosionStartX,
        fruit.explosionTargetX,

        fruit.explosionLaunchVelocityX,
        fruit.resumeVelocityX,

        progress,

        fruit.explosionFrameCount
      );


    fruit.y =
      hermitePosition(
        fruit.explosionStartY,
        fruit.explosionTargetY,

        fruit.explosionLaunchVelocityY,
        fruit.resumeVelocityY,

        progress,

        fruit.explosionFrameCount
      );


    fruit.lastExplosionVelocityX =
      fruit.x -
      previousX;


    fruit.lastExplosionVelocityY =
      fruit.y -
      previousY;


    fruit.rotation =
      lerp(
        fruit.explosionStartRotation,
        fruit.explosionTargetRotation,

        easeOutQuart(
          progress
        )
      );
  }


  for (
    const decoration
    of decorations
  ) {
    const previousX =
      decoration.x;


    const previousY =
      decoration.y;


    decoration.x =
      hermitePosition(
        decoration.explosionStartX,
        decoration.explosionTargetX,

        decoration.explosionLaunchVelocityX,
        decoration.resumeVelocityX,

        progress,

        decoration.explosionFrameCount
      );


    decoration.y =
      hermitePosition(
        decoration.explosionStartY,
        decoration.explosionTargetY,

        decoration.explosionLaunchVelocityY,
        decoration.resumeVelocityY,

        progress,

        decoration.explosionFrameCount
      );


    decoration.lastExplosionVelocityX =
      decoration.x -
      previousX;


    decoration.lastExplosionVelocityY =
      decoration.y -
      previousY;


    decoration.rotation =
      lerp(
        decoration.explosionStartRotation,
        decoration.explosionTargetRotation,

        easeOutQuart(
          progress
        )
      );
  }


  if (
    progress >=
    1
  ) {
    explosionAnimationActive =
      false;


    for (
      const fruit
      of fruits
    ) {
      fruit.velocityX =
        fruit.lastExplosionVelocityX;


      fruit.velocityY =
        fruit.lastExplosionVelocityY;


      fruit.targetSpeed =
        Math.sqrt(
          fruit.resumeVelocityX *
          fruit.resumeVelocityX +

          fruit.resumeVelocityY *
          fruit.resumeVelocityY
        );


      fruit.smoothingResume =
        true;


      fruit.rotationSpeed =
        randomBetween(
          -FRUIT_ROTATION_MAX_SPEED,
          FRUIT_ROTATION_MAX_SPEED
        );
    }


    for (
      const decoration
      of decorations
    ) {
      decoration.velocityX =
        decoration.lastExplosionVelocityX;


      decoration.velocityY =
        decoration.lastExplosionVelocityY;


      decoration.targetSpeed =
        Math.sqrt(
          decoration.resumeVelocityX *
          decoration.resumeVelocityX +

          decoration.resumeVelocityY *
          decoration.resumeVelocityY
        );


      decoration.smoothingResume =
        true;


      decoration.rotationSpeed =
        randomBetween(
          -DECORATION_ROTATION_SPEED,
          DECORATION_ROTATION_SPEED
        );
    }
  }
}


/* =========================================================
   EXPLOSION EFFECTS
========================================================= */

function drawExplosionEffects() {
  if (
    shockwaveActive
  ) {
    ctx.save();


    ctx.globalAlpha =
      shockwaveAlpha;


    ctx.strokeStyle =
      "#FFFFFF";


    ctx.lineWidth =
      4;


    ctx.beginPath();


    ctx.arc(
      canvasWidth /
      2,

      canvasHeight /
      2,

      shockwaveRadius,

      0,

      Math.PI *
      2
    );


    ctx.stroke();


    ctx.restore();


    shockwaveRadius +=
      26;


    shockwaveAlpha *=
      0.89;


    if (
      shockwaveAlpha <
      0.02
    ) {
      shockwaveActive =
        false;
    }
  }
}


/* =========================================================
   BACKGROUND
========================================================= */

function drawBackground() {
  ctx.fillStyle =
    BACKGROUND_COLORS[
      backgroundColorIndex
    ];


  ctx.fillRect(
    0,
    0,

    canvasWidth,
    canvasHeight
  );
}


/* =========================================================
   FRUIT HINT
========================================================= */

function drawFruitHint() {
  const text =
    document.documentElement.lang === "en"
      ? "Click a fruit!"
      : "과일을 클릭해 보세요!!";


  /*
    Around 1.2x larger than before.
  */
  const fontSize =
    Math.min(
      Math.max(
        canvasWidth *
        0.0264,

        26
      ),

      41
    );


  ctx.save();


  ctx.translate(
    canvasWidth /
    2,

    canvasHeight /
    2 +
    50
  );


  ctx.rotate(
    -6 *
    Math.PI /
    180
  );


  ctx.font =
    `600 ${fontSize}px Pretendard, sans-serif`;


  ctx.textAlign =
    "center";


  ctx.textBaseline =
    "middle";


  ctx.fillStyle =
    "rgba(160, 82, 45, 0.82)";


  ctx.fillText(
    text,
    0,
    0
  );


  ctx.restore();
}


/* =========================================================
   MAIN ANIMATION
========================================================= */

function animate(
  currentTime
) {
  drawBackground();


  drawFruitHint();


  const fruitOverlayOpen =
    !fruitInfoOverlay.classList.contains(
      "hidden"
    );


  const introductionOverlayOpen =
    introductionOpen;


  if (
    whirlwindActive &&
    !fruitOverlayOpen &&
    !introductionOverlayOpen
  ) {
    updateWhirlwind(
      currentTime
    );


    decorations.forEach(
      decoration =>
        decoration.draw()
    );


    fruits.forEach(
      fruit =>
        fruit.draw()
    );
  }


  else if (
    explosionAnimationActive &&
    !fruitOverlayOpen &&
    !introductionOverlayOpen
  ) {
    updateExplosionAnimation(
      currentTime
    );


    decorations.forEach(
      decoration =>
        decoration.draw()
    );


    fruits.forEach(
      fruit =>
        fruit.draw()
    );
  }


  else {
    if (
      !fruitOverlayOpen &&
      !introductionOverlayOpen
    ) {
      decorations.forEach(
        decoration =>
          decoration.update()
      );


      fruits.forEach(
        fruit =>
          fruit.update()
      );


      resolveFruitCollisions();
    }


    decorations.forEach(
      decoration =>
        decoration.draw()
    );


    fruits.forEach(
      fruit =>
        fruit.draw()
    );
  }


  drawExplosionEffects();


  requestAnimationFrame(
    animate
  );
}


/* =========================================================
   OPEN FRUIT INFORMATION
========================================================= */

function openFruitInformation(
  fruit
) {
  selectedFruit =
    fruit;


  playFruitMusic(
    fruit
  );


  fruitInfoName.textContent =
    fruit.name.toUpperCase();


  fruitInfoName.style.color =
    fruit.nameColor;


  fruitInfoSubtitle.textContent =
    document.documentElement.lang === "en"
      ? (window.interactiveEnglishFruitSubtitles?.[fruit.name] || fruit.subtitle)
      : fruit.subtitle;


  if (
    fruit.infoImage
  ) {
    fruitInfoImage.src =
      fruit.data.infoFile;

  } else {
    fruitInfoImage.src =
      fruit.data.file;
  }


  fruitInfoImage.alt =
    `${fruit.name} information`;


  fruitInfoOverlay.classList.remove(
    "hidden"
  );


  fruitInfoOverlay.setAttribute(
    "aria-hidden",
    "false"
  );
}


/* =========================================================
   CLOSE FRUIT INFORMATION
========================================================= */

function closeFruitInformation() {
  returnToHomeMusic();


  selectedFruit =
    null;


  fruitInfoOverlay.classList.add(
    "hidden"
  );


  fruitInfoOverlay.setAttribute(
    "aria-hidden",
    "true"
  );
}


/* =========================================================
   OPEN INTRODUCTION
========================================================= */

function openIntroduction() {
  if (
    selectedFruit !==
    null
  ) {
    return;
  }


  introductionOpen =
    true;


  introductionOverlay.classList.remove(
    "hidden"
  );


  introductionOverlay.setAttribute(
    "aria-hidden",
    "false"
  );
}


/* =========================================================
   CLOSE INTRODUCTION
========================================================= */

function closeIntroduction() {
  introductionOpen =
    false;


  introductionOverlay.classList.add(
    "hidden"
  );


  introductionOverlay.setAttribute(
    "aria-hidden",
    "true"
  );
}


/* =========================================================
   CANVAS CLICK
========================================================= */

canvas.addEventListener(
  "pointerdown",

  event => {
    if (
      whirlwindActive ||
      explosionAnimationActive
    ) {
      return;
    }


    const rect =
      canvas.getBoundingClientRect();


    const mouseX =
      event.clientX -
      rect.left;


    const mouseY =
      event.clientY -
      rect.top;


    for (
      let index =
        fruits.length -
        1;

      index >=
      0;

      index--
    ) {
      const fruit =
        fruits[
          index
        ];


      if (
        fruit.containsPoint(
          mouseX,
          mouseY
        )
      ) {

        /*
          Enter fullscreen immediately
          from the user interaction.
        */
        enterFullscreen();


        playSoundEffect(
          clickSfx
        );


        fruit.startClickAnimation();


        setTimeout(
          () => {
            openFruitInformation(
              fruit
            );
          },

          160
        );


        return;
      }
    }
  }
);


/* =========================================================
   FRUIT HOVER
========================================================= */

canvas.addEventListener(
  "pointermove",

  event => {
    if (
      whirlwindActive ||
      explosionAnimationActive
    ) {
      canvas.style.cursor =
        "default";


      return;
    }


    const rect =
      canvas.getBoundingClientRect();


    const mouseX =
      event.clientX -
      rect.left;


    const mouseY =
      event.clientY -
      rect.top;


    let hoveringFruit =
      false;


    for (
      let index =
        fruits.length -
        1;

      index >=
      0;

      index--
    ) {
      if (
        fruits[
          index
        ].containsPoint(
          mouseX,
          mouseY
        )
      ) {
        hoveringFruit =
          true;


        break;
      }
    }


    canvas.style.cursor =
      hoveringFruit
        ? "pointer"
        : "default";
  }
);


/* =========================================================
   TITLE CLICK
========================================================= */

titleButton.addEventListener(
  "click",

  event => {
    event.stopPropagation();


    if (
      whirlwindActive ||
      explosionAnimationActive
    ) {
      return;
    }


    /*
      ENTER ACTUAL BROWSER FULLSCREEN

      This MUST happen directly inside
      the user's click event.
    */
    enterFullscreen();


    playSoundEffect(
      clickSfx
    );


    openIntroduction();
  }
);


/* =========================================================
   FRUIT INFO CLICK / CLOSE
========================================================= */

fruitInfoClose.addEventListener(
  "click",

  event => {
    event.stopPropagation();


    playSoundEffect(
      clickSfx
    );


    closeFruitInformation();
  }
);


fruitInfoOverlay.addEventListener(
  "click",

  () => {
    playSoundEffect(
      clickSfx
    );


    closeFruitInformation();
  }
);


/* =========================================================
   INTRODUCTION CLICK / CLOSE
========================================================= */

introductionClose.addEventListener(
  "click",

  event => {
    event.stopPropagation();


    playSoundEffect(
      clickSfx
    );


    closeIntroduction();
  }
);


introductionOverlay.addEventListener(
  "click",

  event => {
    if (
      event.target ===
      introductionOverlay
    ) {
      playSoundEffect(
        clickSfx
      );


      closeIntroduction();
    }
  }
);


/* =========================================================
   KEYBOARD
========================================================= */

window.addEventListener(
  "keydown",

  event => {
    if (
      event.repeat
    ) {
      return;
    }


    const introductionOverlayOpen =
      introductionOpen;


    const fruitOverlayOpen =
      !fruitInfoOverlay.classList.contains(
        "hidden"
      );


    if (
      event.code ===
      "Escape"
    ) {
      if (
        introductionOverlayOpen
      ) {
        closeIntroduction();


        return;
      }


      if (
        fruitOverlayOpen
      ) {
        closeFruitInformation();


        return;
      }
    }


    /* -----------------------------------------------------
       M = MUTE / UNMUTE
    ----------------------------------------------------- */

    if (
      event.code ===
      "KeyM"
    ) {
      toggleMute();


      event.preventDefault();


      return;
    }


    if (
      introductionOverlayOpen ||
      fruitOverlayOpen
    ) {
      return;
    }


    /* B = BACKGROUND CHANGE + POP */

    if (
      event.code ===
      "KeyB"
    ) {
      playSoundEffect(
        popSfx
      );


      backgroundColorIndex =
        (
          backgroundColorIndex +
          1
        ) %
        BACKGROUND_COLORS.length;


      event.preventDefault();


      return;
    }


    /* SPACE = WHIRLPOOL */

    if (
      event.code ===
      "Space"
    ) {
      event.preventDefault();


      startWhirlwind();
    }
  }
);


/* =========================================================
   KEEP OBJECTS INSIDE CANVAS
========================================================= */

function keepEverythingInsideCanvas() {
  for (
    const fruit
    of fruits
  ) {
    const halfWidth =
      fruit.getWidth() /
      2;


    const halfHeight =
      fruit.getHeight() /
      2;


    fruit.x =
      clamp(
        fruit.x,

        halfWidth,

        Math.max(
          halfWidth,

          canvasWidth -
          halfWidth
        )
      );


    fruit.y =
      clamp(
        fruit.y,

        halfHeight,

        Math.max(
          halfHeight,

          canvasHeight -
          halfHeight
        )
      );
  }


  for (
    const decoration
    of decorations
  ) {
    const halfWidth =
      decoration.getWidth() /
      2;


    const halfHeight =
      decoration.getHeight() /
      2;


    decoration.x =
      clamp(
        decoration.x,

        halfWidth,

        Math.max(
          halfWidth,

          canvasWidth -
          halfWidth
        )
      );


    decoration.y =
      clamp(
        decoration.y,

        halfHeight,

        Math.max(
          halfHeight,

          canvasHeight -
          halfHeight
        )
      );
  }
}


/* =========================================================
   WINDOW RESIZE
========================================================= */

window.addEventListener(
  "resize",

  resizeCanvas
);


/*
  Fullscreen can change the real viewport dimensions,
  especially on macOS/Safari.
*/

document.addEventListener(
  "fullscreenchange",

  () => {
    resizeCanvas();


    setTimeout(
      resizeCanvas,
      150
    );
  }
);


document.addEventListener(
  "webkitfullscreenchange",

  () => {
    resizeCanvas();


    setTimeout(
      resizeCanvas,
      150
    );
  }
);


/*
  Safari can change visualViewport separately
  from window.innerWidth / innerHeight.
*/

if (
  window.visualViewport
) {
  window.visualViewport.addEventListener(
    "resize",

    resizeCanvas
  );
}


/* =========================================================
   INITIALIZE
========================================================= */

async function initialize() {
  resizeCanvas();


  homeMusic.play()
    .catch(
      error => {
        console.log(
          "Home music autoplay was blocked by the browser:",
          error
        );
      }
    );


  try {
    await Promise.all([
      loadDecorations(),
      loadFruits()
    ]);


    requestAnimationFrame(
      animate
    );

  } catch (
    error
  ) {
    console.error(
      "The interactive artwork could not be initialized:",

      error
    );
  }
}


initialize();
