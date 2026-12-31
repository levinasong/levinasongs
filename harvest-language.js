/* Text shown on the Levina’s Harvest case study in each language. */
const harvestCopy = {
  en: {
    home: 'Home',
    about: 'About',
    work: 'Work',
    collaborations: 'Collaborations',
    contact: 'Contact',
    launch: 'Launch interactive project ↗',
    category: 'Interactive lettering · Exhibition',
    intro: '“Levina’s Harvest” is an interactive lettering project that uses the shape of each fruit as a frame. The name of each fruit is designed to fit within its silhouette, which means every fruit ends up with a different lettering style and form.',
    skin: 'I reinterpreted the fruit’s skin as a frame, since it is the outermost layer of the fruit. Based on this idea, clicking on a fruit reveals a fun fact about it! Each fruit also has its own background music fitting for its unique characteristics and vibe.',
    websitePreview: 'Website preview',
    features: 'To make the website even more interactive, I added several keyboard features. Pressing B changes the background color, while the space bar activates a whirlpool effect. A hidden feature, the M button can be used to mute/unmute the music. The title can also be clicked to reveal more info!',
    musicCredit: 'All music used in this project is courtesy of Pixabay.',
    visuals: 'Visuals',
    mainPoster: 'Main poster',
    subPoster: 'Sub poster',
    fruitDesigns: 'Fruit designs',
    fruitInfo: 'Fruit info designs',
    exhibition: 'Exhibition',
    archive: 'SOMOIM archive',
    instagram: 'View Levina’s Harvest on Instagram',
    email: 'Email'
  },
  ko: {
    home: '홈',
    about: '소개',
    work: '작업',
    collaborations: '협업',
    contact: '연락',
    launch: '인터랙티브 프로젝트 열기 ↗',
    category: '인터랙티브 레터링 · 전시',
    intro: '“Levina’s Harvest”는 과일의 형태를 프레임으로 활용한 인터랙티브 레터링 프로젝트입니다. 각 과일의 이름을 실루엣 안에 맞춰 디자인해 과일마다 서로 다른 글자 스타일과 형태가 만들어졌습니다.',
    skin: '과일의 가장 바깥층인 껍질을 하나의 프레임으로 재해석했습니다. 이 아이디어를 바탕으로 과일을 클릭하면 과일에 관한 재미있는 정보를 볼 수 있습니다! 각 과일의 특징과 분위기에 어울리는 배경 음악도 넣었습니다.',
    websitePreview: '웹사이트 미리보기',
    features: '웹사이트를 더 인터랙티브하게 만들기 위해 키보드 기능도 추가했습니다. B를 누르면 배경색이 바뀌고, 스페이스바를 누르면 소용돌이 효과가 나타납니다. 숨겨진 기능인 M 키로 음악을 켜거나 끌 수도 있습니다. 제목을 클릭하면 더 많은 정보를 볼 수 있습니다!',
    musicCredit: '프로젝트에 사용된 모든 음악은 Pixabay에서 제공받았습니다.',
    visuals: '비주얼',
    mainPoster: '메인 포스터',
    subPoster: '서브 포스터',
    fruitDesigns: '과일 디자인',
    fruitInfo: '과일 정보 디자인',
    exhibition: '전시',
    archive: 'SOMOIM 아카이브',
    instagram: '인스타그램에서 Levina’s Harvest 보기',
    email: '이메일'
  }
};

const harvestLanguageButtons = document.querySelectorAll('[data-harvest-lang]');

function setHarvestLanguage(language) {
  const copy = harvestCopy[language];
  if (!copy) return;

  document.documentElement.lang = language;
  document.querySelectorAll('[data-harvest-text]').forEach((element) => {
    const key = element.dataset.harvestText;
    if (copy[key]) element.textContent = copy[key];
  });

  harvestLanguageButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.harvestLang === language));
  });

  try {
    localStorage.setItem('portfolio-language', language);
  } catch (_) {
    // The switch still works when browser storage is unavailable.
  }
}

harvestLanguageButtons.forEach((button) => {
  button.addEventListener('click', () => setHarvestLanguage(button.dataset.harvestLang));
});

let savedHarvestLanguage = 'en';
try {
  savedHarvestLanguage = localStorage.getItem('portfolio-language') || localStorage.getItem('harvest-language') || 'en';
} catch (_) {
  // Use English when browser storage is unavailable.
}
setHarvestLanguage(savedHarvestLanguage);
