'use client';

import { useState } from 'react';
import type { CrObservation } from '@/lib/types';
import { TAG_COLORS } from '@/lib/constants/cr';
import { CloseIcon } from '@/icons';
import styles from './ObservationsFeed.module.css';

const TAGS = ['Suggestion', 'Attention', 'Validation', 'Question'];
const TAG_COLOR_MAP: Record<string, string> = {
  Suggestion: 'blue',
  Attention: 'orange',
  Validation: 'green',
  Question: 'purple',
};

interface Props {
  observations: CrObservation[];
  reportId?: string;
  onObservationAdded?: (obs: CrObservation) => void;
  onObservationDeleted?: (obsId: string) => void;
}

export function ObservationsFeed({ observations, reportId, onObservationAdded, onObservationDeleted }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [text, setText] = useState('');
  const [tag, setTag] = useState('Suggestion');
  const [saving, setSaving] = useState(false);

  const handleAdd = async () => {
    if (!text.trim() || !reportId) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/reports/${reportId}/observations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim(), tag }),
      });
      if (res.ok) {
        const data = await res.json();
        onObservationAdded?.(data.observation);
        setText('');
        setTag('Suggestion');
        setShowForm(false);
      }
    } catch (err) {
      console.error('Add observation error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (obsId: string) => {
    if (!reportId) return;
    try {
      const res = await fetch(`/api/reports/${reportId}/observations?obsId=${obsId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        onObservationDeleted?.(obsId);
      }
    } catch (err) {
      console.error('Delete observation error:', err);
    }
  };

  return (
    <div className={styles.feed}>
      {observations.map((obs) => {
        const tagStyle = TAG_COLORS[obs.tagColor] || TAG_COLORS.blue;
        return (
          <div key={obs.id} className={styles.item}>
            <div className={styles.avatar} style={{ background: obs.authorColor }}>
              {obs.authorInitials}
            </div>
            <div className={styles.content}>
              <div className={styles.header}>
                <span className={styles.name}>{obs.author}</span>
                <span className={styles.time}>{obs.time}</span>
                <span className={styles.tag} style={{ background: tagStyle.bg, color: tagStyle.text }}>
                  {obs.tag}
                </span>
                {reportId && (
                  <button className={styles.deleteBtn} onClick={() => handleDelete(obs.id)} title="Supprimer">
                    <CloseIcon size={12} />
                  </button>
                )}
              </div>
              <div className={styles.text}>{obs.text}</div>
            </div>
          </div>
        );
      })}

      {/* Empty state */}
      {observations.length === 0 && !showForm && (
        <div className={styles.empty}>Aucune observation pour le moment.</div>
      )}

      {/* Add observation button */}
      {reportId && !showForm && (
        <button className={styles.addBtn} onClick={() => setShowForm(true)}>
          + Ajouter une observation
        </button>
      )}

      {/* Add observation form */}
      {showForm && (
        <div className={styles.form}>
          <div className={styles.formTags}>
            {TAGS.map((t) => {
              const colorKey = TAG_COLOR_MAP[t] || 'blue';
              const ts = TAG_COLORS[colorKey];
              return (
                <button
                  key={t}
                  className={styles.formTag}
                  style={{
                    background: tag === t ? ts.bg : 'transparent',
                    color: tag === t ? ts.text : 'var(--text-muted)',
                    border: `1px solid ${tag === t ? ts.text : 'var(--border)'}`,
                  }}
                  onClick={() => setTag(t)}
                >
                  {t}
                </button>
              );
            })}
          </div>
          <textarea
            className={styles.formInput}
            placeholder="Votre observation..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
          />
          <div className={styles.formActions}>
            <button className={styles.cancelBtn} onClick={() => { setShowForm(false); setText(''); }}>
              Annuler
            </button>
            <button className={styles.saveBtn} onClick={handleAdd} disabled={saving || !text.trim()}>
              {saving ? 'Enregistrement...' : 'Ajouter'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
