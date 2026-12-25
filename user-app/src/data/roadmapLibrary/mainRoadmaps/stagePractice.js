import { STAGE_PRACTICE_CORE } from './stagePracticeCore.js';
import { STAGE_PRACTICE_DOMAIN } from './stagePracticeDomain.js';
import { STAGE_PRACTICE_EXTENDED } from './stagePracticeExtended.js';

export const STAGE_PRACTICE_PROBLEMS = {
  ...STAGE_PRACTICE_CORE,
  ...STAGE_PRACTICE_DOMAIN,
  ...STAGE_PRACTICE_EXTENDED,
};
