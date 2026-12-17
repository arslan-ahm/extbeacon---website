'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DatabaseNotConfiguredError } from '~/lib/content/database.server';
import {
  articleSchema,
  checked,
  field,
  firstIssue,
  list,
  PLATFORMS,
  projectSchema,
  researchSchema,
} from '~/lib/content/schemas';
import {
  deleteArticle,
  deleteProject,
  deleteResearch,
  saveArticle,
  saveProject,
  saveResearch,
} from '~/lib/content/store.server';
import { adminConfig } from './config';
import { requireAdmin } from './guard.server';
import { UUID } from './ids';
import {
  createSessionToken,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  safeEqual,
} from './session';

export interface FormState {
  error?: string;
}

const ADMIN = '/supervise';

const ADMIN_LIST: Record<string, string> = {
  deleteArticleAction: 'articles',
  deleteProjectAction: 'projects',
  deleteResearchAction: 'research',
};

/** A short, admin-facing message for a failed save or delete. */
function messageFor(error: unknown): string {
  if (error instanceof DatabaseNotConfiguredError) return error.message;
  if (error instanceof Error) return `Could not save: ${error.message}`;
  return 'Could not save. Try again.';
}

/** The public site reads content from the database, so every change clears its cache. */
function refreshSite() {
  revalidatePath('/', 'layout');
}

// ---------- Login ----------

export async function loginAction(
  _previous: FormState,
  form: FormData
): Promise<FormState> {
  const config = adminConfig();
  if (!config.configured) {
    return { error: 'Admin login is not set up on this server yet.' };
  }

  const email = field(form, 'email').trim().toLowerCase();
  const password = field(form, 'password');
  // Compare both, always, so a wrong email does not reveal anything about the password
  const emailOk = safeEqual(email, config.email);
  const passwordOk = safeEqual(password, config.password);
  if (!emailOk || !passwordOk) {
    return { error: 'Email or password is incorrect.' };
  }

  const jar = await cookies();
  jar.set(SESSION_COOKIE, createSessionToken(config.email, config.secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  redirect(`${ADMIN}/dashboard`);
}

export async function logoutAction() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect(ADMIN);
}

// ---------- Articles ----------

export async function saveArticleAction(
  id: string,
  _previous: FormState,
  form: FormData
): Promise<FormState> {
  await requireAdmin();
  if (id && !UUID.test(id)) return { error: 'Unknown record.' };
  const parsed = articleSchema.safeParse({
    slug: field(form, 'slug').trim(),
    title: field(form, 'title'),
    abstract: field(form, 'abstract'),
    body: field(form, 'body'),
    publishedOn: field(form, 'publishedOn'),
    banner: field(form, 'banner').trim(),
    featured: checked(form, 'featured'),
    published: checked(form, 'published'),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  try {
    await saveArticle(id || null, parsed.data);
  } catch (error) {
    return { error: messageFor(error) };
  }
  refreshSite();
  redirect(`${ADMIN}/articles?saved=1`);
}

export async function deleteArticleAction(form: FormData) {
  await requireAdmin();
  const id = field(form, 'id');
  if (!UUID.test(id))
    redirect(`${ADMIN}/${ADMIN_LIST.deleteArticleAction}?error=Unknown%20record.`);
  try {
    await deleteArticle(id);
  } catch (error) {
    redirect(`${ADMIN}/articles?error=${encodeURIComponent(messageFor(error))}`);
  }
  refreshSite();
  redirect(`${ADMIN}/articles?deleted=1`);
}

// ---------- Projects ----------

export async function saveProjectAction(
  id: string,
  _previous: FormState,
  form: FormData
): Promise<FormState> {
  await requireAdmin();
  if (id && !UUID.test(id)) return { error: 'Unknown record.' };
  const platforms = form
    .getAll('platforms')
    .filter((value): value is string => typeof value === 'string')
    .filter((value): value is (typeof PLATFORMS)[number] =>
      (PLATFORMS as readonly string[]).includes(value)
    );
  const parsed = projectSchema.safeParse({
    slug: field(form, 'slug').trim(),
    title: field(form, 'title'),
    client: field(form, 'client'),
    year: Number.parseInt(field(form, 'year'), 10),
    summary: field(form, 'summary'),
    services: list(field(form, 'services')),
    platforms,
    url: field(form, 'url').trim(),
    featured: checked(form, 'featured'),
    published: checked(form, 'published'),
    position: Number.parseInt(field(form, 'position') || '0', 10),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  try {
    await saveProject(id || null, parsed.data);
  } catch (error) {
    return { error: messageFor(error) };
  }
  refreshSite();
  redirect(`${ADMIN}/projects?saved=1`);
}

export async function deleteProjectAction(form: FormData) {
  await requireAdmin();
  const id = field(form, 'id');
  if (!UUID.test(id))
    redirect(`${ADMIN}/${ADMIN_LIST.deleteProjectAction}?error=Unknown%20record.`);
  try {
    await deleteProject(id);
  } catch (error) {
    redirect(`${ADMIN}/projects?error=${encodeURIComponent(messageFor(error))}`);
  }
  refreshSite();
  redirect(`${ADMIN}/projects?deleted=1`);
}

// ---------- Research topics ----------

export async function saveResearchAction(
  id: string,
  _previous: FormState,
  form: FormData
): Promise<FormState> {
  await requireAdmin();
  if (id && !UUID.test(id)) return { error: 'Unknown record.' };
  const parsed = researchSchema.safeParse({
    slug: field(form, 'slug').trim(),
    title: field(form, 'title'),
    meta: field(form, 'meta'),
    body: field(form, 'body'),
    position: Number.parseInt(field(form, 'position') || '0', 10),
    published: checked(form, 'published'),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  try {
    await saveResearch(id || null, parsed.data);
  } catch (error) {
    return { error: messageFor(error) };
  }
  refreshSite();
  redirect(`${ADMIN}/research?saved=1`);
}

export async function deleteResearchAction(form: FormData) {
  await requireAdmin();
  const id = field(form, 'id');
  if (!UUID.test(id))
    redirect(`${ADMIN}/${ADMIN_LIST.deleteResearchAction}?error=Unknown%20record.`);
  try {
    await deleteResearch(id);
  } catch (error) {
    redirect(`${ADMIN}/research?error=${encodeURIComponent(messageFor(error))}`);
  }
  refreshSite();
  redirect(`${ADMIN}/research?deleted=1`);
}
