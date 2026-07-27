import { QuestionCard, QuestionFormatPreference } from '../types';

/**
 * Rephrases or reframes a question text depending on the user's selected
 * question format preference ('yes_no', 'open_explain', or 'mix').
 *
 * Ensures logical consistency across all prompt styles so open-ended prompts
 * become natural Yes/No questions (e.g. "What is a belief..." -> "Are there beliefs...").
 */
export function getFormattedQuestionText(
  question?: QuestionCard | null,
  formatPreference?: QuestionFormatPreference
): string {
  if (!question || !question.text) return '';
  const rawText = question.text.trim();

  if (!formatPreference || formatPreference === 'mix') {
    return rawText;
  }

  // FORMAT = 'yes_no': Transform open/explanation prompts into reflective Yes/No questions
  if (formatPreference === 'yes_no') {
    // If it's already framed as a Yes/No question starting with auxiliary verbs, keep it
    if (/^(are|is|do|does|did|have|has|would|could|can|should)\b/i.test(rawText)) {
      return rawText;
    }

    // Explicit high-frequency phrase mappings for maximum conversational polish
    if (/belief or rule you held strongly 5 years ago/i.test(rawText)) {
      return 'Are there beliefs or rules you held strongly 5 years ago that you have completely changed your mind about?';
    }
    if (/core memory from our student years/i.test(rawText)) {
      return 'Do you have a core memory from our student years that you hope you never forget?';
    }
    if (/small, unexpected compliment/i.test(rawText)) {
      return 'Have you ever received a small, unexpected compliment that stuck with you forever?';
    }
    if (/Sunday with zero obligations/i.test(rawText)) {
      return 'If you had an entire Sunday with zero obligations, do you already know exactly how you would spend it?';
    }
    if (/song immediately transports you back/i.test(rawText)) {
      return 'Is there a song that immediately transports you back to your favorite childhood memory?';
    }
    if (/prefer to receive emotional support/i.test(rawText)) {
      return 'Do you have a clear preference for how you like to receive emotional support when feeling overwhelmed?';
    }
    if (/insecurity you rarely talk about/i.test(rawText)) {
      return 'Is there an insecurity you rarely talk about that affects your daily relationships?';
    }
    if (/haven't forgiven yourself for yet/i.test(rawText)) {
      return "Is there something you feel you haven't forgiven yourself for yet?";
    }

    // Pattern transformations for general open prompts
    let text = rawText;

    // Pattern: "If you had [X], how/what would you [Y]?" -> "If you had [X], do you know how/what you would [Y]?"
    if (/^If you (had|could|were|lived)\b/i.test(text)) {
      if (text.includes(', how would you ')) {
        return text.replace(', how would you ', ', do you know how you would ');
      }
      if (text.includes(', what would you ')) {
        return text.replace(', what would you ', ', do you know what you would ');
      }
      if (text.includes(', how do you ')) {
        return text.replace(', how do you ', ', do you know how you ');
      }
    }

    // Pattern: "What is a belief..." -> "Are there beliefs..." or "Do you have a belief..."
    if (/^What is a /i.test(text)) {
      return text.replace(/^What is a /i, 'Do you have a ');
    }
    if (/^What is an /i.test(text)) {
      return text.replace(/^What is an /i, 'Do you have an ');
    }
    if (/^What is one /i.test(text)) {
      return text.replace(/^What is one /i, 'Is there a ');
    }
    if (/^What is the /i.test(text)) {
      return text.replace(/^What is the /i, 'Is there a specific ');
    }
    if (/^What is /i.test(text)) {
      return text.replace(/^What is /i, 'Is there ');
    }
    if (/^What are /i.test(text)) {
      return text.replace(/^What are /i, 'Are there ');
    }
    if (/^What /i.test(text)) {
      return text.replace(/^What /i, 'Is there a ');
    }

    // Pattern: "How do you [X]?" -> "Do you have a specific way you [X]?"
    if (/^How do you /i.test(text)) {
      return text.replace(/^How do you /i, 'Do you have a specific way you ');
    }
    if (/^How would you /i.test(text)) {
      return text.replace(/^How would you /i, 'Do you know how you would ');
    }
    if (/^How /i.test(text)) {
      return text.replace(/^How /i, 'Do you know ');
    }

    // Pattern: Imperatives ("Tell me about...", "Describe...", "Share...")
    if (/^Tell me about /i.test(text)) {
      return text.replace(/^Tell me about /i, 'Do you have a story about ');
    }
    if (/^Describe /i.test(text)) {
      return text.replace(/^Describe /i, 'Can you recall ');
    }
    if (/^Share /i.test(text)) {
      return text.replace(/^Share /i, 'Do you have a ');
    }

    // Fallback rephrasing
    const cleaned = text.replace(/\?$/, '');
    return `Do you have a clear answer to: "${cleaned}"?`;
  }

  // FORMAT = 'open_explain': Transform closed Yes/No prompts into open story/explanation questions
  if (formatPreference === 'open_explain') {
    if (/^Are there /i.test(rawText)) {
      return rawText.replace(/^Are there /i, 'What are some ');
    }
    if (/^Do you have a /i.test(rawText)) {
      return rawText.replace(/^Do you have a /i, 'What is a ');
    }
    if (/^Do you have an /i.test(rawText)) {
      return rawText.replace(/^Do you have an /i, 'What is an ');
    }
    if (/^Have you ever /i.test(rawText)) {
      return rawText.replace(/^Have you ever /i, 'What is a memorable example of when you ');
    }
    if (/^Is there a /i.test(rawText)) {
      return rawText.replace(/^Is there a /i, 'What is a ');
    }
    if (/^Is there /i.test(rawText)) {
      return rawText.replace(/^Is there /i, 'What is ');
    }
  }

  return rawText;
}

/**
 * AI & Utility transformer function that takes an array of open-ended question objects
 * and transforms them into Yes/No format using string concatenation and rephrasing rules.
 */
export function transformQuestionArrayToYesNo(questions: QuestionCard[]): QuestionCard[] {
  return questions.map((q) => {
    const formattedText = getFormattedQuestionText(q, 'yes_no');
    return {
      ...q,
      text: formattedText,
      type: 'swipe',
      options: ['Yes', 'No'],
    };
  });
}

