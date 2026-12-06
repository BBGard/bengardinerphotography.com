const gallery = document.querySelector(".gallery-container");
const lightbox = document.querySelector(".lightbox");

if (gallery instanceof HTMLElement && lightbox instanceof HTMLDialogElement) {
  const images = Array.from(gallery.querySelectorAll(".lightbox-image"));
  const fullscreenSurface = lightbox.querySelector(".lightbox-fullscreen");
  const viewerImage = lightbox.querySelector(".fullscreen-image");
  const backgroundImage = lightbox.querySelector(".lightbox-background img");
  const counter = lightbox.querySelector(".lightbox-counter");
  const closeButton = lightbox.querySelector(".close-modal-button");
  const previousButton = lightbox.querySelector(".lightbox-previous");
  const nextButton = lightbox.querySelector(".lightbox-next");
  const returnToTopButton = document.querySelector(".return-to-top");
  let currentIndex = 0;
  let touchStart;

  if (
    fullscreenSurface instanceof HTMLElement &&
    viewerImage instanceof HTMLImageElement &&
    counter instanceof HTMLElement &&
    closeButton instanceof HTMLButtonElement &&
    previousButton instanceof HTMLButtonElement &&
    nextButton instanceof HTMLButtonElement
  ) {
    const showImage = (index) => {
      currentIndex = (index + images.length) % images.length;
      const image = images[currentIndex];

      if (
        !(image instanceof HTMLImageElement) ||
        !(backgroundImage instanceof HTMLImageElement)
      ) return;

      const imageSource = image.currentSrc || image.src;
      viewerImage.src = imageSource;
      viewerImage.alt = image.alt;
      backgroundImage.src = imageSource;
      counter.textContent = `${currentIndex + 1} / ${images.length}`;
    };

    const stepImage = (direction) => showImage(currentIndex + direction);

    const enterFullscreen = async () => {
      if (!document.fullscreenEnabled || typeof fullscreenSurface.requestFullscreen !== "function") {
        return;
      }

      try {
        await fullscreenSurface.requestFullscreen();
      } catch (error) {
        console.error("Could not enter fullscreen image viewer.", error);
        return;
      }

      if (!lightbox.open && document.fullscreenElement === fullscreenSurface) {
        try {
          await document.exitFullscreen();
        } catch (error) {
          console.error("Could not exit fullscreen image viewer.", error);
        }
      }
    };

    const openImage = (image) => {
      const index = images.indexOf(image);
      if (index < 0) return;

      showImage(index);
      lightbox.showModal();
      void enterFullscreen();
      document.body.classList.add("no-scroll");
      returnToTopButton?.classList.add("hidden");
      closeButton.focus();
    };

    gallery.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const image = target.closest("img.lightbox-image");
      if (!(image instanceof HTMLImageElement)) return;

      openImage(image);
    });

    gallery.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const target = event.target;
      if (!(target instanceof HTMLImageElement) || !target.matches(".lightbox-image")) return;

      event.preventDefault();
      openImage(target);
    });

    closeButton.addEventListener("click", () => lightbox.close());
    previousButton.addEventListener("click", () => stepImage(-1));
    nextButton.addEventListener("click", () => stepImage(1));

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener("close", () => {
      if (document.fullscreenElement === fullscreenSurface) {
        void document.exitFullscreen().catch((error) => {
          console.error("Could not exit fullscreen image viewer.", error);
        });
      }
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
