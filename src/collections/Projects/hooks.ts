import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

/* Bay Icon: refresh the pages that show projects or events after a change. */
const refresh = (folder: string, ...slugs: (string | null | undefined)[]) => {
  revalidatePath('/')
  revalidatePath('/[slug]', 'page')
  slugs.forEach((s) => s && revalidatePath(`/${folder}/${s}`))
}

const changed =
  (folder: string): CollectionAfterChangeHook =>
  ({ doc, previousDoc, req }) => {
    if (!req.context.disableRevalidate) refresh(folder, doc?.slug, previousDoc?.slug)
    return doc
  }
const deleted =
  (folder: string): CollectionAfterDeleteHook =>
  ({ doc, req }) => {
    if (!req.context.disableRevalidate) refresh(folder, doc?.slug)
    return doc
  }

export const revalidateProject = changed('projects')
export const revalidateProjectDelete = deleted('projects')
export const revalidateEvent = changed('events')
export const revalidateEventDelete = deleted('events')
