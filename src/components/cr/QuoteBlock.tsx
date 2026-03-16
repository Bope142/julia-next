import type { CrQuote } from '@/lib/types';
import styles from './QuoteBlock.module.css';

export function QuoteBlock({ quote }: { quote: CrQuote }) {
  return (
    <div className={styles.block} style={{ borderLeftColor: quote.borderColor }}>
      <div className={styles.text}>{quote.text}</div>
      <div className={styles.author}>
        <span className={styles.avatar} style={{ background: quote.authorColor }}>
          {quote.authorInitials}
        </span>
        {quote.author} — {quote.time}
      </div>
    </div>
  );
}
