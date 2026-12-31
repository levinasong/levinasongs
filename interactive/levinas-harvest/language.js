/* The artwork stays the same; this switches its instructions and fruit facts. */
window.interactiveEnglishFruitSubtitles = {
  banana: 'As a banana ripens, its peel changes from green to yellow and brown, showing the passage of time on its surface.',
  lemon: 'Tiny oil glands in a lemon peel hold its fresh scent. Rubbing or twisting the peel releases the aroma.',
  strawberry: 'The tiny dots on a strawberry are each individual fruits, so its real fruits are visible on the outside.',
  pear: 'A pear’s thin skin protects its soft, juicy flesh, but it also shows small bumps and bruises easily.',
  grapes: 'Color pigments are concentrated in a grape’s thin skin, shaping the fruit’s appearance and character.',
  orange: 'An orange peel makes the fruit’s first impression with its bright color and fragrant oil glands, though its color does not always show how ripe it is inside.',
  watermelon: 'A watermelon’s thick, firm rind protects its heavy, juicy flesh and helps it keep its shape.',
  cherry: 'A cherry’s bright skin shows how ripe it is, but the surface is so thin that it can split or bruise easily.',
  mango: 'Mango skins vary by variety. Even a red mango may not be ripe, so its appearance alone cannot reveal what is inside.'
};

const interactiveLanguageButtons = document.querySelectorAll('[data-interactive-lang]');
const interactiveTitleHint = document.querySelector('.hintTitle');
const interactiveBackgroundHint = document.querySelector('.hintBackground');
const interactiveSpaceHint = document.querySelector('.hintSpace');
const interactiveIntroduction = document.getElementById('introductionText');
const interactiveOriginalCopy = {
  titleHint: interactiveTitleHint.innerHTML,
  backgroundHint: interactiveBackgroundHint.innerHTML,
  spaceHint: interactiveSpaceHint.innerHTML,
  introduction: interactiveIntroduction.textContent
};

function setInteractiveLanguage(language) {
  if (!['en', 'ko'].includes(language)) language = 'ko';
  const english = language === 'en';
  document.documentElement.lang = language;

  interactiveTitleHint.textContent = english ? 'Have you clicked the title? ↗' : '제목 눌러봤어요? ↗';
  interactiveBackgroundHint.innerHTML = english ? 'Press <strong>B</strong>…?' : interactiveOriginalCopy.backgroundHint;
  interactiveSpaceHint.innerHTML = english ? 'Try the <strong>SPACE BAR</strong>!<br>Feeling dizzy...' : interactiveOriginalCopy.spaceHint;
  interactiveIntroduction.textContent = english
    ? 'Hello! I’m Levina, a fourth-year Communication Design student. What do you think of this interactive website?\n\nI’m also preparing my graduation exhibition, planned for early December. I would love your support!\n\nIf you would like to contact me personally, please send me a DM at @levinasong. Thank you!'
    : interactiveOriginalCopy.introduction;

  document.getElementById('titleButton').setAttribute('aria-label', english ? 'Read about the project' : '프로젝트 소개 보기');
  document.getElementById('fruitInfoClose').setAttribute('aria-label', english ? 'Close fruit information' : '과일 정보 닫기');
  document.getElementById('introductionClose').setAttribute('aria-label', english ? 'Close introduction' : '소개 닫기');

  if (selectedFruit) {
    fruitInfoSubtitle.textContent = english
      ? window.interactiveEnglishFruitSubtitles[selectedFruit.name]
      : selectedFruit.subtitle;
    fruitInfoImage.alt = english
      ? `${selectedFruit.name} information`
      : `${selectedFruit.name} 과일 정보`;
  }

  interactiveLanguageButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.interactiveLang === language));
  });

  try {
    localStorage.setItem('portfolio-language', language);
  } catch (_) {
    // The switch still works when browser storage is unavailable.
  }
}

interactiveLanguageButtons.forEach((button) => {
  button.addEventListener('click', () => setInteractiveLanguage(button.dataset.interactiveLang));
});

let savedInteractiveLanguage = 'ko';
try {
  savedInteractiveLanguage = localStorage.getItem('portfolio-language') || 'ko';
} catch (_) {
  // Preserve the original Korean version when browser storage is unavailable.
}
setInteractiveLanguage(savedInteractiveLanguage);
