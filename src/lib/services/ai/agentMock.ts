import type { AgentChatResponse, AgentReportContext } from './agentTypes';

/**
 * Génère une réponse mock de l'agent basée sur des mots-clés.
 * Utilisé quand ANTHROPIC_API_KEY n'est pas défini.
 */
export function generateMockAgentResponse(
  message: string,
  context?: AgentReportContext,
): AgentChatResponse {
  const lower = message.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // ── Décisions ──────────────────────────────────────
  if (matches(lower, ['decision', 'decide', 'vote', 'valide', 'approuve'])) {
    if (context && context.decisions.length > 0) {
      return {
        content: `J'ai identifié **${context.decisions.length} décision(s)** dans ce compte rendu :`,
        cards: [{
          title: `Décisions — ${context.title}`,
          color: 'var(--green-bg)',
          borderColor: 'var(--green)',
          items: context.decisions.map((d, i) =>
            `${i + 1}. ${d.label || d.text} — ${d.owner} (${d.status})`,
          ),
        }],
        suggestions: [
          'Détail de chaque décision',
          'Quelles tâches en découlent ?',
          'Résume la réunion',
        ],
      };
    }
    return noContextResponse('décisions');
  }

  // ── Tâches / Actions / Responsable ──────────────────
  if (matches(lower, ['tache', 'action', 'responsable', 'assigne', 'echeance', 'priorite', 'retard'])) {
    if (context && context.tasks.length > 0) {
      const highPriority = context.tasks.filter((t) => t.priority === 'high');
      const cards = [];

      if (highPriority.length > 0) {
        cards.push({
          title: `Tâches prioritaires (${highPriority.length})`,
          color: 'var(--red-bg)',
          borderColor: 'var(--red)',
          items: highPriority.map((t) =>
            `${t.text} — ${t.assignee} — Échéance : ${t.dueDate}`,
          ),
        });
      }

      cards.push({
        title: `Toutes les tâches (${context.tasks.length})`,
        color: 'var(--orange-bg)',
        borderColor: 'var(--orange)',
        items: context.tasks.map((t, i) =>
          `${i + 1}. ${t.text} — ${t.assignee} (${t.priority})`,
        ),
      });

      return {
        content: `Il y a **${context.tasks.length} tâche(s)** assignées, dont **${highPriority.length}** en priorité haute :`,
        cards,
        suggestions: [
          'Quelles décisions associées ?',
          'Qui a le plus de tâches ?',
          'Résume les points clés',
        ],
      };
    }
    return noContextResponse('tâches');
  }

  // ── Résumé / Points importants ──────────────────────
  if (matches(lower, ['resume', 'important', 'synthese', 'essentiel', 'bilan', 'principal'])) {
    if (context) {
      const summaryItems = [];
      if (context.decisions.length > 0) summaryItems.push(`${context.decisions.length} décision(s) prise(s)`);
      if (context.tasks.length > 0) summaryItems.push(`${context.tasks.length} action(s) assignée(s)`);
      if (context.participants.length > 0) summaryItems.push(`${context.participants.length} participant(s)`);
      if (context.kpis.length > 0) summaryItems.push(`${context.kpis.length} KPI(s) présentés`);

      const cards = [{
        title: `Résumé — ${context.title}`,
        color: 'var(--accent-glow)',
        borderColor: 'var(--accent)',
        items: summaryItems,
      }];

      if (context.sections.length > 0) {
        cards.push({
          title: `Sections du CR (${context.sections.length})`,
          color: 'var(--blue-bg)',
          borderColor: 'var(--blue)',
          items: context.sections.map((s) => s.title),
        });
      }

      return {
        content: context.summary
          ? `Voici le résumé du compte rendu "${context.title}" :\n\n${context.summary}`
          : `Voici un aperçu du compte rendu "${context.title}" (${context.type}, ${context.duration} min) :`,
        cards,
        suggestions: [
          'Détail des décisions',
          'Qui est responsable de quoi ?',
          'KPIs et chiffres clés',
        ],
      };
    }
    return noContextResponse('résumé');
  }

  // ── Budget / KPIs / Chiffres ────────────────────────
  if (matches(lower, ['budget', 'kpi', 'chiffre', 'indicateur', 'croissance', 'ca', 'revenue'])) {
    if (context && context.kpis.length > 0) {
      return {
        content: `Voici les **${context.kpis.length} indicateur(s) clé(s)** présentés lors de cette réunion :`,
        cards: [{
          title: 'KPIs / Indicateurs',
          color: 'var(--blue-bg)',
          borderColor: 'var(--blue)',
          items: context.kpis.map((k) => {
            const trend = k.trend ? ` (${k.trend})` : '';
            return `${k.label} : ${k.value}${trend}`;
          }),
        }],
        suggestions: [
          'Détail du budget',
          'Quelles décisions financières ?',
          'Résumé de la réunion',
        ],
      };
    }
    return noContextResponse('KPIs');
  }

  // ── Citations / Verbatims ───────────────────────────
  if (matches(lower, ['dit', 'citation', 'verbatim', 'parole', 'declare', 'mentionne'])) {
    if (context && context.quotes.length > 0) {
      return {
        content: `J'ai relevé **${context.quotes.length} citation(s) marquante(s)** :`,
        cards: context.quotes.map((q) => ({
          title: `${q.author} (${q.time})`,
          color: 'var(--purple-bg)',
          borderColor: 'var(--purple)',
          items: [`"${q.text}"`],
        })),
        suggestions: [
          'Qui a le plus parlé ?',
          'Résumé des interventions',
          'Quelles décisions ?',
        ],
      };
    }
    return noContextResponse('citations');
  }

  // ── Participants ────────────────────────────────────
  if (matches(lower, ['participant', 'present', 'equipe', 'membre', 'qui etait'])) {
    if (context && context.participants.length > 0) {
      return {
        content: `**${context.participants.length} participant(s)** étaient présents à cette réunion :`,
        cards: [{
          title: 'Participants',
          color: 'var(--accent-glow)',
          borderColor: 'var(--accent)',
          items: context.participants.map((p) => `${p.name} — ${p.role}`),
        }],
        suggestions: [
          'Qui a quelles tâches ?',
          'Citations des participants',
          'Décisions par personne',
        ],
      };
    }
    return noContextResponse('participants');
  }

  // ── Timeline / Chronologie ──────────────────────────
  if (matches(lower, ['timeline', 'chronologie', 'deroulement', 'agenda', 'ordre du jour'])) {
    if (context && context.timeline.length > 0) {
      return {
        content: `Voici le **déroulement chronologique** de la réunion :`,
        cards: [{
          title: 'Chronologie',
          color: 'var(--blue-bg)',
          borderColor: 'var(--blue)',
          items: context.timeline.map((t) => {
            const desc = t.description ? ` — ${t.description}` : '';
            return `${t.time} : ${t.title}${desc}`;
          }),
        }],
        suggestions: [
          'Résumé des points abordés',
          'Quelles décisions ?',
          'Observations des participants',
        ],
      };
    }
    return noContextResponse('chronologie');
  }

  // ── Observations ────────────────────────────────────
  if (matches(lower, ['observation', 'remarque', 'attention', 'suggestion', 'sensible', 'contradiction'])) {
    if (context && context.observations.length > 0) {
      return {
        content: `Voici les **${context.observations.length} observation(s)** relevées :`,
        cards: context.observations.map((o) => ({
          title: `[${o.tag}] ${o.author}`,
          color: o.tag === 'Attention' ? 'var(--orange-bg)' : o.tag === 'Validation' ? 'var(--green-bg)' : 'var(--blue-bg)',
          borderColor: o.tag === 'Attention' ? 'var(--orange)' : o.tag === 'Validation' ? 'var(--green)' : 'var(--blue)',
          items: [o.text],
        })),
        suggestions: [
          'Points d\'attention détaillés',
          'Décisions associées',
          'Résumé global',
        ],
      };
    }
    return noContextResponse('observations');
  }

  // ── Default: réponse générale ───────────────────────
  if (context) {
    return {
      content: `Je suis Julia, votre assistant pour le compte rendu "${context.title}". Je peux vous aider à explorer les décisions, tâches, KPIs, citations et bien plus. Que souhaitez-vous savoir ?`,
      suggestions: [
        'Résume-moi le CR',
        'Quelles sont les décisions ?',
        'Quelles tâches sont prioritaires ?',
      ],
    };
  }

  return {
    content: 'Bonjour ! Je suis Julia, votre assistant IA. Pour exploiter pleinement mes capacités, ouvrez un compte rendu de réunion. Je pourrai alors répondre à vos questions sur les décisions, tâches, participants et bien plus.',
    suggestions: [
      'Voir le dashboard',
      'Qu\'est-ce que Julia peut faire ?',
    ],
  };
}

// ─── Helpers ─────────────────────────────────────────────

/** Vérifie si le message contient l'un des mots-clés */
function matches(normalizedMessage: string, keywords: string[]): boolean {
  return keywords.some((kw) => normalizedMessage.includes(kw));
}

/** Réponse quand aucun contexte report n'est chargé */
function noContextResponse(topic: string): AgentChatResponse {
  return {
    content: `Pour afficher les ${topic}, veuillez d'abord ouvrir un compte rendu. Naviguez vers un CR depuis le dashboard, puis réessayez votre question.`,
    suggestions: [
      'Voir le dashboard',
      'Comment ouvrir un CR ?',
    ],
  };
}
