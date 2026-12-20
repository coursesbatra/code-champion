import styles from "./StandardLogo.module.css";

/** Shows a logo image, or an emoji when the standard has no logo. */
export function StandardLogo({ logo, name, size = 48 }: { logo: string; name: string; size?: number }) {
  if (logo.startsWith("http")) {
    return <img className={styles.image} src={logo} alt={`${name} logo`} width={size} height={size} />;
  }
  return (
    <span className={styles.emoji} style={{ fontSize: size * 0.8, width: size, height: size }} aria-hidden>
      {logo}
    </span>
  );
}
