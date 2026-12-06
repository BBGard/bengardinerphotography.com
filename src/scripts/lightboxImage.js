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
  const fitButton = lightbox.querySelector(".lightbox-fit");
  const fillButton = lightbox.querySelector(".lightbox-fill");
  const returnToTopButton = document.querySelector(".return-to-top");
  let currentIndex = 0;
  let controlsTimer;
  let touchStart;

  if (
    fullscreenSurface instanceof HTMLElement &&
    viewerImage instanceof HTMLImageElement &&
    counter instanceof HTMLElement &&
    closeButton instanceof HTMLButtonElement &&
    previousButton instanceof HTMLButtonElement &&
    nextButton instanceof HTMLButtonElement &&
    fitButton instanceof HTMLButtonElement &&
    fillButton instanceof HTMLButtonElement
  ) {
    const setImageSizing = (mode) => {
      const fitImage = mode === "fit";
      lightbox.classList.remove("image-opening-fit");
      viewerImage.style.removeProperty("--lightbox-start-scale");
      lightbox.classList.toggle("image-fit", fitImage);
      fitButton.setAttribute("aria-pressed", String(fitImage));
      fillButton.setAttribute("aria-pressed", String(!fitImage));
    };

    const animateFillToFit = (image) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setImageSizing("fit");
        return;
      }

      const imageWidth = image.naturalWidth || image.width;
      const imageHeight = image.naturalHeight || image.height;
      const viewportWidth = fullscreenSurface.clientWidth;
      const viewportHeight = fullscreenSurface.clientHeight;
      const viewportRatio = viewportWidth / viewportHeight;
      const imageRatio = imageWidth / imageHeight;
      const coverScale = Math.max(
        imageRatio / viewportRatio,
        viewportRatio / imageRatio
      );
      const oppositeOrientations =
        (imageWidth > imageHeight) !== (viewportWidth > viewportHeight);
      const startScale = Math.min(coverScale, oppositeOrientations ? 1.05 : 1.16);

      setImageSizing("fit");
      viewerImage.style.setProperty("--lightbox-start-scale", String(startScale));
      lightbox.classList.add("image-opening-fit");
    };

    const showControls = () => {
      if (!lightbox.open) return;

      lightbox.classList.add("controls-visible");
      window.clearTimeout(controlsTimer);
      controlsTimer = window.setTimeout(
        () => lightbox.classList.remove("controls-visible"),
        3000
      );
    };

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
      return image;
    };

    const stepImage = (direction) => {
      const image = showImage(currentIndex + direction);
      if (image instanceof HTMLImageElement) animateFillToFit(image);
    };

    const enterFullscreen = async (image) => {
      if (
        document.fullscreenEnabled &&
        typeof fullscreenSurface.requestFullscreen === "function"
      ) {
        try {
          await fullscreenSurface.requestFullscreen();
        } catch (error) {
          console.error("Could not enter fullscreen image viewer.", error);
        }
      }

      if (!lightbox.open && document.fullscreenElement === fullscreenSurface) {
        try {
          await document.exitFullscreen();
        } catch (error) {
          console.error("Could not exit fullscreen image viewer.", error);
        }
      }

      if (lightbox.open) animateFillToFit(image);
    };

    const openImage = (image) => {
      const index = images.indexOf(image);
      if (index < 0) return;

      showImage(index);
      lightbox.showModal();
      showControls();
      void enterFullscreen(image);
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
    fitButton.addEventListener("click", () => {
      setImageSizing("fit");
      showControls();
    });
    fillButton.addEventListener("click", () => {
      setImageSizing("fill");
      showControls();
    });

    fullscreenSurface.addEventListener("pointermove", showControls);
    fullscreenSurface.addEventListener("pointerdown", showControls);

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener("close", () => {
      window.clearTimeout(controlsTimer);
      lightbox.classList.remove("controls-visible");
      lightbox.classList.remove("image-opening-fit");
      viewerImage.style.removeProperty("--lightbox-start-scale");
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
      showControls();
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

    viewerImage.addEventListener("animationend", (event) => {
      if (event.animationName !== "lightbox-fill-to-fit") return;

      lightbox.classList.remove("image-opening-fit");
      viewerImage.style.removeProperty("--lightbox-start-scale");
    });
  }
}
