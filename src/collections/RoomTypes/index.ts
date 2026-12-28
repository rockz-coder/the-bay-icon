import type { CollectionConfig } from 'payload'

import { slugField } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { demoField } from '../../fields/demoField'
import {
  HOTEL_GROUP,
  bedOptions,
  shareSplitOptions,
  unitStatusOptions,
  viewOptions,
} from '../../lib/hotel/constants'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateRoomType, revalidateRoomTypeDelete, syncUnitCounts } from './hooks'

/*
 * Bay Icon: one document per room type from the brochure table
 * ("Ocean Lite", "Coastal Standard", …). Its rooms (units) are listed inside,
 * each with Available / Reserved / Sold — the website shows the live numbers.
 */
export const RoomTypes: CollectionConfig<'room-types'> = {
  slug: 'room-types',
  labels: { singular: 'Room type', plural: 'Room types' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    sizeSqft: true,
    bedType: true,
    view: true,
    featuredImage: true,
  },
  admin: {
    group: HOTEL_GROUP,
    useAsTitle: 'title',
    defaultColumns: ['title', 'sizeSqft', 'totalRooms', 'bedType', '_status', 'actions'],
    description: 'The rooms people can buy or share. Change room status (Available / Reserved / Sold) in the Rooms tab.',
    livePreview: {
      url: ({ data, req }) => generatePreviewPath({ slug: data?.slug, collection: 'room-types', req }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'room-types', req }),
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Room name',
      required: true,
      localized: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Details',
          fields: [
            {
              name: 'tagline',
              type: 'text',
              label: 'Short line',
              localized: true,
              admin: { placeholder: 'King room with a sea-facing balcony' },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'sizeSqft',
                  type: 'number',
                  label: 'Size (sft)',
                  required: true,
                  min: 1,
                  admin: { width: '25%' },
                },
                {
                  name: 'totalRooms',
                  type: 'number',
                  label: 'Number of rooms',
                  required: true,
                  min: 0,
                  admin: {
                    width: '25%',
                    description: 'From the brochure table. The Rooms tab can list each room.',
                  },
                },
                {
                  name: 'bedType',
                  type: 'select',
                  label: 'Bed',
                  required: true,
                  defaultValue: 'king',
                  options: [...bedOptions],
                  admin: { width: '25%' },
                },
                {
                  name: 'view',
                  type: 'select',
                  label: 'View',
                  required: true,
                  defaultValue: 'sea',
                  options: [...viewOptions],
                  admin: { width: '25%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'price',
                  type: 'number',
                  label: 'Price of one whole room (৳)',
                  min: 0,
                  admin: {
                    width: '34%',
                    description: 'Empty = size × price per sft (Hotel settings).',
                  },
                },
                {
                  name: 'nightlyRate',
                  type: 'number',
                  label: 'Expected room rate per night (৳)',
                  min: 0,
                  admin: { width: '33%', description: 'Used by the income example.' },
                },
                {
                  name: 'shareSplits',
                  type: 'select',
                  label: 'Ways to own',
                  hasMany: true,
                  defaultValue: ['100', '50', '25'],
                  options: [...shareSplitOptions],
                  admin: { width: '33%' },
                },
              ],
            },
            {
              name: 'summary',
              type: 'textarea',
              label: 'Short description',
              localized: true,
            },
            {
              name: 'highlights',
              type: 'array',
              label: 'Highlights',
              admin: { initCollapsed: true, description: 'Short points shown with icons, e.g. "Private balcony".' },
              fields: [{ name: 'text', type: 'text', required: true, localized: true }],
            },
          ],
        },
        {
          label: 'Photos',
          fields: [
            {
              name: 'featuredImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Main photo',
            },
            {
              name: 'gallery',
              type: 'array',
              label: 'More photos',
              admin: { initCollapsed: true },
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media', required: true },
                { name: 'caption', type: 'text', localized: true },
              ],
            },
          ],
        },
        {
          label: 'Rooms',
          description:
            'Each room of this type. The website shows them floor by floor and counts what is still available.',
          fields: [
            {
              name: 'units',
              type: 'array',
              label: 'Rooms',
              labels: { singular: 'Room', plural: 'Rooms' },
              admin: {
                initCollapsed: true,
                components: { RowLabel: '@/components/admin/UnitRowLabel#UnitRowLabel' },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'code',
                      type: 'text',
                      label: 'Room no.',
                      required: true,
                      admin: { width: '33%', placeholder: '1204' },
                    },
                    {
                      name: 'floor',
                      type: 'number',
                      label: 'Floor',
                      required: true,
                      min: 0,
                      admin: { width: '33%' },
                    },
                    {
                      name: 'status',
                      type: 'select',
                      label: 'Status',
                      required: true,
                      defaultValue: 'available',
                      options: [...unitStatusOptions],
                      admin: { width: '34%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'project',
      type: 'relationship',
      relationTo: 'projects',
      label: 'Project',
      admin: { position: 'sidebar', description: 'The hotel this room is in.' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Show first',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'sortOrder',
      type: 'number',
      label: 'Order',
      admin: { position: 'sidebar', description: 'Smaller numbers come first.' },
    },
    {
      name: 'actions',
      type: 'ui',
      label: 'Actions',
      admin: {
        components: {
          Cell: '@/components/admin/ProjectListCells#ListActionsCell',
          Field: false,
        },
      },
    },
    // Counted from the Rooms tab when saving (used by lists, filters and the dashboard)
    ...(['availableCount', 'reservedCount', 'soldCount'] as const).map((name) => ({
      name,
      type: 'number' as const,
      admin: { hidden: true },
    })),
    demoField,
    slugField(),
  ],
  hooks: {
    beforeChange: [syncUnitCounts],
    afterChange: [revalidateRoomType],
    afterDelete: [revalidateRoomTypeDelete],
  },
  versions: {
    drafts: true,
    maxPerDoc: 20,
  },
}
