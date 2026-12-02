import React from 'react'

import type { Form, Page } from '@/payload-types'
import { getRoomTypeTitles } from '@/lib/hotel/data'

import {
  ContactFormSection,
  type Office,
  PortfolioGrid,
  type PortfolioItem,
  TimelineBlock,
} from './ClientBlocks'
import {
  AccordionBlock,
  CardsBlock,
  ContactCardsBlock,
  CtaBandBlock,
  DesksBlock,
  FeaturePanelBlock,
  HeroBlock,
  ImageTextBlock,
  RecognitionBlock,
  StatsBlock,
  StepsBlock,
  TeamBlock,
  TextBlock,
} from './ServerBlocks'
import {
  BentoBlock,
  CompareBlock,
  EmiBlock,
  MarqueeBlock,
  NewsBlock,
  TestimonialsBlock,
  VideoBannerBlock,
  VisitFormBlock,
  toFormFields,
} from './home/HomeBlocks'
import { asMedia } from './text'
import {
  GalleryBlock,
  HighlightsBlock,
  HotelHeroBlock,
  IncomeBlock,
  LocationBlock,
  MembershipBlock,
  RoomTypesBlock,
  SqftShareBlock,
} from '../hotel/HotelBlocks'

/* Goldeneye: renders one of our full-width page blocks (slug starts with "ge"). */

type LayoutBlock = Page['layout'][number]
type GeBlock = Extract<LayoutBlock, { blockType: `ge${string}` }>

export const isGoldeneyeBlock = (block: LayoutBlock): block is GeBlock =>
  typeof block.blockType === 'string' && block.blockType.startsWith('ge')

const toPortfolio = (
  items: Extract<GeBlock, { blockType: 'gePortfolio' }>['items'],
): PortfolioItem[] =>
  (items || [])
    .map((item, i) => {
      const name = item.name || ''
      return {
        id: item.id || String(i),
        name,
        location: item.location || null,
        year: item.year || null,
        status: item.status,
        url: item.url || null,
        image: asMedia(item.image),
      }
    })
    .filter((p) => p.name)

export const RenderGoldeneyeBlock: React.FC<{ block: GeBlock }> = async ({ block }) => {
  switch (block.blockType) {
    // Bay Icon: hotel blocks
    case 'geHotelHero':
      return <HotelHeroBlock {...block} />
    case 'geRoomTypes':
      return <RoomTypesBlock {...block} />
    case 'geSqftShare':
      return <SqftShareBlock {...block} />
    case 'geMembership':
      return <MembershipBlock {...block} />
    case 'geIncome':
      return <IncomeBlock {...block} />
    case 'geGallery':
      return <GalleryBlock {...block} />
    case 'geHighlights':
      return <HighlightsBlock {...block} />
    case 'geLocation':
      return <LocationBlock {...block} />
    case 'geHero':
      return <HeroBlock {...block} />
    case 'geContactCards':
      return <ContactCardsBlock {...block} />
    case 'geDesks':
      return <DesksBlock {...block} />
    case 'geTimeline':
      return <TimelineBlock eyebrow={block.eyebrow} heading={block.heading} items={block.items} />
    case 'geCards':
      return <CardsBlock {...block} />
    case 'geAccordion':
      return <AccordionBlock {...block} />
    case 'geStats':
      return <StatsBlock {...block} />
    case 'geTeam':
      return <TeamBlock {...block} />
    case 'geSteps':
      return <StepsBlock {...block} />
    case 'geFeaturePanel':
      return <FeaturePanelBlock {...block} />
    case 'geImageText':
      return <ImageTextBlock {...block} />
    case 'geRecognition':
      return <RecognitionBlock {...block} />
    case 'geCtaBand':
      return <CtaBandBlock {...block} />
    case 'gePortfolio':
      return (
        <PortfolioGrid
          heading={block.heading}
          items={toPortfolio(block.items)}
          showFilter={block.showFilter}
        />
      )
    case 'geContactForm': {
      const form = block.form && typeof block.form === 'object' ? (block.form as Form) : null
      const fields = form ? toFormFields(form) : []
      const properties = fields.some((f) => f.name === 'property' || f.name === 'room') ? await getRoomTypeTitles() : []
      const offices: Office[] = (block.offices || []).map((o, i) => ({
        id: o.id || String(i),
        tab: o.tab,
        name: o.name,
        address: o.address,
        hours: o.hours,
        phone: o.phone,
        mapEmbedUrl: o.mapEmbedUrl,
        directionsUrl: o.directionsUrl,
      }))
      return (
        <ContactFormSection
          fields={fields}
          formId={form?.id ?? null}
          heading={block.heading}
          note={block.note}
          offices={offices}
          properties={properties}
          submitLabel={block.submitLabel}
          successText={block.successText}
          successTitle={block.successTitle}
        />
      )
    }
    case 'geText':
      return <TextBlock {...block} />
    case 'geBento':
      return <BentoBlock {...block} />
    case 'geVideo':
      return <VideoBannerBlock {...block} />
    case 'geEmi':
      return <EmiBlock {...block} />
    case 'geCompare':
      return <CompareBlock {...block} />
    case 'geTestimonials':
      return <TestimonialsBlock {...block} />
    case 'geMarquee':
      return <MarqueeBlock {...block} />
    case 'geVisitForm':
      return <VisitFormBlock {...block} />
    case 'geNews':
      return <NewsBlock {...block} />
    default:
      return null
  }
}
