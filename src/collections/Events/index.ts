import type { CollectionConfig } from 'payload'

import { slugField } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { plainText, textField } from '../../blocks/page/fields'
import { demoField } from '../../fields/demoField'
import { metaTab } from '../../fields/metaTab'
import { HOTEL_GROUP } from '../../lib/hotel/constants'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateEvent, revalidateEventDelete } from '../Projects/hooks'

/* Bay Icon: investor events. Page: /events/<slug>, list: the "Investor events" page section. */
export const Events: CollectionConfig<'events'> = {
  slug: 'events',
  labels: { singular: 'Investor event', plural: 'Investor events' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultPopulate: { title: true, slug: true, date: true },
  admin: {
    group: HOTEL_GROUP,
    useAsTitle: 'title',
    defaultColumns: ['title', 'date', 'venue', '_status', 'actions'],
    description: 'Briefings, site tours and meetings for investors. Without a date the website says "Date to be announced".',
    livePreview: {
      url: ({ data, req }) => generatePreviewPath({ slug: data?.slug, collection: 'events', req }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'events', req }),
  },
  defaultSort: 'order',
  fields: [
    { name: 'title', type: 'text', label: 'Event name', required: true, localized: true },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Event',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'date',
                  type: 'date',
                  label: 'Date',
                  admin: {
                    width: '34%',
                    date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
                    description: 'Empty = "Date to be announced".',
                  },
                },
                plainText('time', 'Time', { width: '33%', placeholder: '10:30 am – 1:30 pm' }),
                plainText('venue', 'Venue', { width: '33%', placeholder: 'Venue to be announced' }),
              ],
            },
            textField('excerpt', 'Short text', undefined, 2),
            textField('text', 'About the event', undefined, 6),
            { name: 'cover', type: 'upload', relationTo: 'media', label: 'Picture' },
            {
              name: 'videoUrl',
              type: 'text',
              label: 'YouTube video (optional)',
              admin: { placeholder: 'https://www.youtube.com/watch?v=…' },
            },
          ],
        },
        {
          label: 'Programme',
          fields: [
            {
              name: 'programme',
              type: 'array',
              label: 'Programme',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    plainText('time', 'Time', { width: '30%', placeholder: '10:30 am' }),
                    plainText('title', 'Title', { required: true, width: '70%' }),
                  ],
                },
                textField('text', 'Text', undefined, 2),
              ],
            },
            {
              name: 'form',
              type: 'relationship',
              relationTo: 'forms',
              label: 'Registration form',
              admin: { description: 'The event name is sent with the form.' },
            },
          ],
        },
        metaTab,
      ],
    },
    {
      name: 'order',
      type: 'number',
      label: 'Order',
      admin: { position: 'sidebar', description: 'Smaller numbers come first.' },
    },
    {
      name: 'actions',
      type: 'ui',
      label: 'Actions',
      admin: {
        components: { Cell: '@/components/admin/ProjectListCells#ListActionsCell', Field: false },
      },
    },
    demoField,
    slugField(),
  ],
  hooks: {
    afterChange: [revalidateEvent],
    afterDelete: [revalidateEventDelete],
  },
  versions: { drafts: true, maxPerDoc: 20 },
}
