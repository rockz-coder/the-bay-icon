import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateFooter } from './hooks/revalidateFooter'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: () => true,
  },
  fields: [
    // Goldeneye: the footer settings are split into tabs. Unnamed tabs keep the data flat,
    // so the template's original `navItems` field keeps the same name (used for the bottom links).
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Newsletter',
          fields: [
            {
              name: 'newsletter',
              type: 'group',
              label: false,
              admin: {
                description:
                  'The sign-up band at the top of the footer. (The form is connected later.)',
              },
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Show the newsletter band',
                  defaultValue: true,
                },
                {
                  name: 'eyebrow',
                  type: 'text',
                  label: 'Small label',
                  localized: true,
                  defaultValue: 'Stay in the loop',
                },
                {
                  name: 'heading',
                  type: 'textarea',
                  label: 'Heading',
                  localized: true,
                  defaultValue:
                    'Construction photos, room releases and member offers, once a month.',
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'placeholder',
                      type: 'text',
                      label: 'Email box placeholder',
                      localized: true,
                      defaultValue: 'Your email address',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'buttonLabel',
                      type: 'text',
                      label: 'Button text',
                      localized: true,
                      defaultValue: 'Subscribe',
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'About & links',
          fields: [
            {
              name: 'about',
              type: 'textarea',
              label: 'Short company text (under the logo)',
              localized: true,
              defaultValue:
                'A 5-star hotel & resort at Sugandha Point, Cox’s Bazar — on 150 decimal of land facing the world’s longest sea beach.',
            },
            {
              name: 'social',
              type: 'array',
              label: 'Social links',
              maxRows: 10,
              defaultValue: [
                { platform: 'facebook', url: 'https://facebook.com' },
                { platform: 'instagram', url: 'https://instagram.com' },
                { platform: 'youtube', url: 'https://youtube.com' },
                { platform: 'linkedin', url: 'https://linkedin.com' },
              ],
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      type: 'select',
                      required: true,
                      admin: { width: '30%' },
                      options: [
                        { label: 'Facebook', value: 'facebook' },
                        { label: 'Instagram', value: 'instagram' },
                        { label: 'YouTube', value: 'youtube' },
                        { label: 'LinkedIn', value: 'linkedin' },
                        // Bay Icon
                        { label: 'X', value: 'x' },
                        { label: 'TikTok', value: 'tiktok' },
                        { label: 'Pinterest', value: 'pinterest' },
                        { label: 'Threads', value: 'threads' },
                      ],
                    },
                    {
                      name: 'url',
                      type: 'text',
                      label: 'URL',
                      required: true,
                      admin: { width: '70%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'columns',
              type: 'array',
              label: 'Link columns',
              maxRows: 3,
              admin: { initCollapsed: true },
              defaultValue: [
                {
                  title: 'Own',
                  links: [
                    { link: { type: 'custom', url: '/rooms', label: 'Rooms & suites' } },
                    { link: { type: 'custom', url: '/own-by-sqft', label: 'Own by square feet' } },
                    { link: { type: 'custom', url: '/membership', label: 'Club Membership' } },
                  ],
                },
                {
                  title: 'Bay Icon',
                  links: [
                    { link: { type: 'custom', url: '/about', label: 'The hotel' } },
                    { link: { type: 'custom', url: '/book-a-visit', label: 'Book a visit' } },
                    { link: { type: 'custom', url: '/contact', label: 'Contact' } },
                  ],
                },
              ],
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'Column title',
                  localized: true,
                  required: true,
                },
                {
                  name: 'links',
                  type: 'array',
                  maxRows: 10,
                  admin: { initCollapsed: true },
                  fields: [
                    link({ appearances: false }),
                    {
                      name: 'highlight',
                      type: 'checkbox',
                      label: 'Show in gold (for "see all" links)',
                      defaultValue: false,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Head office',
          fields: [
            {
              name: 'headOffice',
              type: 'group',
              label: false,
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'Column title',
                  localized: true,
                  defaultValue: 'Head office',
                },
                {
                  name: 'address',
                  type: 'textarea',
                  label: 'Address',
                  localized: true,
                  defaultValue: 'L K Tower-2 (Level-11), 59 & 61 Gulshan South Avenue\nGulshan-1, Dhaka-1212',
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'phone',
                      type: 'text',
                      label: 'Phone',
                      defaultValue: '+880 2-48815075',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'email',
                      type: 'email',
                      label: 'Email',
                      defaultValue: 'info@thebayicon.com',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'hours',
                  type: 'text',
                  label: 'Opening hours',
                  localized: true,
                  defaultValue: 'Sat–Thu, 10:00 am – 7:00 pm',
                },
              ],
            },
          ],
        },
        {
          label: 'Bottom bar',
          fields: [
            {
              name: 'copyright',
              type: 'text',
              label: 'Copyright text',
              localized: true,
              defaultValue: '© 2026 Bay Icon International Hotel & Resort Ltd. Prices and availability subject to change.',
            },
            {
              name: 'wordmark',
              type: 'text',
              label: 'Big background word',
              defaultValue: 'Bay Icon',
              admin: {
                description: 'The very large faded word above the bottom bar. Leave empty to hide.',
              },
            },
            {
              name: 'navItems',
              type: 'array',
              label: 'Bottom links',
              fields: [
                link({
                  appearances: false,
                }),
              ],
              maxRows: 6,
              defaultValue: [
                { link: { type: 'custom', url: '/privacy-policy', label: 'Privacy policy' } },
                { link: { type: 'custom', url: '/terms', label: 'Terms & conditions' } },
                { link: { type: 'custom', url: '/sitemap.xml', label: 'Sitemap' } },
              ],
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: '@/Footer/RowLabel#RowLabel',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
