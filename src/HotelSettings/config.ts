import type { GlobalConfig } from 'payload'

import { revalidateHotel } from '../collections/RoomTypes/hooks'
import { HOTEL_GROUP } from '../lib/hotel/constants'

/*
 * Bay Icon: one place for the hotel facts, square-feet share prices and the
 * amenities list. Used by the home page, room pages and calculators.
 */
export const HotelSettings: GlobalConfig = {
  slug: 'hotel-settings',
  label: 'Hotel settings',
  access: { read: () => true },
  admin: { group: HOTEL_GROUP },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Square-feet share',
          description: 'People can buy a number of square feet (e.g. 50 or 100 sft) instead of a whole room.',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'pricePerSqft',
                  type: 'number',
                  label: 'Price per sft (৳)',
                  min: 0,
                  admin: { width: '34%' },
                },
                {
                  name: 'minSqft',
                  type: 'number',
                  label: 'Smallest share (sft)',
                  defaultValue: 50,
                  min: 1,
                  admin: { width: '33%' },
                },
                {
                  name: 'stepSqft',
                  type: 'number',
                  label: 'Step (sft)',
                  defaultValue: 50,
                  min: 1,
                  admin: { width: '33%', description: 'The slider moves by this much.' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'maxSqft',
                  type: 'number',
                  label: 'Largest on the slider (sft)',
                  defaultValue: 5000,
                  min: 1,
                  admin: { width: '34%' },
                },
                {
                  name: 'returnMin',
                  type: 'number',
                  label: 'Yearly revenue from (%)',
                  defaultValue: 15,
                  admin: { width: '33%' },
                },
                {
                  name: 'returnMax',
                  type: 'number',
                  label: 'Yearly revenue to (%)',
                  defaultValue: 25,
                  admin: { width: '33%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'downPaymentPercent',
                  type: 'number',
                  label: 'Down payment (%)',
                  defaultValue: 30,
                  min: 0,
                  max: 100,
                  admin: { width: '34%' },
                },
                {
                  name: 'installmentMonths',
                  type: 'number',
                  label: 'Instalments (months)',
                  defaultValue: 24,
                  min: 0,
                  admin: { width: '33%', description: '0 = no instalment plan.' },
                },
                {
                  name: 'ownerSharePercent',
                  type: 'number',
                  label: 'Owner share of room income (%)',
                  defaultValue: 50,
                  min: 0,
                  max: 100,
                  admin: { width: '33%', description: 'Used by the room income example.' },
                },
              ],
            },
            {
              name: 'quickPicks',
              type: 'array',
              label: 'Quick buttons (sft)',
              admin: { initCollapsed: true },
              fields: [{ name: 'sqft', type: 'number', required: true, min: 1 }],
            },
            {
              name: 'samplePrices',
              type: 'checkbox',
              label: 'The prices are examples',
              defaultValue: true,
              admin: {
                description:
                  'Shows a small line next to every price: "Sample price". Take the tick away when the real prices are in.',
              },
            },
            {
              name: 'disclaimer',
              type: 'textarea',
              label: 'Small print under the calculators',
              localized: true,
            },
          ],
        },
        {
          label: 'Project facts',
          fields: [
            {
              name: 'facts',
              type: 'array',
              label: 'Facts',
              admin: { initCollapsed: true, description: 'Shown as "Project highlights" (label + value).' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true, localized: true, admin: { width: '40%' } },
                    { name: 'value', type: 'text', required: true, localized: true, admin: { width: '60%' } },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'handover',
                  type: 'text',
                  label: 'Expected completion',
                  localized: true,
                  admin: { width: '50%', placeholder: 'March 2026' },
                },
                {
                  name: 'floors',
                  type: 'text',
                  label: 'Floors',
                  admin: { width: '50%', placeholder: 'B+G+13' },
                },
              ],
            },
            {
              name: 'address',
              type: 'textarea',
              label: 'Hotel address',
              localized: true,
            },
            {
              name: 'mapEmbedUrl',
              type: 'text',
              label: 'Google Maps embed link',
              admin: { description: 'Google Maps → Share → Embed a map → copy the src link.' },
            },
          ],
        },
        {
          label: 'Room amenities',
          fields: [
            {
              name: 'amenities',
              type: 'array',
              label: 'In every room',
              admin: { initCollapsed: true },
              fields: [{ name: 'text', type: 'text', required: true, localized: true }],
            },
            {
              name: 'comforts',
              type: 'array',
              label: 'Bed & bath comforts',
              admin: { initCollapsed: true },
              fields: [{ name: 'text', type: 'text', required: true, localized: true }],
            },
            {
              name: 'bedSizes',
              type: 'array',
              label: 'Bed sizes',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true, localized: true, admin: { width: '50%' } },
                    { name: 'size', type: 'text', required: true, admin: { width: '50%', placeholder: '180 × 203 cm' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Room page forms',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'reserveForm',
                  type: 'relationship',
                  relationTo: 'forms',
                  label: 'Reserve form',
                  admin: { width: '50%', description: 'Sent from the "Reserve this room" card.' },
                },
                {
                  name: 'enquiryForm',
                  type: 'relationship',
                  relationTo: 'forms',
                  label: 'Enquiry form',
                  admin: { width: '50%', description: '"Ask about this room" + square-feet requests.' },
                },
              ],
            },
            {
              name: 'reserveHours',
              type: 'number',
              label: 'Hold time (hours)',
              defaultValue: 48,
              admin: { description: 'Shown as "We hold the room for 48 hours".' },
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateHotel],
  },
}
