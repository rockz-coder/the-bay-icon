import Link from 'next/link'
import React from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { getProjects } from '@/lib/hotel/content'
import { VIEWS } from '@/lib/hotel/tour'
import type { Page } from '@/payload-types'

import { Faq } from '../homeDay/JsonLd'
import type { Block } from '../homeDay/Sections'
import { Go, HL } from '../homeDay/parts'
import { News, Own, Promise_, Questions, Rooms, Steps, Visit, Voice, Year } from '../homePearl'
import { PearlScene } from '../homePearl/PearlScene'
import { HeadingText, Paragraphs, asMedia } from '../pageBlocks/text'
import { DuskScene } from './DuskScene'
import { HeroStage } from './HeroStage'
import { Chapter, Figures, Life, Rail, ringsOf } from './parts'

/*
 * Bay Icon: the home design "Still water" (Pages → sidebar "Page design"): one golden dusk.
 * The camera glides from Sugandha to Kolatoli and Sabrang City; then the calm parts with words
 * and pictures. The string of pearls, the year and the form come from the design "The pearl".
 */

type LayoutBlock = Page['layout'][number]
type P<T extends LayoutBlock['blockType']> = React.FC<{ block: Block<T> }>

const Opening: P<'geHotelHero'> = async ({ block }) => {
  const projects = (await getProjects()).filter((p) => VIEWS[p.model])
  return (
    <Chapter cam={projects.length ? 'hero' : 's-open'} image={asMedia(block.image)} name="dk-first dk-hero">
      <HeroStage
        items={projects.map((p) => ({
          id: p.slug || String(p.id),
          value: p.title,
          label: (p.numbers || []).slice(0, 2).map((n) => `${n.value} ${n.label}`).join(', '),
          cam: VIEWS[p.model]?.hero,
          href: `/projects/${p.slug}`,
          places: ringsOf(p, 3),
        }))}
        tour
      >
        <h1>
          <HeadingText goldClass={HL} text={block.heading} />
        </h1>
        <div>
          <Paragraphs text={block.text} />
        </div>
        <div className="bd-row">
          {(block.buttons || []).map((b, i) => (
            <Go item={b} key={b.id || i} />
          ))}
        </div>
      </HeroStage>
    </Chapter>
  )
}

const Journey: P<'geProjects'> = async () => {
  const projects = (await getProjects()).filter((p) => VIEWS[p.model])
  return (
    <div className="dk-tour">
      {projects.map((p) => {
        const zones = p.zones || []
        return (
          <Chapter
            cam={VIEWS[p.model]?.front}
            id={`place-${p.slug}`}
            image={asMedia(p.cardImage)}
            key={p.id}
            name={zones.length ? 'dk-long' : ''}
            notes={p.tour?.[0]?.notes}
            zones={zones.length || undefined}
          >
            <div className="dk-card">
              <h2>{p.title}</h2>
              <Paragraphs text={p.summary} />
              {zones.length ? (
                <ol className="dk-zones">
                  {zones.map((z, i) => (
                    <li data-z key={z.id || i}>
                      {z.title}
                    </li>
                  ))}
                </ol>
              ) : (
                <Figures items={p.numbers} />
              )}
              <Link className="bd-btn" href={`/projects/${p.slug}`}>
                {`Discover ${p.title}`}
              </Link>
            </div>
          </Chapter>
        )
      })}
      <Rail items={projects.map((p) => ({ id: `place-${p.slug}`, label: p.title }))} label="Projects" />
    </div>
  )
}

const Inside: P<'geGallery'> = ({ block }) => (
  <Life
    heading={block.heading}
    items={(block.images || []).map((x) => ({
      id: x.id,
      title: x.caption,
      text: x.text,
      details: x.details,
      image: asMedia(x.image),
      image2: asMedia(x.image2),
    }))}
  />
)

const draw = (block: LayoutBlock) => {
  switch (block.blockType) {
    case 'geHotelHero':
      return <Opening block={block} />
    case 'geProjects':
      return <Journey block={block} />
    case 'geImageText':
      return <Promise_ block={block} />
    case 'geSqftShare':
      return <Own block={block} />
    case 'geRoomTypes':
      return <Rooms block={block} />
    case 'geGallery':
      return <Inside block={block} />
    case 'geIncome':
      return <Year block={block} />
    case 'geSteps':
      return <Steps block={block} />
    case 'geTeam':
      return <Voice block={block} />
    case 'geNews':
      return <News block={block} />
    case 'geAccordion':
      return <Questions block={block} />
    case 'geVisitForm':
      return <Visit block={block} />
    default:
      // Any other section keeps its normal look
      return (
        <div className="bd-plain" data-tone="light">
          <RenderBlocks blocks={[block]} />
        </div>
      )
  }
}

export const DuskPage: React.FC<{ blocks: LayoutBlock[] }> = ({ blocks }) => (
  <div className="pb dk">
    <DuskScene />
    <PearlScene second />
    <Faq
      items={blocks.flatMap((b) =>
        b.blockType === 'geAccordion' && !b.numbered ? b.items || [] : [],
      )}
    />
    {blocks.map((block, i) => (
      <React.Fragment key={block.id || i}>{draw(block)}</React.Fragment>
    ))}
  </div>
)
