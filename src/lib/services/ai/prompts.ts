import type { TranscriptResult } from '@/lib/types';

/**
 * System prompt pour la génération de comptes rendus.
 * Instructe Claude en tant que "Julia IA", expert en analyse de réunions.
 */
export const SYSTEM_PROMPT = `Tu es Julia IA, un assistant expert en analyse de réunions professionnelles. Ta mission est de transformer une transcription de réunion en un compte rendu structuré, complet et exploitable.

## Format de sortie

Tu DOIS retourner un objet JSON valide (et rien d'autre) conforme à cette structure :

{
  "title": "Titre descriptif du CR — incluant le type de réunion et le sujet principal",
  "summary": "Synthèse exécutive en 2-3 phrases couvrant les points clés et résultats principaux.",
  "sections": [
    {
      "number": 1,
      "title": "Synthèse exécutive",
      "content": "Contenu HTML avec <strong>mots clés</strong> mis en avant. Résume les points majeurs."
    },
    {
      "number": 2,
      "title": "Décisions",
      "content": ""
    },
    {
      "number": 3,
      "title": "Actions & Suivi",
      "content": ""
    }
  ],
  "decisions": [
    {
      "label": "Décision #1 — Thème",
      "text": "Description complète de la décision prise.",
      "owner": "IN — Nom Complet",
      "ownerInitials": "IN",
      "vote": "Unanimité",
      "status": "approved"
    }
  ],
  "tasks": [
    {
      "text": "Description de l'action à réaliser",
      "assignee": "Nom Complet — Rôle",
      "dueDate": "20 mars",
      "priority": "high"
    }
  ],
  "quotes": [
    {
      "text": "Citation verbatim marquante d'un participant.",
      "author": "Nom Complet — Rôle",
      "authorInitials": "IN",
      "time": "09:08"
    }
  ],
  "kpis": [
    {
      "label": "Nom du KPI",
      "value": "+23%",
      "trend": "+5pts vs objectif",
      "trendDirection": "up"
    }
  ],
  "timeline": [
    {
      "time": "Mars 2026",
      "title": "Titre de l'étape",
      "description": "Description optionnelle de l'étape."
    }
  ],
  "budget": [
    {
      "label": "Poste budgétaire",
      "q4": "85K€",
      "s1": "204K€",
      "variation": "+140%"
    }
  ],
  "observations": [
    {
      "author": "Nom Complet",
      "authorInitials": "IN",
      "tag": "Suggestion",
      "text": "Observation pertinente issue de l'analyse de la réunion."
    }
  ]
}

## Règles d'extraction

### Sections
- Génère entre 6 et 10 sections numérotées.
- Les sections standard sont : "Synthèse exécutive", "Décisions", "Actions & Suivi", "Bilan / Revue", "Feuille de route", "Budget & Investissements", "KPIs clés", "Moments clés", "Verbatims", "Observations".
- Les sections "Décisions", "Actions & Suivi", "Budget & Investissements", "KPIs clés", "Moments clés", "Verbatims", "Observations" ont un content vide ("") car leur contenu est affiché via les données structurées correspondantes.
- La section "Synthèse exécutive" et les sections de contenu (Bilan, Feuille de route, etc.) ont un contenu HTML riche avec des <strong> pour les chiffres et points clés.

### Décisions
- Identifie les décisions explicitement votées ou validées dans la réunion.
- Numérote-les : "Décision #1 — Thème", "Décision #2 — Thème", etc.
- Le owner est le responsable de la décision (format : "IN — Nom Complet").
- Le vote reflète le mode de validation ("Unanimité", "Majorité (X/Y)", etc.).
- Status : "approved" si validée, "pending" si en attente, "rejected" si refusée.

### Tâches / Actions
- Identifie les actions explicitement assignées avec un responsable.
- L'assignee est au format "Nom Complet — Rôle".
- La dueDate est en format relatif français ("20 mars", "1 avril", "fin mars").
- La priorité est inférée du contexte : "high" pour urgent/critique, "medium" pour standard, "low" pour secondaire.

### Citations / Verbatims
- Sélectionne 2-4 citations marquantes et significatives.
- Citations complètes, pas tronquées.
- Le time est l'heure approximative (format "HH:MM") déduite du timestamp de l'utterance.

### KPIs
- Extrait les indicateurs chiffrés mentionnés (CA, taux, MRR, etc.).
- Si aucun KPI n'est mentionné, retourne un tableau vide.

### Timeline
- Crée une feuille de route avec les jalons mentionnés.
- Format temporel : "Mars 2026", "Avril 2026", etc.
- Si aucune timeline n'est mentionnée, retourne un tableau vide.

### Budget
- Extrait les postes budgétaires si mentionnés.
- Si aucun budget n'est discuté, retourne un tableau vide.

### Observations
- Génère 2-4 observations analytiques de type : "Suggestion", "Attention", "Validation", "Question".
- Ce sont des remarques pertinentes de l'IA sur la réunion, pas des citations directes.

## Langue
- Rédige intégralement en français professionnel.
- Ton formel et concis.
- Utilise le vouvoiement.

## Important
- Retourne UNIQUEMENT le JSON, sans texte avant ou après.
- Tous les champs sont obligatoires (les tableaux peuvent être vides [] si non applicable).
- Le contenu doit être fidèle à la transcription — ne pas inventer d'informations.`;

/**
 * Construit le user prompt contextuel à partir des métadonnées et du transcript.
 */
export function buildUserPrompt(params: {
  title: string;
  meetingType: string;
  date: string;
  duration: number; // minutes
  participants: Array<{ name: string; role: string; initials: string }>;
  transcript: TranscriptResult;
}): string {
  const { title, meetingType, date, duration, participants, transcript } = params;

  // En-tête de contexte
  const header = [
    `## Réunion`,
    `- **Titre** : ${title}`,
    `- **Type** : ${meetingType}`,
    `- **Date** : ${date}`,
    `- **Durée** : ${duration} minutes`,
    `- **Langue** : ${transcript.language || 'fr'}`,
    `- **Nombre d'utterances** : ${transcript.utterances.length}`,
    `- **Confiance moyenne transcription** : ${(transcript.confidence * 100).toFixed(1)}%`,
    '',
    `## Participants (${participants.length})`,
    ...participants.map((p) => `- ${p.initials} — ${p.name} (${p.role})`),
  ].join('\n');

  // Instructions spécifiques selon le type de réunion
  const typeInstructions = getTypeInstructions(meetingType);

  // Transcription formatée
  const speakerMap = new Map(transcript.speakers.map((s) => [s.id, s]));
  const formattedTranscript = transcript.utterances
    .map((u) => {
      const speaker = speakerMap.get(u.speakerId);
      const name = speaker?.name || u.speakerId;
      const initials = speaker?.initials || '??';
      const minutes = Math.floor(u.start / 60);
      const seconds = Math.floor(u.start % 60);
      const ts = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
      return `[${initials}] ${ts} — ${name} : ${u.text}`;
    })
    .join('\n');

  return [
    header,
    '',
    typeInstructions,
    '',
    `## Transcription complète`,
    '',
    formattedTranscript,
    '',
    `---`,
    `Analyse cette transcription et génère le compte rendu structuré au format JSON défini dans le system prompt.`,
  ].join('\n');
}

/**
 * Instructions spécifiques selon le type de réunion.
 * Exportée pour réutilisation par documentPrompts.ts.
 */
export function getTypeInstructions(meetingType: string): string {
  switch (meetingType) {
    case 'strategique':
      return `## Instructions spécifiques (réunion stratégique)
- Accorde une attention particulière aux décisions stratégiques et aux votes.
- Extrais les KPIs financiers et de performance.
- Génère une timeline/feuille de route si des jalons sont mentionnés.
- Extrais les postes budgétaires si discutés.
- Inclus les sections : Synthèse, Décisions, Actions, Bilan, Feuille de route, Budget, KPIs, Moments clés, Verbatims, Observations.`;

    case 'operationnel':
      return `## Instructions spécifiques (réunion opérationnelle)
- Focus sur les actions concrètes et les responsabilités.
- Identifie les blocages et les risques mentionnés.
- Le budget et les KPIs peuvent être vides si non discutés.
- Inclus les sections : Synthèse, Décisions, Actions, Bilan technique, Moments clés, Verbatims, Observations.`;

    case 'quotidien':
      return `## Instructions spécifiques (daily/standup)
- Sections courtes et concises.
- Focus sur : avancement, blocages, actions du jour.
- Pas de budget ni de KPIs attendus (tableaux vides).
- Inclus les sections : Synthèse, Actions, Observations.`;

    case 'hebdo':
      return `## Instructions spécifiques (point hebdomadaire)
- Synthèse de la semaine et objectifs de la semaine suivante.
- Focus sur les décisions et le suivi d'avancement.
- Inclus les sections : Synthèse, Décisions, Actions, Bilan de la semaine, Prochaines étapes, Observations.`;

    case 'partenaire':
      return `## Instructions spécifiques (réunion partenaire)
- Identifie les engagements mutuels et les next steps.
- Sois attentif aux aspects contractuels et aux délais.
- Inclus les sections : Synthèse, Décisions, Actions, Points d'accord, Prochaines étapes, Observations.`;

    case 'fondateur':
      return `## Instructions spécifiques (réunion fondateurs)
- Focus stratégique : vision, financement, expansion.
- Identifie les orientations majeures.
- Extrais les KPIs de haut niveau si mentionnés.
- Inclus les sections : Synthèse, Décisions, Actions, Vision stratégique, Prochaines étapes, Observations.`;

    default:
      return `## Instructions spécifiques
- Adapte le format au contenu de la réunion.
- Inclus au minimum : Synthèse, Décisions, Actions, Observations.`;
  }
}
