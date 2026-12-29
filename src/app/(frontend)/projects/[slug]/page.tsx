import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Media } from '@/components/Media'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { DuskScene } from '@/components/dusk/DuskScene'
import { HeroStage } from '@/components/dusk/HeroStage'
import { Chapter, Life, Mosaic, Rail, ringsOf } from '@/components/dusk/parts'
import { Crumbs, Faq, JsonLd, absolute } from '@/components/homeDay/JsonLd'
import { FormCard } from '@/components/homeDay/Sections'
import { HL, Head, More, QuestionList } from '@/components/homeDay/parts'
import { Shell } from '@/components/homePearl'
import { RoomWindow } from '@/components/homePearl/PearlClient'
import { BED_LABEL, VIEW_LABEL } from '@/components/hotel/shared'
import { HeadingText, Paragraphs, asMedia } from '@/components/pageBlocks/text'
import { getProject, getProjects } from '@/lib/hotel/content'
import { getRoomCards } from '@/lib/hotel/data'
import { VIEWS, ZONE_VIEWS } from '@/lib/hotel/tour'
import { generateMeta } from '@/utilities/generateMeta'

/*
 * Bay Icon: one project, e.g. /projects/sugandha (Admin → Hotel → Projects).
 * Design "Still water": the camera goes round the building in one golden dusk, with short notes on
 * it; then pictures with words, rooms, facts and the form. An empty part in the admin is not shown.
 */

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'projects',
    draft: false,
    overrideAccess: false,
    pagination: false,
    limit: 100,
    select: { slug: true },
  })
  return res.docs.filter((d) => d.slug).map((d) => ({ slug: d.slug as string }))
}

type Args = { params: Promise<{ slug?: string }> }

export default async function ProjectPage({ params }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await params
  const decoded = decodeURIComponent(slug)
  const url = `/projects/${decoded}`
  const p = await getProject(decoded)
  if (!p) return <PayloadRedirects url={url} />

  const views = VIEWS[p.model]
  const rooms = (await getRoomCards()).filter((r) => r.projectSlug === p.slug)
  const [cover, second] = [asMedia(p.cardImage), asMedia(p.cardImage2)]
  const zones = p.zones || []
  const tour = views ? p.tour || [] : []
  const facts = p.facts || []
  const places = p.places || []
  const gallery = (p.gallery || []).flatMap((g) => {
    const image = asMedia(g.image)
    return image ? [{ image, caption: g.caption, id: g.id }] : []
  })
  // the page ends at the next place on the coast
  const all = (await getProjects()).filter((x) => VIEWS[x.model])
  const next = all[(all.findIndex((x) => x.slug === p.slug) + 1) % all.length]

  return (
    <article className={`pb dk ${views ? '' : 'still'}`}>
      <DuskScene />
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}
      <Crumbs items={[['Projects', '/projects'], [p.title, url]]} />
      <Faq items={p.faq || []} />
      <JsonLd
        data={{
          '@type': 'Place',
          name: p.title,
          description: p.meta?.description || p.intro,
          url: absolute(url),
          image: absolute(cover?.url),
          address: { '@type': 'PostalAddress', streetAddress: p.place, addressLocality: 'Cox’s Bazar', addressCountry: 'BD' },
          ...(p.mapUrl ? { hasMap: p.mapUrl } : {}),
        }}
      />

      <Chapter cam={views && 'hero'} image={cover} name="dk-first dk-hero">
        <HeroStage
          cam={views?.hero}
          items={(p.numbers || []).map((n, i) => ({
            id: n.id || String(i),
            value: n.value,
            label: n.label,
            note: n.note,
            show: views && n.show,
          }))}
          places={ringsOf(p)}
        >
          <h1>
            <HeadingText goldClass={HL} text={p.heading} />
          </h1>
          <div>
            <Paragraphs text={p.intro} />
          </div>
          <div className="bd-row">
            <a className="bd-btn" href="#ask">
              {zones.length ? 'Be on the first list' : 'Ask our team'}
            </a>
          </div>
        </HeroStage>
      </Chapter>

      {tour.length > 0 && (
        <div className="dk-tour">
          {tour.map((s, i) => (
            <Chapter cam={s.place} id={`stop-${i + 1}`} image={i ? second || cover : cover} key={s.id || i} notes={s.notes}>
              <div className="dk-card">
                <h2>{s.title}</h2>
                <Paragraphs text={s.text} />
              </div>
            </Chapter>
          ))}
          <Rail items={tour.map((s, i) => ({ id: `stop-${i + 1}`, label: s.title }))} label={p.title} />
        </div>
      )}

      {zones.length > 0 && (
        <div className="dk-tour">
          <Chapter cam={views?.front} image={cover}>
            <div className="dk-card">
              <h2>
                <HeadingText goldClass={HL} text={p.storyHeading} />
              </h2>
              <Paragraphs text={p.story} />
            </div>
          </Chapter>
          {zones.map((z, i) => {
            const image = asMedia(z.image)
            return (
              <Chapter cam={views && ZONE_VIEWS[i]} id={`zone-${i + 1}`} image={image} key={z.id || i} zone={i}>
                <div className="dk-card">
                  {image && (
                    <div className="dk-zone-p">
                      <Media fill imgClassName="bd-cover" resource={image} size="480px" />
                    </div>
                  )}
                  <h2>{z.title}</h2>
                  <Paragraphs text={z.text} />
                </div>
              </Chapter>
            )
          })}
          <Rail items={zones.map((z, i) => ({ id: `zone-${i + 1}`, label: z.title }))} label="Zones" />
        </div>
      )}

      {!zones.length && (p.story || (p.pillars || []).length > 0) && (
        <Shell round>
          <div className="dk-story">
            <div>
              <Head heading={p.storyHeading} />
              <div className="rv">
                <Paragraphs text={p.story} />
              </div>
            </div>
            {second && (
              <div className="dk-story-p rv">
                <Media fill imgClassName="bd-cover" resource={second} size="(max-width: 900px) 92vw, 900px" />
              </div>
            )}
          </div>
          {(p.pillars || []).length > 0 && (
            <ul className="dk-pillars">
              {(p.pillars || []).map((x, i) => (
                <li className="rv" key={x.id || i}>
                  <h3>{x.title}</h3>
                  <Paragraphs text={x.text} />
                </li>
              ))}
            </ul>
          )}
        </Shell>
      )}

      <Life
        heading={'Inside,\n*place by place*'}
        items={(p.spaces || []).map((s) => ({ ...s, image: asMedia(s.image), image2: asMedia(s.image2) }))}
      />

      {rooms.length > 0 && (
        <Shell round>
          <RoomWindow
            head={<Head heading={'Choose the window\n*you wake up to*'} />}
            rooms={rooms.map((r) => ({
              slug: r.slug,
              title: r.title,
              sizeSqft: r.sizeSqft,
              view: VIEW_LABEL[r.view],
              bed: BED_LABEL[r.bedType].toLowerCase(),
              price: r.price,
              available: r.available,
              image: r.image,
              project: r.project,
            }))}
          >
            <More label="See all room types" url="/rooms" />
          </RoomWindow>
        </Shell>
      )}

      {places.length > 0 && (
        <Shell dark name="dk-place">
          <Head heading={p.placeHeading} text={p.placeText}>
            {p.mapUrl && (
              <a className="bd-link" href={p.mapUrl} rel="noopener noreferrer" target="_blank">
                Open in Google Maps
              </a>
            )}
          </Head>
          <ul className="rv">
            {places.map((x, i) => (
              <li key={x.id || i}>
                <b>{x.name}</b>
                <span>{x.distance}</span>
              </li>
            ))}
          </ul>
        </Shell>
      )}

      {facts.length > 0 && (
        <Shell round>
          <div className="dk-facts">
            <div className="bd-stick">
              <Head heading={`${p.title}\n*in facts*`} />
              {cover && (
                <div className="pb-round rv">
                  <Media fill imgClassName="bd-cover" resource={cover} size="400px" />
                </div>
              )}
            </div>
            <dl className="bd-facts rv">
              {facts.map((f, i) => (
                <div key={f.id || i}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Shell>
      )}

      <Mosaic heading={'More to see'} items={gallery} />

      {(p.faq || []).length > 0 && (
        <Shell>
          <div className="pb-two">
            <Head heading={'Good questions,\n*short answers*'} />
            <QuestionList items={p.faq || []} openFirst />
          </div>
        </Shell>
      )}

      <section className="dk-ask dark" data-cam={views?.end} data-tone="dark" id="ask">
        <div className="bd-wrap">
          <Head heading={p.formHeading || `Ask about\n*${p.title}*`} text={p.formText} />
          <FormCard
            fixed={{ project: p.title }}
            form={p.form}
            submitLabel="Send"
            successText="Our team will call you within one working day."
            successTitle="Thank you, {name}."
          />
        </div>
      </section>

      {next && next.slug !== p.slug && (
        <Chapter cam={VIEWS[next.model]?.open} image={asMedia(next.cardImage)} name="dk-arrive">
          <div className="dk-card">
            <h2>{next.title}</h2>
            <Paragraphs text={next.summary} />
            <Link className="bd-btn" href={`/projects/${next.slug}`}>
              {`Go to ${next.title}`}
            </Link>
          </div>
        </Chapter>
      )}
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug = '' } = await params
  const p = await getProject(decodeURIComponent(slug))
  if (!p) return {}
  return generateMeta({
    doc: { ...p, meta: { ...p.meta, title: p.meta?.title || p.title, image: p.meta?.image || p.cardImage } } as never,
    path: `/projects/${p.slug}`,
  })
}
