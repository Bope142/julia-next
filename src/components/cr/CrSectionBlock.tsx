import styles from './CrSectionBlock.module.css';

interface Props {
  id: string;
  number: number;
  title: string;
  children: React.ReactNode;
}

export function CrSectionBlock({ id, number, title, children }: Props) {
  return (
    <section className={styles.section} id={`section-${id}`}>
      <div className={styles.header}>
        <div className={styles.number}>{number}</div>
        <h2 className={styles.title}>{title}</h2>
      </div>
      {children}
    </section>
  );
}

export function CrText({ html }: { html: string }) {
  return <div className={styles.text} dangerouslySetInnerHTML={{ __html: html }} />;
}
