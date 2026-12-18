// Import this module from a local view to get the generated draft with linked evidence.
import draft from 'virtual:peekpal-draft';
import snapshot from 'virtual:project-trail-snapshot';
import { resolveDraft } from './analysis.ts';

export const peekpalDraft = draft && { ...draft, intentions: resolveDraft(draft, snapshot) };
