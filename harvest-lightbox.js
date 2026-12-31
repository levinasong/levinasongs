/* Open project visuals and exhibition photos without leaving this page. */
const harvestLightbox = document.querySelector('.harvest-lightbox');

if (harvestLightbox) {
  const enlargedImage = harvestLightbox.querySelector('img');
  const caption = harvestLightbox.querySelector('.harvest-lightbox-caption');
  const closeButton = harvestLightbox.querySelector('.harvest-lightbox-close');

  document.querySelectorAll('.harvest-image-button').forEach((button) => {
    button.addEventListener('click', () => {
      const thumbnail = button.querySelector('img');
      const figureCaption = button.closest('figure').querySelector('figcaption');

      enlargedImage.src = thumbnail.currentSrc || thumbnail.src;
      enlargedImage.alt = thumbnail.alt;
      enlargedImage.classList.toggle('is-sub-poster', thumbnail.src.endsWith('/poster-still.png'));
      caption.textContent = figureCaption?.textContent || '';
      harvestLightbox.showModal();
    });
  });

  closeButton.addEventListener('click', () => harvestLightbox.close());

  harvestLightbox.addEventListener('click', (event) => {
    if (event.target === harvestLightbox) harvestLightbox.close();
  });
}
