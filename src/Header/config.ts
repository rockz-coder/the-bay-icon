import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateHeader } from './hooks/revalidateHeader'

export const Header: GlobalConfig = {
  slug: 'header',
  access: {
    read: () => true,
  },
  fields: [
    // Goldeneye: the header settings are split into tabs. Unnamed tabs keep the data flat,
    // so the template's original `navItems` field keeps the same name.
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Top bar',
          fields: [
            {
              name: 'topBar',
              type: 'group',
              label: false,
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Show the dark top bar',
                  defaultValue: true,
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'offerBadge',
                      type: 'text',
                      label: 'Offer badge',
                      localized: true,
                      defaultValue: 'NEW',
                      admin: { width: '20%' },
                    },
                    {
                      name: 'offerText',
                      type: 'text',
                      label: 'Offer text',
                      localized: true,
                      defaultValue:
                        'Own a room at Bay Icon, Sugandha Point — completion March 2026',
                      admin: { width: '80%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'offerLinkLabel',
                      type: 'text',
                      label: 'Offer link text',
                      localized: true,
                      defaultValue: 'See details',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'offerLinkUrl',
                      type: 'text',
                      label: 'Offer link URL',
                      admin: { width: '50%', placeholder: '/rooms' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'contact',
              type: 'group',
              label: 'Contact',
              admin: {
                description: 'Shown in the top bar and in the mobile menu.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'phone',
                      type: 'text',
                      label: 'Phone',
                      defaultValue: '+880 2-48815075',
                      admin: { width: '33%' },
                    },
                    {
                      name: 'email',
                      type: 'email',
                      label: 'Email',
                      defaultValue: 'info@thebayicon.com',
                      admin: { width: '33%' },
                    },
                    {
                      name: 'whatsapp',
                      type: 'text',
                      label: 'WhatsApp number',
                      defaultValue: '8801700000000',
                      admin: {
                        width: '33%',
                        description: 'Digits only, with country code (used for wa.me link).',
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Navigation',
          fields: [
            {
              name: 'navItems',
              type: 'array',
              fields: [
                link({
                  appearances: false,
                }),
              ],
              maxRows: 8,
              // Goldeneye: starting menu from the design (edit freely in the admin).
              defaultValue: [
                { link: { type: 'custom', url: '/rooms', label: 'Rooms' } },
                { link: { type: 'custom', url: '/own-by-sqft', label: 'Own by sq ft' } },
                { link: { type: 'custom', url: '/membership', label: 'Membership' } },
                { link: { type: 'custom', url: '/about', label: 'The hotel' } },
                { link: { type: 'custom', url: '/contact', label: 'Contact' } },
              ],
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: '@/Header/RowLabel#RowLabel',
                },
              },
            },
          ],
        },
        {
          label: 'Button',
          fields: [
            {
              name: 'cta',
              type: 'group',
              label: 'Main button (right side)',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      label: 'Button text',
                      localized: true,
                      defaultValue: 'Talk to an advisor',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'url',
                      type: 'text',
                      label: 'Button URL',
                      defaultValue: '/contact',
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateHeader],
  },
}
