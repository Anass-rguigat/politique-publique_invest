import styles from "./PublicEmptyState.module.css";

export default function PublicEmptyState({ title }) {
  return (
    <div className={styles.wrap} role="status">
      <p className={styles.title}>{title}</p>
    </div>
  );
}
