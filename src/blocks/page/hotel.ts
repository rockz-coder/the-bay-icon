import type { Block } from 'payload'

import { backgroundField, buttonsField, eyebrowField, headingField, plainText, textField } from './fields'

/*
 * Bay Icon: hotel page blocks. They read Room types, Membership levels and
 * Hotel settings live, so numbers stay right everywhere. Reusable on any page.
 */

/* ---------------- Hotel hero ---------------- */
export const GeHotelHeroBlock: Block = {
  slug: 'geHotelHero',
  interfaceName: 'GeHotelHeroBlock',
  labels: { singular: 'Hotel hero (photo + live numbers)', plural: 'Hotel heroes' },
  fields: [
    // Bay Icon: new hero design (HomeHeroNew.tsx); unticked = the classic hero
    {
      name: 'newDesign',
      type: 'checkbox',
      label: 'Use the new hero design',
      admin: {
        description:
          'Ticked = income calculator next to a tall photo. Its button uses the link of the card below. Unticked = the classic hero (large photo with the text on top).',
      },
    },
    eyebrowField('Bay Icon · Sugandha Point, Cox’s Bazar'),
    headingField('Own a room by the\n*world’s longest beach.*', true),
    textField(
      'text',
      'Text',
      'A 5-star hotel & resort on 150 decimal of land. Buy a whole room, a share of one, or just the square feet you want — and enjoy yearly revenue and Club Membership stays.',
    ),
    buttonsField(),
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Photo', required: true },
    {
      name: 'card',
      type: 'group',
      label: '"Now selling" card',
      fields: [
        { name: 'show', type: 'checkbox', label: 'Show the card', defaultValue: true },
        {
          type: 'row',
          fields: [
            plainText('title', 'Card title', { width: '50%', placeholder: 'Now selling' }),
            plainText('linkLabel', 'Link text', { width: '25%', placeholder: 'See rooms' }),
            {
              name: 'linkUrl',
              type: 'text',
              label: 'Link',
              admin: { width: '25%', placeholder: '/rooms' },
            },
          ],
        },
      ],
    },
  ],
}

/* ---------------- Room types ---------------- */
export const GeRoomTypesBlock: Block = {
  slug: 'geRoomTypes',
  interfaceName: 'GeRoomTypesBlock',
  labels: { singular: 'Room types', plural: 'Room types' },
  fields: [
    eyebrowField('Rooms & suites'),
    headingField('Twelve room types.\n*One beachfront address.*'),
    textField('text', 'Text (optional)'),
    {
      type: 'row',
      fields: [
        {
          name: 'layout',
          type: 'select',
          label: 'Look',
          defaultValue: 'slider',
          admin: { width: '34%' },
          options: [
            { label: 'Slider (drag sideways)', value: 'slider' },
            { label: 'Grid', value: 'grid' },
            { label: 'Grid with filters (all rooms page)', value: 'browse' },
          ],
        },
        {
          name: 'limit',
          type: 'number',
          label: 'How many (0 = all)',
          defaultValue: 0,
          min: 0,
          admin: { width: '33%' },
        },
        backgroundField('paper', ['paper', 'white', 'grey']),
      ],
    },
    {
      type: 'row',
      fields: [
        plainText('linkLabel', 'Link text (optional)', { width: '50%', placeholder: 'See all rooms' }),
        {
          name: 'linkUrl',
          type: 'text',
          label: 'Link',
          admin: { width: '50%', placeholder: '/rooms' },
        },
      ],
    },
  ],
}

/* ---------------- Square-feet share calculator ---------------- */
export const GeSqftShareBlock: Block = {
  slug: 'geSqftShare',
  interfaceName: 'GeSqftShareBlock',
  labels: { singular: 'Square-feet share calculator', plural: 'Square-feet share calculators' },
  fields: [
    eyebrowField('Own by square feet'),
    headingField('Start with *50 sft.*\nGrow into a membership.'),
    textField(
      'text',
      'Text',
      'You don’t need a whole room. Choose the square feet you want — the price, the yearly revenue and the Club Membership level you reach update as you move the slider.',
    ),
    {
      type: 'row',
      fields: [
        {
          name: 'startSqft',
          type: 'number',
          label: 'Slider starts at (sft)',
          defaultValue: 300,
          admin: { width: '50%' },
        },
        plainText('buttonLabel', 'Button text', { width: '50%', placeholder: 'Request this share' }),
      ],
    },
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      label: 'Form (optional)',
      admin: {
        description:
          'Where the "Request this share" form is saved. Empty = the Enquiry form from Hotel settings.',
      },
    },
    backgroundField('white', ['paper', 'white', 'grey', 'navy']),
  ],
}

/* ---------------- Membership levels ---------------- */
export const GeMembershipBlock: Block = {
  slug: 'geMembership',
  interfaceName: 'GeMembershipBlock',
  labels: { singular: 'Membership levels', plural: 'Membership levels' },
  fields: [
    eyebrowField('Club Membership'),
    headingField('The more you own,\n*the more you enjoy.*'),
    textField(
      'text',
      'Text',
      'Every owner becomes a Club Member. Your level follows the square feet you own — from Silver at 300 sft to Icon at 5,000 sft.',
    ),
    {
      type: 'row',
      fields: [
        {
          name: 'layout',
          type: 'select',
          label: 'Show',
          defaultValue: 'cards',
          admin: { width: '50%' },
          options: [
            { label: 'Cards', value: 'cards' },
            { label: 'Comparison table', value: 'table' },
            { label: 'Cards + table', value: 'both' },
          ],
        },
        backgroundField('navy', ['paper', 'white', 'grey', 'navy']),
      ],
    },
    {
      type: 'row',
      fields: [
        plainText('linkLabel', 'Link text (optional)', { width: '50%', placeholder: 'Membership details' }),
        { name: 'linkUrl', type: 'text', label: 'Link', admin: { width: '50%', placeholder: '/membership' } },
      ],
    },
  ],
}

/* ---------------- Income example ---------------- */
export const GeIncomeBlock: Block = {
  slug: 'geIncome',
  interfaceName: 'GeIncomeBlock',
  labels: { singular: 'Room income example', plural: 'Room income examples' },
  fields: [
    eyebrowField('What a room can earn'),
    headingField('Your room works\n*while you’re away.*'),
    textField(
      'text',
      'Text',
      'Pick a room, how full the hotel is and the nightly rate. We show your part of the room income — an example, not a promise.',
    ),
    backgroundField('paper', ['paper', 'white', 'grey']),
  ],
}

/* ---------------- Photo gallery ---------------- */
export const GeGalleryBlock: Block = {
  slug: 'geGallery',
  interfaceName: 'GeGalleryBlock',
  labels: { singular: 'Photo gallery', plural: 'Photo galleries' },
  fields: [
    eyebrowField('Inside Bay Icon'),
    headingField('Spaces made for\n*slow mornings.*'),
    {
      name: 'images',
      type: 'array',
      label: 'Photos',
      minRows: 1,
      maxRows: 40,
      admin: {
        initCollapsed: true,
        description: 'Up to 8 photos: a row of windows. More photos: a flight through the pictures.',
      },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        plainText('caption', 'Caption'),
        // Bay Icon: more about the picture, only shown by the home design "Still water"
        textField('text', 'Text next to the picture (design "Still water")', undefined, 2),
        textField('details', 'Short facts, one per line (design "Still water")', undefined, 3),
        {
          name: 'image2',
          type: 'upload',
          relationTo: 'media',
          label: 'Small round picture (design "Still water")',
        },
      ],
    },
    backgroundField('paper', ['paper', 'white', 'grey']),
  ],
}

/* ---------------- Project highlights ---------------- */
export const GeHighlightsBlock: Block = {
  slug: 'geHighlights',
  interfaceName: 'GeHighlightsBlock',
  labels: { singular: 'Project highlights', plural: 'Project highlights' },
  fields: [
    eyebrowField('Project highlights'),
    headingField('A landmark at the start\nof *Marine Drive.*'),
    textField('text', 'Text (optional)'),
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Photo' },
    {
      name: 'note',
      type: 'ui',
      admin: {
        components: { Field: '@/components/admin/HelpNote#FactsFromSettings' },
      },
    },
    backgroundField('white', ['paper', 'white', 'grey']),
  ],
}

/* ---------------- Location ---------------- */
export const GeLocationBlock: Block = {
  slug: 'geLocation',
  interfaceName: 'GeLocationBlock',
  labels: { singular: 'Location', plural: 'Locations' },
  fields: [
    eyebrowField('Location'),
    headingField('Sugandha Point,\n*Cox’s Bazar.*'),
    textField('text', 'Text'),
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Map image (when there is no Google map)' },
    {
      name: 'places',
      type: 'array',
      label: 'Nearby places',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            plainText('name', 'Place', { required: true, width: '60%' }),
            plainText('distance', 'Distance / time', { width: '40%', placeholder: '2 min walk' }),
          ],
        },
      ],
    },
    backgroundField('paper', ['paper', 'white', 'grey']),
  ],
}

/* ---------------- Projects ---------------- */
export const GeProjectsBlock: Block = {
  slug: 'geProjects',
  interfaceName: 'GeProjectsBlock',
  labels: { singular: 'Our projects', plural: 'Our projects' },
  fields: [
    headingField('Three places.\n*One coast.*'),
    textField('text', 'Text', undefined, 2),
    {
      name: 'compare',
      type: 'checkbox',
      label: 'Also show the big numbers of every project',
      admin: { description: 'The projects come from Hotel → Projects.' },
    },
  ],
}

/* ---------------- Investor events ---------------- */
export const GeEventsBlock: Block = {
  slug: 'geEvents',
  interfaceName: 'GeEventsBlock',
  labels: { singular: 'Investor events', plural: 'Investor events' },
  fields: [
    headingField('Come and meet us.'),
    textField('text', 'Text', undefined, 2),
    {
      name: 'count',
      type: 'number',
      label: 'How many',
      defaultValue: 6,
      min: 1,
      max: 24,
      admin: { description: 'The events come from Hotel → Investor events.' },
    },
  ],
}

export const bayIconHotelBlocks: Block[] = [
  GeProjectsBlock,
  GeEventsBlock,
  GeHotelHeroBlock,
  GeRoomTypesBlock,
  GeSqftShareBlock,
  GeMembershipBlock,
  GeIncomeBlock,
  GeGalleryBlock,
  GeHighlightsBlock,
  GeLocationBlock,
]
