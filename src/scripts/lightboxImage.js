const gallery = document.querySelector(".gallery-container");
const lightbox = document.querySelector(".lightbox");

if (gallery instanceof HTMLElement && lightbox instanceof HTMLDialogElement) {
  const images = Array.from(gallery.querySelectorAll(".lightbox-image"));
  const viewerImage = lightbox.querySelector(".fullscreen-image");
  const counter = lightbox.querySelector(".lightbox-counter");
  const closeButton = lightbox.querySelector(".close-modal-button");
  const previousButton = lightbox.querySelector(".lightbox-previous");
  const nextButton = lightbox.querySelector(".lightbox-next");
  const returnToTopButton = document.querySelector(".return-to-top");
  let currentIndex = 0;
  let touchStart;

  if (
    viewerImage instanceof HTMLImageElement &&
    counter instanceof HTMLElement &&
    closeButton instanceof HTMLButtonElement &&
    previousButton instanceof HTMLButtonElement &&
    nextButton instanceof HTMLButtonElement
  ) {
    const showImage = (index) => {
      currentIndex = (index + images.length) % images.length;
      const image = images[currentIndex];

      if (!(image instanceof HTMLImageElement)) return;

      viewerImage.src = image.currentSrc || image.src;
      viewerImage.alt = image.alt;
      counter.textContent = `${currentIndex + 1} / ${images.length}`;
    };

    const stepImage = (direction) => showImage(currentIndex + direction);

    gallery.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const image = target.closest("img.lightbox-image");
      if (!(image instanceof HTMLImageElement)) return;

      const index = images.indexOf(image);
      if (index < 0) return;

      showImage(index);
      lightbox.showModal();
      document.body.classList.add("no-scroll");
      returnToTopButton?.classList.add("hidden");
      closeButton.focus();
    });

    closeButton.addEventListener("click", () => lightbox.close());
    previousButton.addEventListener("click", () => stepImage(-1));
    nextButton.addEventListener("click", () => stepImage(1));

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener("close", () => {
      document.body.classList.remove("no-scroll");
      returnToTopButton?.classList.remove("hidden");
    });

    document.addEventListener("keydown", (event) => {
      if (!lightbox.open) return;
      if (event.key === "Escape") {
        event.preventDefault();
        lightbox.close();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepImage(-1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        stepImage(1);
      }
    });

    viewerImage.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch") touchStart = [event.clientX, event.clientY];
    });

    viewerImage.addEventListener("pointerup", (event) => {
      if (!touchStart || event.pointerType !== "touch") return;

      const [startX, startY] = touchStart;
      const deltaX = event.clientX - startX;
      const deltaY = event.clientY - startY;
      touchStart = undefined;

      if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
        stepImage(deltaX < 0 ? 1 : -1);
      }
    });

    viewerImage.addEventListener("pointercancel", () => {
      touchStart = undefined;
    });
  }
}
