import { type Project, type ProjectInput, parseProjects } from '~/lib/work';

/**
 * Every published project, in any order (they're sorted by `order`). Each project
 * lives in its own folder, src/content/work/<slug>/project.ts, and is added here:
 *
 *   import shopfront from './shopfront/project';
 *   const entries: ProjectInput[] = [shopfront];
 *
 * See README.md in this folder for the screen sizes. The build fails if an entry
 * is invalid, so a wrong screenshot can never ship.
 */
const entries: ProjectInput[] = [];

export const projects: Project[] = parseProjects(entries);
