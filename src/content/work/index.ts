import { type Project, type ProjectInput, parseProjects } from '~/lib/work';
import dropkiwi from './dropkiwi/project';
import fieldnote from './fieldnote/project';
import greenline from './greenline/project';
import harbor from './harbor/project';
import kiln from './kiln/project';

/**
 * Every published project, in any order (they're sorted by `order`). Each project
 * lives in its own folder, src/content/work/<slug>/project.ts, and is added here.
 * See README.md in this folder for the screen sizes. The build fails if an entry
 * is invalid, so a wrong screenshot can never ship.
 *
 * DropKiwi is a real ExtBeacon product. The other four entries are placeholders
 * (src/content/SAMPLE-CONTENT.md).
 */
const entries: ProjectInput[] = [dropkiwi, fieldnote, harbor, kiln, greenline];

export const projects: Project[] = parseProjects(entries);
