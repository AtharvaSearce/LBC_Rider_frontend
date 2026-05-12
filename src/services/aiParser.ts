/**
 * LBC Rider — AI Intent Parser
 * Rule-based parser for rider voice/text commands.
 * Extracts intents like route optimization, history filtering, status queries.
 */

import { AIIntent, AIIntentType } from '../types';

// Pattern definitions
const OPTIMIZE_PATTERNS = [
  /prioriti[sz]e\s+(?:stop\s+)?(\w+)/i,
  /(?:move|put)\s+(?:stop\s+)?(\w+)\s+first/i,
  /(\w+)\s+first.*(?:optimal|optimize|best)\s+route/i,
  /optimal\s+route.*prioriti[sz]e\s+(?:stop\s+)?(\w+)/i,
  /find\s+(?:the\s+)?optimal\s+route/i,
];

const FILTER_PATTERNS = [
  /show\s+(?:me\s+)?(?:(today|yesterday)(?:'s)?)\s+(failed|completed|delivered|pending|returned)\s+(?:orders?|deliveries?|stops?)/i,
  /show\s+(?:me\s+)?(?:all\s+)?(failed|completed|delivered|pending|returned)\s+(?:orders?|deliveries?|stops?)/i,
  /(failed|completed|delivered|pending|returned)\s+(?:orders?|deliveries?|stops?)\s+(?:from\s+)?(today|yesterday)/i,
  /filter\s+(?:by\s+)?(failed|completed|delivered|pending|returned)/i,
];

const QUERY_PATTERNS = [
  /how\s+many\s+(?:deliveries?|stops?)\s+(?:are\s+)?(?:left|remaining)/i,
  /how\s+many\s+(?:deliveries?|stops?)\s+(?:have\s+I\s+)?(?:completed|done|finished)/i,
  /what(?:'s|\s+is)\s+(?:my\s+)?(?:progress|status)/i,
  /how\s+much\s+cod\s+(?:have\s+I\s+)?collected/i,
  /total\s+cod/i,
  /remaining\s+(?:stops?|deliveries?)/i,
];

export function parseCommand(input: string): AIIntent {
  const trimmed = input.trim();

  // Check optimize patterns
  for (const pattern of OPTIMIZE_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match) {
      const stopRef = match[1] || match[2] || '';
      return {
        type: 'OPTIMIZE_ROUTE',
        priorityStopId: stopRef.toUpperCase(),
        rawText: trimmed,
      };
    }
  }

  // Check filter patterns
  for (const pattern of FILTER_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match) {
      // Extract date and status from capture groups (order varies by pattern)
      let date = '';
      let status = '';
      for (const group of match.slice(1)) {
        if (!group) continue;
        const lower = group.toLowerCase();
        if (['today', 'yesterday'].includes(lower)) {
          date = lower;
        } else {
          status = lower === 'delivered' ? 'completed' : lower;
        }
      }
      return {
        type: 'FILTER_HISTORY',
        date: date || 'today',
        status,
        rawText: trimmed,
      };
    }
  }

  // Check query patterns
  for (const pattern of QUERY_PATTERNS) {
    if (pattern.test(trimmed)) {
      let query = 'general_status';
      if (/remaining|left/.test(trimmed)) query = 'remaining_count';
      if (/completed|done|finished/.test(trimmed)) query = 'completed_count';
      if (/cod|cash/.test(trimmed)) query = 'cod_total';
      if (/progress|status/.test(trimmed)) query = 'progress';
      return {
        type: 'QUERY_STATUS',
        query,
        rawText: trimmed,
      };
    }
  }

  return {
    type: 'UNKNOWN',
    rawText: trimmed,
  };
}

/**
 * Generate a natural language response for the parsed intent
 */
export function generateResponse(
  intent: AIIntent,
  context: {
    totalStops: number;
    completedStops: number;
    failedStops: number;
    remainingStops: number;
    totalCodCollected: number;
  }
): string {
  switch (intent.type) {
    case 'OPTIMIZE_ROUTE':
      return `Got it! I've reoptimized your route with Stop ${intent.priorityStopId} as your first priority. The new sequence minimizes total travel time while locking your priority stop first. 🗺️`;

    case 'FILTER_HISTORY':
      return `Switching to Deliveries tab and filtering for ${intent.date || 'today'}'s ${intent.status} orders. 📋`;

    case 'QUERY_STATUS':
      switch (intent.query) {
        case 'remaining_count':
          return `You have ${context.remainingStops} stops remaining out of ${context.totalStops} total. Keep it up! 💪`;
        case 'completed_count':
          return `You've completed ${context.completedStops} out of ${context.totalStops} deliveries today. ${context.completedStops > context.totalStops / 2 ? 'Great progress! 🎉' : 'Keep going! 💪'}`;
        case 'cod_total':
          return `Your total COD collected today is ₱${context.totalCodCollected.toLocaleString()}. 💰`;
        case 'progress':
          const pct = Math.round((context.completedStops / context.totalStops) * 100);
          return `You're ${pct}% done — ${context.completedStops} completed, ${context.failedStops} failed, ${context.remainingStops} remaining. ${pct > 80 ? 'Almost there! 🏁' : 'Keep pushing! 🚛'}`;
        default:
          return `Here's your status: ${context.completedStops}/${context.totalStops} completed, ${context.remainingStops} remaining.`;
      }

    case 'UNKNOWN':
      return "I'm not sure I understood that. Try saying:\n• \"Prioritize Stop B\"\n• \"Show today's failed orders\"\n• \"How many deliveries left?\"";

    default:
      return "Something went wrong. Please try again.";
  }
}
