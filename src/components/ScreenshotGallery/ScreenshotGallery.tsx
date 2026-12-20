import { useState } from "react";
import type { Image } from "../../types/lesson";
import { cx } from "../../utils/cx";
import styles from "./ScreenshotGallery.module.css";

/** One large screenshot with clickable thumbnails underneath. */
export function ScreenshotGallery({ images }: { images: Image[] }) {
  const [active, setActive] = useState(0);
  const image = images[active];
  if (!image) return null;

  return (
    <div className={styles.gallery}>
      <figure className={styles.main}>
        <div className={styles.browserBar} aria-hidden>
          <span />
          <span />
          <span />
          <div className={styles.address}>localhost:5173</div>
        </div>
        <img src={image.src} alt={image.alt} />
        {image.caption && <figcaption>{image.caption}</figcaption>}
      </figure>

      {images.length > 1 && (
        <div className={styles.thumbs} role="tablist" aria-label="Screenshots">
          {images.map((item, index) => (
            <button
              key={item.src}
              type="button"
              role="tab"
              aria-selected={index === active}
              className={cx(styles.thumb, index === active && styles.thumbActive)}
              onClick={() => setActive(index)}
            >
              <img src={item.src} alt="" />
              <span>{item.caption ?? item.alt}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
