import Link from 'next/link'
import React from 'react'

import { Media } from '@/components/Media'
import type { Story } from '@/lib/hotel/content'
import { getRoomTypeTitles } from '@/lib/hotel/data'
import type { Form } from '@/payload-types'

import { LeadForm, type SimpleFormField } from '../pageBlocks/LeadForm'
import { asMedia } from '../pageBlocks/text'

/* Bay Icon: cards that several pages use. */

const FIELD_TYPES = ['text', 'email', 'textarea', 'select', 'number', 'checkbox']

const toFormFields = (form: Form): SimpleFormField[] =>
  (form.fields || [])
    .filter((f) => FIELD_TYPES.includes(f.blockType) && 'name' in f && f.name)
    .map((f) => {
      const field = f as {
        blockType: string
        name: string
        label?: string | null
        required?: boolean | null
        defaultValue?: unknown
        options?: { label: string; value: string }[] | null
      }
      return {
        blockType: field.blockType,
        name: field.name,
        label: field.label ?? null,
        required: field.required ?? false,
        defaultValue:
          typeof field.defaultValue === 'string' || typeof field.defaultValue === 'number'
            ? String(field.defaultValue)
            : null,
        options: field.options?.map((o) => ({ label: o.label, value: o.value })) ?? null,
      }
    })

/** A Form Builder form on a white card. `fixed` is sent with every message (project, event). */
export const FormCard: React.FC<{
  form: unknown
  fixed?: Record<string, string>
  heading?: string | null
  submitLabel?: string | null
  note?: string | null
  successTitle?: string | null
  successText?: string | null
}> = async ({ form: value, ...rest }) => {
  const form = value && typeof value === 'object' ? (value as Form) : null
  if (!form) return null
  const fields = toFormFields(form).filter((f) => !rest.fixed?.[f.name])
  const rooms = fields.some((f) => f.name === 'property' || f.name === 'room')
    ? await getRoomTypeTitles()
    : []
  return (
    <div className="bd-card bd-form">
      <LeadForm fields={fields} formId={form.id} properties={rooms} {...rest} />
    </div>
  )
}

export const StoryGrid: React.FC<{ stories: Story[] }> = ({ stories }) => (
  <ul className="bd-stories">
    {stories.map((s) => {
      const image = asMedia(s.heroImage) || asMedia(s.meta?.image)
      return (
        <li className="rv" key={s.id}>
          <Link href={`/posts/${s.slug}`}>
            <div>
              {image && (
                <Media
                  fill
                  imgClassName="bd-cover"
                  resource={image}
                  size="(max-width: 700px) 92vw, 760px"
                />
              )}
            </div>
            <h3>{s.title}</h3>
            {s.meta?.description && <p>{s.meta.description}</p>}
          </Link>
        </li>
      )
    })}
  </ul>
)
