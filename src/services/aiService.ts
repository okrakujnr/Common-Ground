import { AICompatibilityReport, GameDeck, QuestionCard } from '../types';
import { getFormattedQuestionText, transformQuestionArrayToYesNo } from '../utils/questionFormatter';

export async function fetchCustomAIDeck(theme: string, category?: string, targetRelationship?: string): Promise<GameDeck> {
  try {
    const response = await fetch('/api/ai/custom-deck', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ theme, category, targetRelationship }),
    });

    if (!response.ok) {
      throw new Error(`AI API status: ${response.status}`);
    }

    const data = await response.json();
    
    // Map backend JSON response to GameDeck type
    const deckId = `ai_deck_${Date.now()}`;
    return {
      id: deckId,
      title: data.title || `Custom Deck: ${theme}`,
      description: data.description || `AI-generated custom deck tailored for "${theme}"`,
      category: 'AI Custom Deck',
      icon: 'Wand2',
      gradient: 'from-fuchsia-500 via-purple-600 to-indigo-600',
      questionCount: data.questions?.length || 10,
      isAiGenerated: true,
      badgeTag: 'AI Tailored',
      questions: (data.questions || []).map((q: any, idx: number) => ({
        id: `q_ai_${deckId}_${idx}`,
        deckId,
        text: q.text,
        category: 'AI Custom Deck',
        vulnerabilityLevel: q.vulnerabilityLevel || 2,
        type: q.type || 'open',
        options: q.options,
        discussionTip: q.discussionTip,
      })),
    };
  } catch (err) {
    console.warn('Falling back to local AI deck generation generator:', err);
    // Fallback generator if offline
    const deckId = `ai_deck_fb_${Date.now()}`;
    return {
      id: deckId,
      title: `Custom Deck: ${theme}`,
      description: `Tailored 10-question deck generated for "${theme}"`,
      category: 'AI Custom Deck',
      icon: 'Wand2',
      gradient: 'from-fuchsia-500 via-purple-600 to-indigo-600',
      questionCount: 10,
      isAiGenerated: true,
      badgeTag: 'AI Generated',
      questions: [
        {
          id: `q_ai_fb_1`,
          deckId,
          text: `What was your very first thought or expectation when thinking about "${theme}"?`,
          category: 'AI Custom Deck',
          vulnerabilityLevel: 1,
          type: 'open',
          discussionTip: 'Explore how expectations match current reality.',
        },
        {
          id: `q_ai_fb_2`,
          deckId,
          text: `On a scale of 1-10, how excited are you about this topic, and what would make it a 10/10?`,
          category: 'AI Custom Deck',
          vulnerabilityLevel: 1,
          type: 'open',
        },
        {
          id: `q_ai_fb_3`,
          deckId,
          text: `What is one potential challenge or friction point regarding "${theme}" that we should prepare for?`,
          category: 'AI Custom Deck',
          vulnerabilityLevel: 2,
          type: 'choice',
          options: ['Communication & Timing', 'Budgeting & Resources', 'Different Priorities', 'Energy & Stress Levels'],
        },
        {
          id: `q_ai_fb_4`,
          deckId,
          text: `Red Flag or Green Flag: Making last-minute, unannounced changes to plans for "${theme}"?`,
          category: 'AI Custom Deck',
          type: 'flag',
        },
        {
          id: `q_ai_fb_5`,
          deckId,
          text: `What is one unspoken boundary or goal you have regarding "${theme}"?`,
          category: 'AI Custom Deck',
          vulnerabilityLevel: 3,
          type: 'open',
          discussionTip: 'Acknowledge their honesty and celebrate clarity.',
        },
      ],
    };
  }
}

export async function fetchAICompatibilityReport(
  userAName: string,
  userBName: string,
  relationshipType: string,
  gameAnswersSummary?: string
): Promise<AICompatibilityReport> {
  try {
    const response = await fetch('/api/ai/compatibility-report', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userAName,
        userBName,
        relationshipType,
        gameAnswersSummary,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI Compatibility API status: ${response.status}`);
    }

    const data = await response.json();
    return {
      userAName,
      userBName,
      overallCompatibilityScore: data.overallCompatibilityScore || 92,
      breakdown: data.breakdown || { friendship: 94, teamwork: 88, romance: 92 },
      communicationStyles: data.communicationStyles || {
        userAStyle: 'The Empathetic Listener',
        userBStyle: 'The Visionary Planner',
        synergySummary: 'A dynamic blend of deep support and inspiring forward momentum.',
      },
      alignmentMatrix: data.alignmentMatrix || [],
      conversationStarters: data.conversationStarters || [],
      bondingTip: data.bondingTip || 'Play a custom AI deck together this week!',
    };
  } catch (err) {
    console.warn('Falling back to local compatibility analysis:', err);
    return {
      userAName,
      userBName,
      overallCompatibilityScore: 91,
      breakdown: { friendship: 95, teamwork: 89, romance: 90 },
      communicationStyles: {
        userAStyle: 'Empathetic & Observant Communicator',
        userBStyle: 'Strategic & Visionary Collaborator',
        synergySummary: `The dynamic between ${userAName} and ${userBName} balances emotional depth with actionable joint goals.`,
      },
      alignmentMatrix: [
        {
          dimension: 'Core Values & Ethics',
          matchPercentage: 95,
          insight: 'High alignment on honesty, loyalty, and personal growth.',
        },
        {
          dimension: 'Conflict Resolution',
          matchPercentage: 86,
          insight: 'Balancing quick verbal resolution with cool-off processing time.',
        },
        {
          dimension: 'Shared Dreams & Future',
          matchPercentage: 92,
          insight: 'Shared passion for travel, creative projects, and quality time.',
        },
      ],
      conversationStarters: [
        `What was your favorite shared memory from the past month?`,
        `How can we better support each other\'s personal goals this week?`,
      ],
      bondingTip: 'Plan an uninterrupted 30-minute evening session to play a Deep Conversations deck.',
    };
  }
}

export async function fetchAITransformedYesNoDeck(questions: QuestionCard[]): Promise<QuestionCard[]> {
  try {
    const response = await fetch('/api/ai/transform-deck-yes-no', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ questions }),
    });

    if (!response.ok) {
      throw new Error(`AI Transform Yes/No API status: ${response.status}`);
    }

    const data = await response.json();
    const transformedList: Array<{ id: string; transformedText: string }> = data.transformedQuestions || [];

    if (!Array.isArray(transformedList) || transformedList.length === 0) {
      return transformQuestionArrayToYesNo(questions);
    }

    const transformMap = new Map<string, string>();
    transformedList.forEach((item) => {
      if (item.id && item.transformedText) {
        transformMap.set(item.id, item.transformedText);
      }
    });

    return questions.map((q) => {
      const newText = transformMap.get(q.id) || getFormattedQuestionText(q, 'yes_no');
      return {
        ...q,
        text: newText,
        type: 'swipe',
        options: ['Yes', 'No'],
      };
    });
  } catch (err) {
    console.warn('Using local fallback for Yes/No deck transformation:', err);
    return transformQuestionArrayToYesNo(questions);
  }
}

