import { BackendStatus } from "@/components/BackendStatus/BackendStatus";

import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <p className={styles.label}>Coming soon</p>
      <h1>First Foods Planner</h1>
      <p className={styles.lead}>
        The new version of the planner is being built: 100 first foods, a calendar to tick them off, recipes and
        printable guides, now with an account so your progress follows you between devices.
      </p>
      <BackendStatus />
    </main>
  );
}
