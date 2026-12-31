// Keep GGAEM cards still until someone hovers over them.
const ggaemPreviewVideos = document.querySelectorAll('#collaborations .instagram-card video');

ggaemPreviewVideos.forEach((video) => {
  const card = video.closest('.instagram-card');
  if (!card) return;

  card.addEventListener('mouseenter', () => {
    video.play().catch(() => {});
  });

  card.addEventListener('mouseleave', () => {
    video.pause();
    video.currentTime = 0;
    video.load();
  });
});
