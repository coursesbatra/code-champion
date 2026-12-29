import type { ServiceMapInfo } from "../../types/lesson";
import { cx } from "../../utils/cx";
import { Badge } from "../ui/Badge";
import styles from "./ServiceMap.module.css";

/** HLD of a project with several separately running apps: each app on its own server, all shown on one browser page. */
export function ServiceMap({ services, page }: ServiceMapInfo) {
  return (
    <div className={styles.map}>
      <ul className={styles.services}>
        {services.map((service) => (
          <li key={service.name} className={styles.column}>
            <div className={cx(styles.service, service.main && styles.main)}>
              <Badge>{service.role}</Badge>
              <h4 className={styles.name}>{service.name}</h4>
              <code className={styles.address}>{service.address}</code>
              <ul className={styles.items}>
                {service.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <p className={styles.sends}>
              <span aria-hidden="true">↓</span> {service.sends}
            </p>
          </li>
        ))}
      </ul>

      <div className={styles.page}>
        <p className={styles.pageTitle}>{page.title}</p>
        {page.parts.map((part) => (
          <div key={part.name} className={cx(styles.part, part.main && styles.main)}>
            <b>{part.name}</b>
            <span>{part.from}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
