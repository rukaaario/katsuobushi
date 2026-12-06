
/* =========================
   Lottieアニメーション管理
========================= */

const animations = {};

/* 通常のスクロール連動アニメーション */

function setupScrollAnimation(sectionSelector, containerId, jsonPath) {

  const section = document.querySelector(sectionSelector);
  const container = document.getElementById(containerId);

  if (!section || !container) {
    console.error("表示場所が見つかりません:", containerId);
    return null;
  }

  if (typeof lottie === "undefined") {
    console.error("Lottieが読み込まれていません");
    return null;
  }

  const animation = lottie.loadAnimation({
    container: container,
    renderer: "svg",
    loop: false,
    autoplay: false,
    path: jsonPath
  });

  animations[containerId] = {
    animation: animation,
    section: section,
    ready: false
  };

  animation.addEventListener("DOMLoaded", () => {
    animations[containerId].ready = true;
    updateAll();
  });

  animation.addEventListener("data_failed", () => {
    console.error("JSONの読み込みに失敗しました:", jsonPath);
  });

  animation.addEventListener("error", (event) => {
    console.error("Lottieエラー:", jsonPath, event);
  });

  return animation;
}


/* =========================
   スクロール進行度を取得
========================= */

function getScrollProgress(section) {

  const sectionTop =
    section.getBoundingClientRect().top + window.scrollY;

  const scrollDistance =
    section.offsetHeight - window.innerHeight;

  if (scrollDistance <= 0) return 0;

  return Math.max(
    0,
    Math.min(
      1,
      (window.scrollY - sectionTop) / scrollDistance
    )
  );
}


/* =========================
   01 生切り
========================= */

setupScrollAnimation(
  ".namagiri",
  "namagiri-lottie",
  "./lottie/namagiri.json"
);


/* =========================
   02 籠立て
========================= */

setupScrollAnimation(
  ".kagotate",
  "kagotate-lottie",
  "./lottie/kagotate.json"
);


/* =========================
   03 煮熟
========================= */

setupScrollAnimation(
  ".nijuku",
  "shajuku-lottie",
  "./lottie/shajuku.json"
);



/* =========================
   06・07 削り / カビ付け
========================= */

setupScrollAnimation(
  ".kezuri-kabitsuke",
  "kezuri-lottie",
  "./lottie/kezuri.json"
);


/* =========================
   08 鰹節を削る
========================= */

setupScrollAnimation(
  ".katsu-shaving",
  "katsuobushi-lottie",
  "./lottie/katsuobushi.json"
);


/* =========================
   アニメーション更新
========================= */

function updateAnimation(containerId) {

  const item = animations[containerId];

  if (!item || !item.ready) return;

  const progress = getScrollProgress(item.section);

  const totalFrames = item.animation.totalFrames;

  const frame = progress * (totalFrames - 1);

  item.animation.goToAndStop(frame, true);
}


/* =========================
   文章の切り替え
========================= */

function updateStageText(sectionSelector) {

  const section = document.querySelector(sectionSelector);

  if (!section) return;

  const texts = section.querySelectorAll(".stage-text");

  if (!texts.length) return;

  const progress = getScrollProgress(section);

  let stageIndex;

  if (progress < 1 / 3) {
    stageIndex = 0;
  } else if (progress < 2 / 3) {
    stageIndex = 1;
  } else {
    stageIndex = 2;
  }

  texts.forEach((text, index) => {

    text.classList.toggle(
      "active",
      index === stageIndex
    );

  });
}


/* =========================
   全体更新
========================= */

let ticking = false;

function updateAll() {

  Object.keys(animations).forEach((containerId) => {
    updateAnimation(containerId);
  });

  updateStageText(".kezuri");
  updateStageText(".kabitsuke");

  ticking = false;
}


/* =========================
   スクロールイベント
========================= */

window.addEventListener("scroll", () => {

  if (!ticking) {
    window.requestAnimationFrame(updateAll);
    ticking = true;
  }

});


/* =========================
   画面サイズ変更
========================= */

window.addEventListener("resize", updateAll);

/* =========================
   GSAP：スクロール時のふんわり表示
========================= */

if (typeof gsap !== "undefined") {

  gsap.registerPlugin(ScrollTrigger);

  // 動きを減らす設定がある場合はアニメーションを省略
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (!reduceMotion) {

    gsap.utils.toArray(".reveal").forEach((element) => {

      gsap.fromTo(
        element,
        {
          opacity: 0,
          y: 30
        },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: element,
            start: "top 85%",
            once: true
          }
        }
      );

    });

  } else {

    gsap.set(".reveal", {
      opacity: 1,
      y: 0
    });

  }

} else {

  console.error("GSAPが読み込まれていません");

}


/* =========================
   初期表示
========================= */

window.addEventListener("load", () => {
  updateAll();
});
