import { Intent, type ParsedEntities } from '../types';
import { config } from '../config';
import type { AgentStateType } from '../state';

const KNOWLEDGE_PATTERNS_EN = [
  /\b(policy|policies|cancellation|refund|terms|conditions|privacy|agreement|contract)\b/i,
  /\b(how does|how do|what is|what are|tell me about|explain|who are you|about atspaces)\b/i,
  /\b(rules|guidelines|requirements|registration|checklist|catering)\b/i,
  /\b(vendor agreement|standardization|invoice|booking confirmation)\b/i,
];

const KNOWLEDGE_PATTERNS_AR = [
  /سياس[ةه]/, /شروط/, /أحكام/, /خصوصي[ةه]/, /اتفاقي[ةه]/,
  /إلغاء/, /استرداد/, /استرجاع/, /من نحن/, /ما هي/, /ما هو/,
  /كيف/, /إرشادات/, /تسجيل/,
];

const STRUCTURED_PATTERNS_EN = [
  /\b(price|pricing|cost|how much|cheapest|expensive|affordable|jod|per hour|per day|per month)\b/i,
  /\b(show me|list|options|available|availability)\b/i,
  /\b(meeting room|hot desk|private office|event space|training room)\b/i,
  /\b(branch|branches|location|where|near|closest)\b/i,
  /\b(capacity|seats|people|persons|fit)\b/i,
  /\b(facilities|facility|parking|wifi|elevator)\b/i,
  /\b(feature|projector|whiteboard|catering|sound system)\b/i,
  /\bBK-\d+/i,
];

const STRUCTURED_PATTERNS_AR = [
  /سعر/, /تكلف[ةه]/, /أرخص/, /كم/, /دينار/, /متاح/,
  /غرف[ةه]/, /اجتماع/, /مكتب/, /فرع/, /موقع/, /أين/,
  /سع[ةه]/, /مرافق/, /أرني/, /خيارات/,
];

const CHITCHAT_PATTERNS = [
  /^(hi|hello|hey|good morning|good evening|thanks|thank you|bye|goodbye|ok|okay|sure|great|cool|yes|no|yep|nope)\s*[.!?]*$/i,
  /^(مرحبا|أهلا|السلام عليكم|صباح الخير|مساء الخير|شكرا|شكراً|مع السلامة|حسنا|نعم|لا)\s*[.!?]*$/i,
];

function matchesAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((p) => p.test(text));
}

function extractEntities(text: string): ParsedEntities {
  const entities: ParsedEntities = {};
  const lower = text.toLowerCase();

  for (let i = 0; i < config.serviceNames.length; i++) {
    if (lower.includes(config.serviceNames[i].toLowerCase()) || text.includes(config.serviceNamesAr[i])) {
      entities.serviceType = config.serviceNames[i];
      break;
    }
  }

  for (let i = 0; i < config.locationKeywords.length; i++) {
    if (lower.includes(config.locationKeywords[i])) {
      entities.location = config.locationKeywords[i];
      break;
    }
  }
  if (!entities.location) {
    for (const kw of config.locationKeywordsAr) {
      if (text.includes(kw)) { entities.location = kw; break; }
    }
  }

  const foundFeatures: string[] = [];
  for (let i = 0; i < config.featureNames.length; i++) {
    if (lower.includes(config.featureNames[i]) || text.includes(config.featureNamesAr[i])) {
      foundFeatures.push(config.featureNames[i]);
    }
  }
  if (foundFeatures.length > 0) entities.features = foundFeatures;

  const priceMatch = lower.match(/(?:under|below|less than|cheaper than|أقل من)\s*(\d+)/);
  if (priceMatch) entities.priceRange = { max: parseInt(priceMatch[1]) };

  const priceMinMatch = lower.match(/(?:above|over|more than|أكثر من)\s*(\d+)/);
  if (priceMinMatch) entities.priceRange = { ...entities.priceRange, min: parseInt(priceMinMatch[1]) };

  const capacityMatch = lower.match(/(?:for|fits?|seats?|accommodate)\s*(\d+)\s*(?:people|persons|person)?/);
  if (capacityMatch) entities.capacity = parseInt(capacityMatch[1]);

  const bookingMatch = text.match(/BK-[\w-]+/i);
  if (bookingMatch) entities.bookingNumber = bookingMatch[0];

  if (/\b(today|اليوم)\b/i.test(text)) {
    entities.date = new Date().toISOString().split('T')[0];
  } else if (/\b(tomorrow|غدا|غداً)\b/i.test(text)) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    entities.date = tomorrow.toISOString().split('T')[0];
  }

  return entities;
}

export async function intentClassifier(state: AgentStateType): Promise<Partial<AgentStateType>> {
  const text = state.userMessage;
  const entities = extractEntities(text);

  if (matchesAny(text, CHITCHAT_PATTERNS)) {
    return { intent: Intent.CHITCHAT, entities };
  }

  const isKnowledge = matchesAny(text, KNOWLEDGE_PATTERNS_EN) || matchesAny(text, KNOWLEDGE_PATTERNS_AR);
  const isStructured = matchesAny(text, STRUCTURED_PATTERNS_EN) || matchesAny(text, STRUCTURED_PATTERNS_AR);

  let intent: Intent;
  if (isKnowledge && isStructured) {
    intent = Intent.HYBRID;
  } else if (isKnowledge) {
    intent = Intent.KNOWLEDGE;
  } else if (isStructured) {
    intent = Intent.STRUCTURED;
  } else {
    intent = Intent.KNOWLEDGE;
  }

  return { intent, entities };
}
