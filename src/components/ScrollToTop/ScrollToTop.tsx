import { useEffect, useState } from "react";
import { animateScroll } from "react-scroll";
import { cx } from "../../utils/cx";
import styles from "./ScrollToTop.module.css";

/** How far (px) the page must be scrolled before the button shows up. */
const SHOW_AFTER = 400;

/** Floating "go to top" button: appears after scrolling down; on click the page glides smoothly back to the top. */
export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > SHOW_AFTER);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollUp = () => {
    animateScroll.scrollToTop({
      // Longer pages get a bit more time, so the speed always feels the same
      duration: (distance: number) => Math.min(1000, Math.max(500, Math.abs(distance) * 0.2)),
      smooth: "easeInOutQuart",
    });
  };

  return (
    <button
      type="button"
      className={cx(styles.button, visible && styles.visible)}
      onClick={scrollUp}
      aria-label="Scroll to top"
      title="Scroll to top"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <svg viewBox="0 0 24 24" aria-hidden>
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
