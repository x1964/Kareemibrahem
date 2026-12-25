/**
 * Lightweight external store that lets page components (project cards) report
 * what the visitor is looking at, so the AI assistant is aware of the current
 * page, section, and hovered/viewed project.
 */

export type AssistantContextState = {
  /** Project slug under the pointer or keyboard focus. */
  hoveredProject: string | null;
  /** Project slug the visitor paused on while scrolling. */
  readingProject: string | null;
  /** Section id currently in view on the home page. */
  section: string | null;
};

const EMPTY: AssistantContextState = {
  hoveredProject: null,
  readingProject: null,
  section: null,
};

let state: AssistantContextState = EMPTY;
const listeners = new Set<() => void>();

function emit(next: AssistantContextState) {
  if (
    next.hoveredProject === state.hoveredProject &&
    next.readingProject === state.readingProject &&
    next.section === state.section
  ) {
    return;
  }
  state = next;
  listeners.forEach((listener) => listener());
}

export function subscribeAssistantContext(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAssistantContext(): AssistantContextState {
  return state;
}

export function getServerAssistantContext(): AssistantContextState {
  return EMPTY;
}

export function setHoveredProject(slug: string | null) {
  emit({ ...state, hoveredProject: slug });
}

/** Clears the hovered project only if it still matches (avoids enter/leave races). */
export function clearHoveredProject(slug: string) {
  if (state.hoveredProject === slug) emit({ ...state, hoveredProject: null });
}

export function setReadingProject(slug: string | null) {
  if (state.readingProject === slug) return;
  emit({ ...state, readingProject: slug });
}

export function setActiveSection(section: string | null) {
  emit({ ...state, section });
}
