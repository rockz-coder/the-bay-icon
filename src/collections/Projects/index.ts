import type { CollectionConfig } from 'payload'

import { slugField } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { plainText, textField } from '../../blocks/page/fields'
import { demoField } from '../../fields/demoField'
import { metaTab } from '../../fields/metaTab'
import { HOTEL_GROUP } from '../../lib/hotel/constants'
import { RINGS, SHOWS, TOUR_PLACES } from '../../lib/hotel/tour'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateProject, revalidateProjectDelete } from './hooks'

/*
 * Bay Icon: one document per project (Sugandha, Kolatoli, Sabrang City).
 * Page: /projects/<slug>. An empty part is not shown on the website.
 */
export const Projects: CollectionConfig<'projects'> = {
  slug: 'projects',
  labels: { singular: 'Project', plural: 'Projects' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultPopulate: { title: true, slug: true, place: true },
  admin: {
    group: HOTEL_GROUP,
    useAsTitle: 'title',
    defaultColumns: ['title', 'place', 'stage', '_status', 'actions'],
    description: 'The projects with their own page. An empty part is not shown on the website.',
    livePreview: {
      url: ({ data, req }) => generatePreviewPath({ slug: data?.slug, collection: 'projects', req }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'projects', req }),
  },
  defaultSort: 'order',
  fields: [
    { name: 'title', type: 'text', label: 'Project name', required: true, localized: true },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Top of the page',
          fields: [
            {
              type: 'row',
              fields: [
                plainText('place', 'Place', { width: '50%', placeholder: 'Sugandha Point, Cox’s Bazar' }),
                {
                  name: 'stage',
                  type: 'select',
                  label: 'Stage',
                  required: true,
                  defaultValue: 'open',
                  admin: { width: '50%' },
                  options: [
                    { label: 'Shares open', value: 'open' },
                    { label: 'Pre-launch', value: 'launch' },
                    { label: 'Completed', value: 'done' },
                  ],
                },
              ],
            },
            {
              name: 'heading',
              type: 'textarea',
              label: 'Big heading',
              localized: true,
              required: true,
              admin: { rows: 2, description: 'New line = new line. Words between *stars* get the gold colour.' },
            },
            textField('intro', 'Text under the heading', undefined, 3),
            {
              name: 'numbers',
              // Payload keeps the table name "projects_numbers" for itself
              dbName: 'projects_figures',
              type: 'array',
              label: 'Big numbers',
              maxRows: 5,
              fields: [
                {
                  type: 'row',
                  fields: [
                    plainText('value', 'Number', { required: true, width: '40%', placeholder: '522' }),
                    plainText('label', 'Text', { required: true, width: '60%', placeholder: 'rooms and suites' }),
                  ],
                },
                // Bay Icon: a click on the number shows it on the building
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'show',
                      type: 'select',
                      label: 'Shows on the 3D building',
                      options: SHOWS,
                      admin: { width: '40%' },
                    },
                    plainText('note', 'Small text on the building', { width: '60%', placeholder: '65,340 square feet' }),
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'cardImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Main picture (cards and sharing)',
                  admin: { width: '50%' },
                },
                {
                  name: 'cardImage2',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Second picture (big, in the story)',
                  admin: { width: '50%' },
                },
              ],
            },
            textField('summary', 'Short text for cards', undefined, 2),
          ],
        },
        {
          label: 'Story',
          fields: [
            { name: 'storyHeading', type: 'textarea', label: 'Heading', localized: true, admin: { rows: 2 } },
            textField('story', 'Text', undefined, 6),
            {
              name: 'pillars',
              type: 'array',
              label: 'Ideas behind the project',
              admin: { initCollapsed: true },
              fields: [plainText('title', 'Title', { required: true }), textField('text', 'Text', undefined, 3)],
            },
          ],
        },
        {
          label: '3D tour',
          fields: [
            {
              name: 'tour',
              type: 'array',
              label: 'Stops of the camera',
              maxRows: 7,
              admin: {
                initCollapsed: true,
                description:
                  'The camera goes round the building from stop to stop. Every stop has its own words and up to three notes with a thin line to the building. Sabrang City uses its zones instead.',
              },
              fields: [
                {
                  name: 'place',
                  type: 'select',
                  label: 'Camera place',
                  required: true,
                  options: TOUR_PLACES,
                },
                plainText('title', 'Title', { required: true }),
                textField('text', 'Text', undefined, 3),
                {
                  name: 'notes',
                  type: 'array',
                  label: 'Notes on the building',
                  maxRows: 3,
                  admin: {
                    description: 'Which part a note points to depends on the camera place (first, second, third).',
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        plainText('label', 'Name', { required: true, width: '45%' }),
                        plainText('value', 'Small text', { width: '55%' }),
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Places & zones',
          fields: [
            {
              name: 'spaces',
              type: 'array',
              label: 'Places in the hotel',
              admin: { initCollapsed: true, description: 'Picture and words side by side.' },
              fields: [
                plainText('title', 'Title', { required: true }),
                textField('text', 'Text', undefined, 2),
                textField('details', 'Short facts, one per line', undefined, 3),
                { name: 'image', type: 'upload', relationTo: 'media', label: 'Picture', required: true },
                {
                  name: 'image2',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Small round picture (a detail)',
                },
                {
                  name: 'ring',
                  type: 'select',
                  label: 'Gold ring on the 3D building (first screen)',
                  options: RINGS,
                  admin: { description: 'A click on the ring opens this picture and text. Empty = no ring.' },
                },
              ],
            },
            {
              name: 'zones',
              type: 'array',
              label: 'Zones of the city',
              maxRows: 5,
              admin: {
                initCollapsed: true,
                description:
                  'Only for Sabrang City. Same order as in the 3D model: hotels, studio apartments, villas, amusement park, central park.',
              },
              fields: [
                plainText('title', 'Title', { required: true }),
                textField('text', 'Text', undefined, 2),
                { name: 'image', type: 'upload', relationTo: 'media', label: 'Picture' },
              ],
            },
            {
              name: 'gallery',
              type: 'array',
              label: 'More pictures',
              admin: { initCollapsed: true },
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media', required: true },
                plainText('caption', 'Caption'),
              ],
            },
          ],
        },
        {
          label: 'Facts & location',
          fields: [
            {
              name: 'facts',
              type: 'array',
              label: 'Facts',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    plainText('label', 'Label', { required: true, width: '40%' }),
                    plainText('value', 'Value', { required: true, width: '60%' }),
                  ],
                },
              ],
            },
            { name: 'placeHeading', type: 'textarea', label: 'Location heading', localized: true, admin: { rows: 2 } },
            textField('placeText', 'Location text', undefined, 2),
            {
              name: 'places',
              type: 'array',
              label: 'Nearby places',
              maxRows: 6,
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    plainText('name', 'Place', { required: true, width: '60%' }),
                    plainText('distance', 'Distance / time', { width: '40%', placeholder: 'Short walk' }),
                  ],
                },
              ],
            },
            {
              name: 'mapUrl',
              type: 'text',
              label: 'Google Maps link (optional)',
              admin: { placeholder: 'https://maps.google.com/?q=…' },
            },
          ],
        },
        {
          label: 'Questions & form',
          fields: [
            {
              name: 'faq',
              type: 'array',
              label: 'Questions',
              admin: { initCollapsed: true },
              fields: [plainText('title', 'Question', { required: true }), textField('text', 'Answer', undefined, 3)],
            },
            { name: 'formHeading', type: 'textarea', label: 'Form heading', localized: true, admin: { rows: 2 } },
            textField('formText', 'Text next to the form', undefined, 2),
            {
              name: 'form',
              type: 'relationship',
              relationTo: 'forms',
              label: 'Form',
              admin: { description: 'The project name is sent with the form.' },
            },
          ],
        },
        metaTab,
      ],
    },
    {
      name: 'model',
      type: 'select',
      label: '3D model',
      required: true,
      defaultValue: 'none',
      admin: { position: 'sidebar', description: 'A new building needs a new 3D model from the developer.' },
      options: [
        { label: 'Sugandha hotel', value: 'sugandha' },
        { label: 'Kolatoli hotel', value: 'kolatoli' },
        { label: 'Sabrang City', value: 'sabrang' },
        { label: 'No model (the coast)', value: 'none' },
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
    afterChange: [revalidateProject],
    afterDelete: [revalidateProjectDelete],
  },
  versions: { drafts: true, maxPerDoc: 20 },
}
