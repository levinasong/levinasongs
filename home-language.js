/* Korean copy for the homepage. English copy stays editable in index.html. */
const homeKoreanCopy = {
  about: '소개',
  work: '작업',
  collaborations: '협업',
  clubActivity: '동아리 활동',
  contact: '연락',
  portfolio: '디자인 포트폴리오',
  greeting: '안녕하세요, 레비나입니다!',
  introOne: '저는 디지털 아트에 깊은 관심을 가진 디자인 학생입니다. 이곳은 저의 놀이터입니다.',
  introTwo: '다양한 배경 덕분에 인도네시아어, 영어, 한국어를 유창하게 구사합니다!',
  introThree: '아래 프로젝트를 둘러보고 제목을 클릭하면 작업 과정을 볼 수 있습니다.',
  displayedWork: '작업 모음',
  personalProjects: '개인 프로젝트',
  motion3d: '3D 모션 그래픽',
  motionStudy: '모션 스터디',
  openingTitles: '오프닝 타이틀 시퀀스',
  experimentalMotion: '실험적 모션',
  kineticTypography: '키네틱 타이포그래피',
  advertisement: '광고',
  scrollHint: '옆으로 드래그하거나 스크롤해 둘러보세요.',
  heptagonExhibition: '2025 헵타곤 전시',
  summerCollab: '여름 협업 프로젝트',
  projectPink: '프로젝트: 핑크',
  relayVideo: '릴레이 비디오',
  ggaemName: '깸',
  somoimName: '소모임',
  motionGraphics: '모션 그래픽',
  typography: '타이포그래피',
  somoimDescription: '정해진 주제를 바탕으로 한 개인 타이포그래피 전시를 인터랙티브 웹사이트로 제작했습니다.',
  exploreProject: 'Levina’s Harvest',
  email: '이메일',
  instagram: '인스타그램',
  backToTop: '맨 위로'
};

const homeTextElements = Array.from(document.querySelectorAll('[data-home-text]'));
const homeEnglishCopy = Object.fromEntries(
  homeTextElements.map((element) => [element.dataset.homeText, element.textContent.trim()])
);
const homeLanguageButtons = document.querySelectorAll('[data-home-lang]');

function setHomeLanguage(language) {
  if (!['en', 'ko'].includes(language)) language = 'en';
  const copy = language === 'ko' ? homeKoreanCopy : homeEnglishCopy;
  document.documentElement.lang = language;

  homeTextElements.forEach((element) => {
    const translated = copy[element.dataset.homeText];
    if (translated) element.textContent = translated;
  });

  homeLanguageButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.homeLang === language));
  });

  updateHomepageSoundButton();

  try {
    localStorage.setItem('portfolio-language', language);
  } catch (_) {
    // The switch still works when browser storage is unavailable.
  }
}

homeLanguageButtons.forEach((button) => {
  button.addEventListener('click', () => setHomeLanguage(button.dataset.homeLang));
});

let savedHomeLanguage = 'en';
try {
  savedHomeLanguage = localStorage.getItem('portfolio-language') || 'en';
} catch (_) {
  // Use English when browser storage is unavailable.
}
setHomeLanguage(savedHomeLanguage);
