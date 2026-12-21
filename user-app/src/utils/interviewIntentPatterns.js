/**
 * NavAI Deterministic Interview Intent Pattern Library (data only)
 *
 * Easy to extend with new phrases (including Indian-English phrasing).
 * Patterns are intentionally strict (first-person intent / direct address)
 * to avoid false positives on technical answers containing words like
 * "stop", "end", "pass", "skip", or "not interested in premature optimization".
 */

export const INTENT_TYPES = Object.freeze({
  ABUSIVE: 'ABUSIVE',
  END_REQUEST: 'END_REQUEST',
  REFUSAL: 'REFUSAL',
  NON_ANSWER: 'NON_ANSWER',
  CLARIFICATION: 'CLARIFICATION',
  OFF_TOPIC: 'OFF_TOPIC',
  SMALL_TALK: 'SMALL_TALK',
  ROLE_REVERSAL: 'ROLE_REVERSAL',
  ANSWER: 'ANSWER',
});

/**
 * Explicit requests to terminate the interview immediately.
 * Must NOT match technical phrases like "stop the server" or "end-to-end testing".
 */
export const END_REQUEST_PATTERNS = [
  // Direct conclude / end / stop interview commands
  /\b(please\s+|kindly\s+|you\s+can\s+|can\s+you\s+|just\s+)?(conclude|end|stop|finish|terminate|close|wrap\s+up|cancel|abort)\s+(this|the|my|our)\s+(interview|session|call|meeting)\b/i,
  /\b(i\s+(want|would\s+like|need|prefer)\s+to|let'?s|let\s+us|please|kindly)\s+(conclude|end|stop|finish|terminate|close|quit|leave|exit|drop\s+out\s+of|withdraw\s+from)\s*(this|the|my|our)?\s*(interview|session|call|now|here|right\s+now)?\s*[.!?]*$/i,
  /\b(i'?m|i\s+am)\s+(done|finished|leaving|quitting|dropping\s+out)\s*(with\s+(this|the)\s+(interview|session)|,?\s*(please\s+)?(finish|end|stop|conclude|close)\s*(it|this|the\s+interview|now)?)?\s*[.!?]*$/i,
  /\b(end|stop|conclude|finish|close)\s+it\s*(please|now|here|for\s+me|for\s+now)?\s*[.!?]*$/i,
  /^(?:ok|okay|yes|yeah|fine|alright|sure)?[,.\s]*(?:end|stop|conclude|finish|close)\s+(?:then|now|here|please)?\s*[.!?]*$/i,
  /^(?:let'?s|we\s+can)\s+(?:end|stop|conclude|finish|close)\s*(?:it|this|now|here|then)?\s*[.!?]*$/i,
  /\bi\s+want\s+to\s+stop\s*(here|now|this|right\s+now|please)?\s*[.!?]*$/i,
  /\bno\s+more\s+questions\s*[,.!]?\s*(please\s*)?(end|stop|conclude|finish|close|i'?m\s+done)?\b/i,
  /\btake\s+me\s+out\s+of\s+(this|the)\s+interview\b/i,
  /\bwithdrawing\s+(my\s+application|from\s+(this|the)\s+interview)\b/i,
  // Common Indian-English / Hinglish-adjacent phrasing
  /\b(please\s+|kindly\s+)?close\s+this\s*(session|interview|call)?\s*(only|please|now|mam|ma'?am|sir)?\s*[.!?]*$/i,
  /\b(i\s+don'?t\s+want\s+to\s+continue|not\s+continuing|cannot\s+continue|can'?t\s+continue)(\s+(with\s+)?(this|the)\s+(interview|session))?(\s+(anymore|further|now))?\s*[.!?]*$/i,
  /\bbas\s+(khatam|stop|band)\s*(karo|kar\s+do)?\b/i,
  /\b(enough|that'?s\s+enough|that\s+is\s+enough)\s*[,.!]?\s*(please\s+)?(end|stop|conclude|finish|close)\b/i,
];

/**
 * Refusal to participate / lack of interest in the interview itself.
 * Must NOT match technical preferences like "I'm not interested in premature optimization, but...".
 */
export const REFUSAL_PATTERNS = [
  /\b(i'?m|i\s+am)\s+not\s+(at\s+all\s+)?interested\s*(in\s+(this|the\s+interview|doing\s+this|continuing|going\s+forward|taking\s+this|proceeding|this\s+role|this\s+position)|anymore|at\s+all|right\s+now|here)?\s*[.!?]*$/i,
  /\b(already\s+told\s+you|told\s+you\s+already|again\s+saying)\b[\s\S]{0,40}\bnot\s+interested\b/i,
  /\bi\s+don'?t\s+want\s+to\s+(do|take|attend|give|continue|proceed\s+with|participate\s+in)\s+(this|the\s+interview|it|anymore|right\s+now)\b/i,
  /\bi\s+do\s+not\s+want\s+to\s+(do|take|attend|give|continue|proceed\s+with|participate\s+in)\s+(this|the\s+interview|it|anymore|right\s+now)\b/i,
  /\bnot\s+willing\s+to\s+(continue|proceed|answer|do\s+this|attend|take\s+this)\b/i,
  /\bno\s+interest\s+in\s+(this|the)\s+(interview|process|role|session)\b/i,
  /\bi\s+refuse\s+to\s+(answer|continue|participate)\b/i,
  /\bi\s+(changed|have\s+changed)\s+my\s+mind\b/i,
  /\bnot\s+interested\s*(yaar|bro|sir|ma'?am|mam|please|at\s+all)?\s*[.!?]*$/i,
  /\b(don'?t|do\s+not)\s+waste\s+my\s+time\b/i,
];

/**
 * Secondary cue: when a refusal ALSO includes leave/stop/conclude wording,
 * escalate immediately to END_REQUEST.
 */
export const LEAVE_OR_STOP_CUE_REGEX =
  /\b(conclude|end|stop|finish|terminate|close|quit|leave|exit|wrap\s+up|cancel|abort|disconnect|bye|goodbye)\b/i;

/**
 * Explicit non-answers / skips / passes.
 * Must NOT match "We skip redundant database calls" or "I pass the token in the header".
 */
export const NON_ANSWER_PATTERNS = [
  /^(sorry\s*,?\s*)?(i\s+)?(don'?t|do\s+not|really\s+don'?t|honestly\s+don'?t)\s+know\s*(this|that|it|the\s+answer|anything\s+about\s+(this|that|it)|about\s+(this|that|it)|how\s+to\s+answer|right\s+now)?\s*[.!?]*$/i,
  /^(sorry\s*,?\s*)?(i\s+)?(have\s+)?no\s+(idea|clue)\s*(about\s+(this|that|it)|on\s+(this|that|it)|at\s+all|sir|ma'?am|mam|right\s+now)?\s*[.!?]*$/i,
  /^(sorry\s*,?\s*)?i\s+don'?t\s+have\s+(any\s+)?(idea|clue|answer|experience\s+with\s+(this|that))\s*[.!?]*$/i,
  /^(please\s+)?(skip|pass)(\s+(this|that|the|next))?(\s+(one|question))?\s*(please|for\s+now|now|sir|ma'?am|mam)?\s*[.!?]*$/i,
  /^(let'?s\s+)?(move\s+on|next\s+question|go\s+to\s+(the\s+)?next\s+(one|question))\s*(please)?\s*[.!?]*$/i,
  /^(i'?m|i\s+am)\s+not\s+sure\s*(about\s+(this|that|it)|at\s+all|how\s+to\s+answer)?\s*[.!?]*$/i,
  /^(no\s+answer|nothing|n\/a|na|idk|blank|forgot|i\s+forgot)\s*[.!?]*$/i,
  /\bi\s+have\s+not\s+(worked\s+on|used|studied|learned)\s+(this|that|it)\s*(before|yet)?\s*[.!?]*$/i,
  /\bnever\s+(heard|used|worked\s+with)\s+(of\s+)?(this|that|it)\s*[.!?]*$/i,
];

/**
 * Clarification or repeat requests.
 */
export const CLARIFICATION_PATTERNS = [
  /\b(can|could|would|will)\s+you\s+(please\s+|kindly\s+)?(repeat|rephrase|restate|clarify|explain|say)\s*(that|the\s+question|it|again|once\s+more|differently|in\s+simple\s+words)?\b/i,
  /\b(pardon|sorry\s*\?|come\s+again|once\s+more|one\s+more\s+time|say\s+that\s+again|repeat\s+please|repeat\s+the\s+question)\s*[.!?]*$/i,
  /\bwhat\s+(do|did)\s+you\s+mean(\s+by\s+(that|this))?\s*[.!?]*$/i,
  /\bi\s+(didn'?t|did\s+not)\s+(understand|get|hear|catch)\s*(the\s+question|that|you|what\s+you\s+(said|asked|mean))\s*[.!?]*$/i,
  /\bcould\s+you\s+elaborate\s+on\s+(the\s+question|what\s+you'?re\s+asking)\b/i,
];

/**
 * Clearly unrelated off-topic chat (not technical answers).
 */
export const OFF_TOPIC_PATTERNS = [
  /\b(what'?s|what\s+is|how'?s|how\s+is)\s+the\s+weather\b/i,
  /\b(tell|crack)\s+me\s+a\s+joke\b/i,
  /\bwho\s+won\s+the\s+(match|game|cricket|ipl|world\s+cup|election)\b/i,
  /\b(what\s+is|who\s+is)\s+your\s+(favorite|favourite)\s+(movie|song|food|actor|cricketer|color|colour)\b/i,
  /\b(do\s+you\s+want\s+to\s+go\s+on\s+a\s+date|are\s+you\s+single|marry\s+me|send\s+me\s+your\s+photo)\b/i,
  /\b(write\s+a\s+poem|sing\s+a\s+song|order\s+pizza|recipe\s+for)\b/i,
  /\b(what\s+is\s+the\s+score\s+of|latest\s+movie\s+recommendation)\b/i,
];

/**
 * Guardrail cue: if a message contains clear technical elaboration connectors
 * ("but", "instead", "because", "however", "whereas", "for example", "when we")
 * after a phrase like "not interested in ...", treat it as a technical ANSWER
 * rather than a refusal or end request.
 */
export const TECHNICAL_ELABORATION_REGEX =
  /\b(but\s+(?:we|i|our|it|the)|because\s+(?:we|i|it|the|of)|instead\s+(?:we|i|of)|however\s*,|whereas\s+|for\s+example|in\s+production|architecture|database|redis|cache|caching|microservice|kubernetes|docker|api|endpoint|latency|throughput|index|indexing|migration|deployment|ci\/cd|testing|end-to-end|e2e|unit\s+test|refactor|optimization|optimisation|algorithm|complexity|memory|thread|async|promise|react|java|python|node|sql|postgres|kafka|queue|webhook|oauth|jwt|grpc|graphql|rest)\b/i;

/**
 * Pure greetings, small talk, or acknowledgement fillers that are NOT answers.
 */
export const SMALL_TALK_PATTERNS = [
  /^(?:hi|hello|hey|good\s+(?:morning|afternoon|evening)|greetings)(?:\s+(?:sir|ma'?am|mam|ava|ryan|emma|brian|interviewer))?(?:\s*[,!.]?\s*(?:how\s+are\s+you|how\s+do\s+you\s+do|gow\s+do\s+you\s+do|how'?s\s+it\s+going|hope\s+you'?re\s+well))?\s*[.!?]*$/i,
  /^(?:how\s+are\s+you|how\s+do\s+you\s+do|gow\s+do\s+you\s+do|are\s+you\s+doing\s+well)\s*(?:sir|ma'?am|mam|ava|ryan)?\s*[.!?]*$/i,
  /\b(?:had\s+your\s+(?:lunch|breakfast|dinner|tea|coffee)|did\s+you\s+(?:eat|have\s+lunch|have\s+dinner|have\s+breakfast)|have\s+you\s+eaten)\b/i,
  /^(?:ok|okay|yes|yeah|yep|yup|sure|alright|fine|right|hmm+|uh+|um+|thank\s+you|thanks)(?:\s+(?:sir|ma'?am|mam|ava|ryan))?\s*[.!?]*$/i,
];

/**
 * Role-reversal questions: candidate asks the interviewer to explain a technical concept
 * or asks for a hint/answer.
 */
export const ROLE_REVERSAL_PATTERNS = [
  /^(?:what\s+is|what\s+are|explain|define|tell\s+me\s+(?:what|about)|how\s+does|can\s+you\s+explain|could\s+you\s+explain|what\s+does)\s+.{1,60}(?:sir|ma'?am|mam|\?)\s*$/i,
  /^(?:what\s+is|what\s+are|explain|define)\s+[a-z0-9.+#_-]{2,30}(?:\s+[a-z0-9.+#_-]{1,20}){0,3}\s*(?:sir|ma'?am|mam)?\s*[?!.]*$/i,
  /\b(?:give\s+me\s+(?:a\s+)?hint|any\s+hint|tell\s+me\s+the\s+answer|can\s+you\s+(?:tell|give)\s+me\s+(?:a\s+hint|the\s+answer))\b/i,
];
