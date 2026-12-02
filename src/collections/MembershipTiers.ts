import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { demoField } from '../fields/demoField'
import { HOTEL_GROUP } from '../lib/hotel/constants'
import { revalidateHotel } from './RoomTypes/hooks'

/*
 * Bay Icon: Club Membership levels from the brochure (Silver 300 … Icon 5000).
 * The number is the square feet a buyer must own to get that level.
 */
export const MembershipTiers: CollectionConfig<'membership-tiers'> = {
  slug: 'membership-tiers',
  labels: { singular: 'Membership level', plural: 'Membership levels' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: HOTEL_GROUP,
    useAsTitle: 'name',
    defaultColumns: ['name', 'minSqft', 'personalDiscount', 'referralReward', 'updatedAt'],
    description: 'Club Membership levels. Shown on the Membership page, the square-feet calculator and room pages.',
  },
  defaultSort: 'minSqft',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'Level name',
          required: true,
          localized: true,
          admin: { width: '40%', placeholder: 'Gold' },
        },
        {
          name: 'minSqft',
          type: 'number',
          label: 'Needs (sft owned)',
          required: true,
          min: 0,
          admin: { width: '30%', description: 'e.g. 600 for "Gold (600)".' },
        },
        {
          name: 'color',
          type: 'text',
          label: 'Card colour',
          admin: { width: '30%', placeholder: '#C9A646', description: 'Used when there is no card image.' },
        },
      ],
    },
    {
      name: 'tagline',
      type: 'text',
      label: 'Headline',
      localized: true,
      admin: { placeholder: 'Enhanced Benefits & Premium Stays' },
    },
    {
      name: 'cardImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Card image',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'personalDiscount',
          type: 'number',
          label: 'Personal discount (%)',
          min: 0,
          max: 100,
          admin: { width: '25%' },
        },
        {
          name: 'freeNights',
          type: 'number',
          label: 'Free nights per year',
          min: 0,
          admin: { width: '25%' },
        },
        {
          name: 'referralDiscount',
          type: 'number',
          label: 'Referral discount for clients (%)',
          min: 0,
          max: 100,
          admin: { width: '25%' },
        },
        {
          name: 'referralReward',
          type: 'number',
          label: 'Referral reward (%)',
          min: 0,
          max: 100,
          admin: { width: '25%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'freeNightsNote',
          type: 'text',
          label: 'Free nights note',
          localized: true,
          admin: { width: '50%', placeholder: '(3 times a year)' },
        },
        {
          name: 'groupDiscount',
          type: 'text',
          label: 'Discount at group hotels',
          localized: true,
          admin: { width: '50%', placeholder: '20%–30% at all Pushpodhara Group hotels & resorts' },
        },
      ],
    },
    {
      name: 'summary',
      type: 'textarea',
      label: 'What members enjoy',
      localized: true,
    },
    {
      name: 'perks',
      type: 'array',
      label: 'Key perks (short)',
      admin: { initCollapsed: true, description: 'Short points for the comparison list, e.g. "Airport pick-up".' },
      fields: [{ name: 'text', type: 'text', required: true, localized: true }],
    },
    demoField,
  ],
  hooks: {
    afterChange: [revalidateHotel],
    afterDelete: [revalidateHotel],
  },
}
