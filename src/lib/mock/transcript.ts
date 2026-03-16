import type { TranscriptResult } from '@/lib/types';

/**
 * Transcript mock complet du CODIR (rec-001).
 * 4 speakers mappés aux participants : LM, SD, MA, CF.
 * ~20 utterances réalistes avec timestamps progressifs sur 2h14.
 */
export const MOCK_TRANSCRIPT_REC001: TranscriptResult = {
  speakers: [
    {
      id: 'speaker_0',
      name: 'Laurent Martin',
      initials: 'LM',
      color: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    },
    {
      id: 'speaker_1',
      name: 'Sophie Dubois',
      initials: 'SD',
      color: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
    },
    {
      id: 'speaker_2',
      name: 'Marc Antoine',
      initials: 'MA',
      color: 'linear-gradient(135deg, #22c55e, #14b8a6)',
    },
    {
      id: 'speaker_3',
      name: 'Claire Fontaine',
      initials: 'CF',
      color: 'linear-gradient(135deg, #f59e0b, #ef4444)',
    },
  ],
  utterances: [
    {
      id: 'utt-001',
      speakerId: 'speaker_0',
      text: "Bonjour à tous, merci d'être présents pour ce comité de direction. L'ordre du jour est chargé aujourd'hui : nous allons faire le bilan complet du T4 2025 et définir ensemble la feuille de route pour le premier semestre 2026.",
      start: 12.4,
      end: 28.7,
      confidence: 0.97,
    },
    {
      id: 'utt-002',
      speakerId: 'speaker_0',
      text: "Je propose qu'on commence par les résultats financiers. Sophie, tu veux bien nous présenter les chiffres clés du trimestre ?",
      start: 30.1,
      end: 38.2,
      confidence: 0.96,
    },
    {
      id: 'utt-003',
      speakerId: 'speaker_1',
      text: "Bien sûr Laurent. Les résultats du T4 sont très encourageants. Le chiffre d'affaires atteint 1,2 million d'euros, soit une progression de 23% par rapport au T3. Le taux de rétention client s'établit à 94%, ce qui est remarquable pour notre secteur.",
      start: 40.5,
      end: 62.3,
      confidence: 0.98,
    },
    {
      id: 'utt-004',
      speakerId: 'speaker_1',
      text: "Le MRR a progressé de 19% pour atteindre 2 047 euros. Ce qui est particulièrement positif, c'est que le coût d'acquisition client a baissé de 35% grâce à l'effet réseau et au bouche-à-oreille.",
      start: 63.8,
      end: 82.1,
      confidence: 0.95,
    },
    {
      id: 'utt-005',
      speakerId: 'speaker_0',
      text: "Excellent. Ces chiffres confirment qu'on a trouvé notre product-market fit. Le pipeline commercial n'a jamais été aussi solide. Marc, côté technique, où en sommes-nous sur la migration ?",
      start: 84.0,
      end: 98.5,
      confidence: 0.97,
    },
    {
      id: 'utt-006',
      speakerId: 'speaker_2',
      text: "La migration vers l'architecture microservices avance bien. On a déjà décomposé les modules Auth et Transcription. Le module CR Engine sera migré d'ici fin mars. L'infrastructure peut déjà supporter 10 fois le volume actuel.",
      start: 100.2,
      end: 120.8,
      confidence: 0.96,
    },
    {
      id: 'utt-007',
      speakerId: 'speaker_2',
      text: "Pour la v3.0, on a calé la beta privée au 1er mai avec 10 clients early-adopters, et le lancement officiel au 15 juin. L'équipe technique est confiante sur le planning.",
      start: 122.4,
      end: 138.6,
      confidence: 0.94,
    },
    {
      id: 'utt-008',
      speakerId: 'speaker_3',
      text: "Concernant le recrutement pour accompagner cette montée en charge, j'ai identifié 5 postes prioritaires : 2 développeurs backend, 2 ingénieurs ML et 1 DevOps. Les fiches de poste sont prêtes.",
      start: 141.0,
      end: 158.3,
      confidence: 0.97,
    },
    {
      id: 'utt-009',
      speakerId: 'speaker_0',
      text: "Très bien Claire. Est-ce qu'on peut ouvrir ces postes dès cette semaine ? Le calendrier est serré si on veut que les recrues soient opérationnelles pour le lancement.",
      start: 160.2,
      end: 172.5,
      confidence: 0.96,
    },
    {
      id: 'utt-010',
      speakerId: 'speaker_3',
      text: "Oui, on peut publier les offres dès lundi. J'ai déjà pré-sélectionné une dizaine de profils via notre réseau. Les premiers entretiens peuvent commencer la semaine prochaine.",
      start: 174.8,
      end: 189.2,
      confidence: 0.95,
    },
    {
      id: 'utt-011',
      speakerId: 'speaker_1',
      text: "Sur le volet commercial, je voudrais proposer une augmentation de 40% du budget marketing pour le Q2. C'est nécessaire pour accompagner le lancement de la v3.0 avec une campagne multi-canal.",
      start: 192.0,
      end: 210.4,
      confidence: 0.97,
    },
    {
      id: 'utt-012',
      speakerId: 'speaker_0',
      text: "40% d'augmentation, ça nous amène à combien en valeur absolue ?",
      start: 212.1,
      end: 217.3,
      confidence: 0.98,
    },
    {
      id: 'utt-013',
      speakerId: 'speaker_1',
      text: "On passerait de 60K à 85K pour le trimestre. C'est un investissement important mais les retours attendus sont significatifs, notamment avec le partenariat Orange Money qui ouvre un marché de 30 millions d'utilisateurs potentiels.",
      start: 218.8,
      end: 240.2,
      confidence: 0.96,
    },
    {
      id: 'utt-014',
      speakerId: 'speaker_2',
      text: "D'un point de vue technique, l'intégration Orange Money est réalisable. On a déjà l'API spec et notre architecture est prête pour ce type de partenariat.",
      start: 242.5,
      end: 256.1,
      confidence: 0.95,
    },
    {
      id: 'utt-015',
      speakerId: 'speaker_0',
      text: "Parfait. Je propose qu'on vote sur les décisions clés. Premièrement, le lancement v3.0 fixé au 15 juin avec beta privée dès le 1er mai. Qui est pour ?",
      start: 258.0,
      end: 272.4,
      confidence: 0.97,
    },
    {
      id: 'utt-016',
      speakerId: 'speaker_1',
      text: "Pour.",
      start: 273.8,
      end: 274.5,
      confidence: 0.99,
    },
    {
      id: 'utt-017',
      speakerId: 'speaker_2',
      text: "Pour. L'équipe est alignée sur ce calendrier.",
      start: 275.2,
      end: 278.4,
      confidence: 0.98,
    },
    {
      id: 'utt-018',
      speakerId: 'speaker_3',
      text: "Pour. Côté RH, on sera prêts à accompagner.",
      start: 279.1,
      end: 282.8,
      confidence: 0.97,
    },
    {
      id: 'utt-019',
      speakerId: 'speaker_0',
      text: "Unanimité. Deuxième décision : ouverture des 5 postes techniques avant fin mars. Même vote ?",
      start: 284.0,
      end: 292.6,
      confidence: 0.96,
    },
    {
      id: 'utt-020',
      speakerId: 'speaker_2',
      text: "Absolument pour. C'est critique pour le delivery.",
      start: 294.0,
      end: 297.8,
      confidence: 0.97,
    },
    {
      id: 'utt-021',
      speakerId: 'speaker_0',
      text: "Validé à l'unanimité également. Dernier point, le budget total S1 2026 à 340K euros, réparti R&D 60%, Marketing 25%, Ops 15%. Sophie, tu valides cette répartition ?",
      start: 300.0,
      end: 318.5,
      confidence: 0.96,
    },
    {
      id: 'utt-022',
      speakerId: 'speaker_1',
      text: "Oui, c'est cohérent avec nos projections. Les marges s'améliorent structurellement, on a la capacité financière pour cet investissement.",
      start: 320.2,
      end: 332.8,
      confidence: 0.95,
    },
    {
      id: 'utt-023',
      speakerId: 'speaker_0',
      text: "Parfait, je considère le budget validé. Merci à tous pour ce CODIR très productif. On se retrouve le mois prochain pour le suivi. Bonne journée.",
      start: 335.0,
      end: 348.7,
      confidence: 0.98,
    },
  ],
  language: 'fr',
  duration: 8040,
  wordCount: 587,
  confidence: 0.964,
  processedAt: '2026-03-12T11:14:00.000Z',
};

/**
 * Génère un transcript mock basé sur les participants d'un recording.
 * Utilisé par la route /process quand DEEPGRAM_API_KEY n'est pas configurée.
 */
export function generateMockTranscript(
  participants: Array<{ name: string; initials: string; color: string }>,
  durationSeconds: number,
): TranscriptResult {
  const speakers = participants.map((p, i) => ({
    id: `speaker_${i}`,
    name: p.name,
    initials: p.initials,
    color: p.color,
  }));

  // Générer des utterances réparties sur la durée
  const utteranceCount = Math.max(8, Math.min(25, Math.round(durationSeconds / 30)));
  const utterances = [];
  let currentTime = 5.0;

  const sampleTexts = [
    "Bonjour, merci d'être présents. Commençons par le premier point de l'ordre du jour.",
    "Les résultats du trimestre sont très positifs. On constate une progression significative sur tous les indicateurs.",
    "Je suis d'accord avec cette analyse. Il faut maintenir cette dynamique pour le prochain trimestre.",
    "Concernant le planning, nous sommes en avance sur les objectifs initiaux. L'équipe a fait un excellent travail.",
    "Il y a un point d'attention sur le budget. Nous devons surveiller les dépenses opérationnelles de près.",
    "Bonne remarque. Je propose qu'on mette en place un suivi hebdomadaire sur ce sujet.",
    "Pour la suite, je recommande de prioriser les actions à fort impact et de décaler les sujets secondaires.",
    "Est-ce que tout le monde est aligné sur cette proposition ? Des objections ?",
    "Non, c'est validé de mon côté. On peut avancer.",
    "Parfait. Passons au point suivant concernant les recrutements en cours.",
    "Nous avons reçu plusieurs candidatures intéressantes. Les entretiens commencent la semaine prochaine.",
    "C'est une bonne nouvelle. Assurons-nous d'avoir un processus de sélection rigoureux.",
    "Absolument. Les fiches de poste sont finalisées et les critères de sélection sont clairs.",
    "Dernier point : la roadmap produit. Où en sommes-nous sur les fonctionnalités prévues ?",
    "On est à 80% d'avancement. Les fonctionnalités critiques sont prêtes, il reste les optimisations.",
    "Excellent. Merci à tous pour cette réunion productive. On se retrouve la semaine prochaine.",
  ];

  for (let i = 0; i < utteranceCount; i++) {
    const speakerIdx = i % speakers.length;
    const text = sampleTexts[i % sampleTexts.length];
    const duration = 8 + Math.random() * 15;

    utterances.push({
      id: `utt-gen-${String(i + 1).padStart(3, '0')}`,
      speakerId: speakers[speakerIdx].id,
      text,
      start: Math.round(currentTime * 10) / 10,
      end: Math.round((currentTime + duration) * 10) / 10,
      confidence: 0.92 + Math.random() * 0.07,
    });

    currentTime += duration + 2 + Math.random() * 5;
  }

  const totalWords = utterances.reduce((sum, u) => sum + u.text.split(/\s+/).length, 0);
  const avgConfidence = utterances.reduce((sum, u) => sum + u.confidence, 0) / utterances.length;

  return {
    speakers,
    utterances,
    language: 'fr',
    duration: durationSeconds,
    wordCount: totalWords,
    confidence: Math.round(avgConfidence * 1000) / 1000,
    processedAt: new Date().toISOString(),
  };
}
