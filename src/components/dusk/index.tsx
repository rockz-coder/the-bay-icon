import Link from 'next/link'
import React from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { getProjects } from '@/lib/hotel/content'
import { VIEWS } from '@/lib/hotel/tour'

import { HeadingText, Paragraphs, asMedia } from '../pageBlocks/text'
import { Faq } from '../site/JsonLd'
import { Go, HL } from '../site/parts'
import { DuskScene } from './DuskScene'
import { HeroStage } from './HeroStage'
import { PearlScene } from './PearlScene'
import { Chapter, Figures, Life, Rail, Top, ringsOf } from './parts'
import {
  type Block,
  Closing,
  Club,
  Compare,
  ContactForm,
  EventsList,
  Gallery,
  Highlights,
  type LayoutBlock,
  Lines,
  Lists,
  LongText,
  News,
  Numbers,
  Own,
  Places,
  Promise_,
  QuestionGroups,
  Questions,
  Rooms,
  Statements,
  Steps,
  Team,
  Visit,
  VisitTop,
  Year,
  camOf,
} from './sections'

/*
 * Bay Icon: the design "Still water" of every page: one golden dusk, no clock.
 * On the home page and the project pages the camera glides along the coast; the other pages open
 * with one quiet view of it (Pages → Page hero → "3D place"). Page blocks → sections.tsx.
 */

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

const Journey: P<'geProjects'> = async ({ block }) => {
  const projects = (await getProjects()).filter((p) => VIEWS[p.model])
  return (
    <>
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
      {block.compare && <Compare />}
    </>
  )
}

/** A few pictures with words = one after the other; pictures only = the album */
const Pictures: P<'geGallery'> = ({ block }) =>
  (block.images || []).some((x) => x.text) ? (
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
  ) : (
    <Gallery block={block} />
  )

const draw = (block: LayoutBlock, home: boolean) => {
  switch (block.blockType) {
    case 'geHotelHero':
      return <Opening block={block} />
    case 'geHero':
      return (
        <Top cam={camOf(block.cam)} heading={block.heading} image={asMedia(block.image)} text={block.text} />
      )
    case 'geProjects':
      return <Journey block={block} />
    case 'geImageText':
      return <Promise_ block={block} />
    case 'geSqftShare':
      return <Own block={block} plan={!home} />
    case 'geRoomTypes':
      return <Rooms block={block} />
    case 'geGallery':
      return <Pictures block={block} />
    case 'geIncome':
      return <Year block={block} />
    case 'geMembership':
      return <Club block={block} />
    case 'geSteps':
      return <Steps block={block} />
    case 'geFeaturePanel': {
      const items = block.features || []
      return (
        <Lists
          dark={items.some((f) => f.text?.trim().includes('\n'))}
          heading={block.heading}
          items={items}
          rows={block.rows || []}
        />
      )
    }
    case 'geStats':
      return <Numbers block={block} />
    case 'geCards':
      return <Statements block={block} />
    case 'geTeam':
      return <Team block={block} />
    case 'geNews':
      return <News block={block} />
    case 'geAccordion':
      return <Questions block={block} />
    case 'geEvents':
      return <EventsList block={block} />
    case 'geContactCards':
      return <Lines block={block} />
    case 'geContactForm':
      return <ContactForm block={block} />
    case 'geVisitForm':
      return <Visit block={block} points={!home} />
    case 'geText':
      return <LongText block={block} />
    case 'geHighlights':
      return <Highlights block={block} />
    case 'geLocation':
      return <Places heading={block.heading} places={block.places || []} text={block.text} />
    case 'geCtaBand':
      return <Closing block={block} />
    case 'content':
    case 'cta':
    case 'mediaBlock':
    case 'archive':
    case 'formBlock':
      // the sections of the default template
      return (
        <div className="bd-plain" data-tone="light">
          <RenderBlocks blocks={[block]} />
        </div>
      )
    default:
      return null
  }
}

/** The frame of every page with this design: the two 3D scenes behind it */
export const Dusk: React.FC<{ still?: boolean; children: React.ReactNode }> = ({ still, children }) => (
  <article className={`pb dk ${still ? 'still' : ''}`}>
    <DuskScene />
    <PearlScene />
    {children}
  </article>
)

export const DuskBlocks: React.FC<{ blocks: LayoutBlock[]; home?: boolean }> = ({ blocks, home = false }) => {
  const parts: React.ReactNode[] = []
  for (let i = 0; i < blocks.length; i++) {
    const [block, next] = [blocks[i], blocks[i + 1]]
    const key = block.id || i
    if (block.blockType === 'geHero' && next?.blockType === 'geVisitForm') {
      parts.push(<VisitTop block={next} hero={block} key={key} />)
      i++
      continue
    }
    if (block.blockType === 'geAccordion' && next?.blockType === 'geAccordion') {
      const group: Block<'geAccordion'>[] = [block]
      for (let b: LayoutBlock | undefined = next; b?.blockType === 'geAccordion'; b = blocks[i + 1]) {
        group.push(b)
        i++
      }
      parts.push(<QuestionGroups blocks={group} key={key} />)
      continue
    }
    parts.push(<React.Fragment key={key}>{draw(block, home)}</React.Fragment>)
  }
  return (
    <>
      <Faq
        items={blocks.flatMap((b) =>
          b.blockType === 'geAccordion' && !b.numbered ? b.items || [] : [],
        )}
      />
      {parts}
    </>
  )
}
