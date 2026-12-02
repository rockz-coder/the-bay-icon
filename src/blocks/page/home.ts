import type { Block } from 'payload'

import {
  eyebrowField,
  headingField,
  plainText,
  simpleLink,
  textField,
} from './fields'

/*
 * Goldeneye: page blocks from the Home design (01 · Home). Reusable on any page.
 */

/* ---------------- Bento tiles ---------------- */
export const BENTO_ICONS = [
  'dumbbell',
  'shield',
  'bolt',
  'car',
  'home',
  'child',
  'tree',
  'water',
  'wifi',
  'lift',
] as const

export const GeBentoBlock: Block = {
  slug: 'geBento',
  interfaceName: 'GeBentoBlock',
  labels: { singular: 'Tiles (amenities)', plural: 'Tiles (amenities)' },
  fields: [
    headingField('Everything you need, a lift ride away.'),
    textField('text', 'Text next to the heading (optional)', undefined, 2),
    {
      name: 'tiles',
      type: 'array',
      label: 'Tiles',
      minRows: 1,
      maxRows: 12,
      admin: {
        initCollapsed: true,
        description: 'A tile with an image shows the image with the text on it.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('title', 'Title', { required: true, width: '50%' }),
            {
              name: 'size',
              type: 'select',
              label: 'Size',
              defaultValue: 'normal',
              admin: { width: '25%' },
              options: [
                { label: 'Normal', value: 'normal' },
                { label: 'Wide', value: 'wide' },
                { label: 'Tall', value: 'tall' },
                { label: 'Big (wide + tall)', value: 'big' },
              ],
            },
            {
              name: 'color',
              type: 'select',
              label: 'Colour',
              defaultValue: 'white',
              admin: { width: '25%' },
              options: [
                { label: 'White', value: 'white' },
                { label: 'Sand', value: 'sand' },
                { label: 'Navy', value: 'navy' },
              ],
            },
          ],
        },
        {
          name: 'text',
          type: 'textarea',
          label: 'Text',
          localized: true,
          admin: { rows: 2 },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              label: 'Image (optional)',
              admin: { width: '50%' },
            },
            {
              name: 'icon',
              type: 'select',
              label: 'Icon (tiles without image)',
              defaultValue: 'home',
              admin: { width: '50%' },
              options: BENTO_ICONS.map((v) => ({ label: v, value: v })),
            },
          ],
        },
      ],
    },
  ],
}

/* ---------------- Video banner ---------------- */
export const GeVideoBlock: Block = {
  slug: 'geVideo',
  interfaceName: 'GeVideoBlock',
  labels: { singular: 'Video banner', plural: 'Video banners' },
  fields: [
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Background image',
      required: true,
    },
    {
      name: 'videoUrl',
      type: 'text',
      label: 'Video link (YouTube or other)',
      admin: {
        description: 'YouTube links play in a pop-up; other links open in a new tab.',
      },
    },
    eyebrowField('Virtual tour · 4 min'),
    headingField('Walk through your future home before it’s built.'),
    {
      name: 'chips',
      type: 'array',
      label: 'Small labels (optional)',
      maxRows: 6,
      admin: { initCollapsed: true },
      fields: [plainText('text', 'Text', { required: true })],
    },
    simpleLink('link', 'Button (optional)'),
  ],
}

/* ---------------- EMI calculator ---------------- */
export const GeEmiBlock: Block = {
  slug: 'geEmi',
  interfaceName: 'GeEmiBlock',
  labels: { singular: 'EMI calculator', plural: 'EMI calculators' },
  fields: [
    eyebrowField('EMI & payment plan'),
    headingField('Know your monthly number before you visit.'),
    {
      type: 'row',
      fields: [
        {
          name: 'price',
          type: 'number',
          label: 'Start price (৳)',
          defaultValue: 12000000,
          admin: { width: '25%' },
        },
        {
          name: 'down',
          type: 'number',
          label: 'Start down payment (%)',
          defaultValue: 20,
          admin: { width: '25%' },
        },
        {
          name: 'years',
          type: 'number',
          label: 'Start years',
          defaultValue: 15,
          admin: { width: '25%' },
        },
        {
          name: 'rate',
          type: 'number',
          label: 'Start rate (%)',
          defaultValue: 10,
          admin: { width: '25%', step: 0.25 },
        },
      ],
    },
    plainText('note', 'Small note (optional)', {
      placeholder: 'Indicative only. Partner bank rates 9.0–11.5%.',
    }),
    simpleLink('link', 'Button (optional)'),
  ],
}

/* ---------------- Comparison table ---------------- */
export const GeCompareBlock: Block = {
  slug: 'geCompare',
  interfaceName: 'GeCompareBlock',
  labels: { singular: 'Comparison table', plural: 'Comparison tables' },
  fields: [
    eyebrowField('Why Bay Icon'),
    headingField('What’s in writing, not in the brochure.'),
    textField('text', 'Text', undefined, 2),
    {
      type: 'row',
      fields: [
        plainText('colA', 'Middle column title', {
          width: '50%',
          placeholder: 'Typical market practice',
        }),
        plainText('colB', 'Highlighted column title', { width: '50%', placeholder: 'Bay Icon' }),
      ],
    },
    {
      name: 'rows',
      type: 'array',
      label: 'Rows',
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('label', 'Row title', { required: true, width: '25%' }),
            plainText('a', 'Middle column', { width: '37%' }),
            plainText('b', 'Highlighted column', { width: '38%' }),
          ],
        },
      ],
    },
  ],
}

/* ---------------- Testimonials ---------------- */
export const GeTestimonialsBlock: Block = {
  slug: 'geTestimonials',
  interfaceName: 'GeTestimonialsBlock',
  labels: { singular: 'Testimonials', plural: 'Testimonials' },
  fields: [
    plainText('heading', 'Small heading', { placeholder: 'What our homeowners say' }),
    {
      name: 'items',
      type: 'array',
      label: 'Testimonials',
      minRows: 1,
      maxRows: 6,
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'quote',
          type: 'textarea',
          label: 'Quote',
          localized: true,
          required: true,
          admin: { rows: 3 },
        },
        {
          type: 'row',
          fields: [
            plainText('name', 'Name', { required: true, width: '50%' }),
            plainText('meta', 'Home / city', {
              width: '50%',
              placeholder: 'Owner, Gold member',
            }),
          ],
        },
        { name: 'photo', type: 'upload', relationTo: 'media', label: 'Photo (optional)' },
      ],
    },
  ],
}

/* ---------------- Moving strip ---------------- */
export const GeMarqueeBlock: Block = {
  slug: 'geMarquee',
  interfaceName: 'GeMarqueeBlock',
  labels: { singular: 'Moving text strip', plural: 'Moving text strips' },
  fields: [
    {
      name: 'items',
      type: 'array',
      label: 'Texts',
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('text', 'Text', { required: true, width: '80%' }),
            {
              name: 'star',
              type: 'checkbox',
              label: 'Gold star',
              defaultValue: false,
              admin: { width: '20%', style: { alignSelf: 'flex-end' } },
            },
          ],
        },
      ],
    },
  ],
}

/* ---------------- Enquiry / site-visit form ---------------- */
export const GeVisitFormBlock: Block = {
  slug: 'geVisitForm',
  interfaceName: 'GeVisitFormBlock',
  labels: { singular: 'Enquiry form (site visit)', plural: 'Enquiry forms (site visit)' },
  fields: [
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      label: 'Form',
      required: true,
      admin: {
        description:
          'Messages arrive in Form Submissions. Special field names: "room" = list of Room types, "date" = the next days as buttons, a required checkbox = consent.',
      },
    },
    plainText('anchor', 'Link name', {
      localized: false,
      placeholder: 'visit',
    }),
    eyebrowField('Schedule a visit'),
    headingField('See it in person. We’ll pick you up.'),
    {
      name: 'points',
      type: 'array',
      label: 'Ticked points (left side)',
      maxRows: 5,
      admin: { initCollapsed: true },
      fields: [plainText('title', 'Title', { required: true }), plainText('text', 'Text')],
    },
    {
      type: 'row',
      fields: [
        plainText('phoneLabel', 'Phone box: small text', {
          width: '33%',
          placeholder: 'Rather talk now?',
        }),
        plainText('phone', 'Phone', {
          width: '33%',
          placeholder: '+880 1700-000000',
          localized: false,
        }),
        plainText('phoneNote', 'Phone box: hours', {
          width: '34%',
          placeholder: 'Sat–Thu, 10am–7pm',
        }),
      ],
    },
    plainText('submitLabel', 'Button text', { placeholder: 'Confirm my visit' }),
    {
      type: 'row',
      fields: [
        plainText('successTitle', 'After sending: title', {
          width: '40%',
          placeholder: 'Visit requested.',
        }),
        plainText('successText', 'After sending: text', {
          width: '60%',
          placeholder: 'Your relationship manager will call you within 2 hours.',
        }),
      ],
    },
  ],
}

/* ---------------- Latest news (posts) ---------------- */
export const GeNewsBlock: Block = {
  slug: 'geNews',
  interfaceName: 'GeNewsBlock',
  labels: { singular: 'Latest news', plural: 'Latest news' },
  fields: [
    headingField('Latest from Bay Icon'),
    simpleLink('link', 'Link next to the heading (optional)'),
    {
      name: 'count',
      type: 'number',
      label: 'How many posts',
      defaultValue: 3,
      min: 1,
      max: 6,
      admin: { description: 'The newest published Posts. Hidden when there are no posts.' },
    },
  ],
}

export const goldeneyeHomeBlocks: Block[] = [
  GeBentoBlock,
  GeVideoBlock,
  GeEmiBlock,
  GeCompareBlock,
  GeTestimonialsBlock,
  GeMarqueeBlock,
  GeVisitFormBlock,
  GeNewsBlock,
]
