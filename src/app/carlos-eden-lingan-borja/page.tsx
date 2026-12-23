import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ClientEffects from "@/components/ClientEffects";
import { SITE_NAME, SITE_URL } from "@/lib/content";

export const metadata: Metadata = {
  title: "CARLOS EDEN LINGAN BORJA (Charlie Lingan) — Propietario | Cafetera Compacta",
  description:
    "Página oficial del titular de cafeteracompacta.com: CARLOS EDEN LINGAN BORJA (Charlie Lingan), fundador, responsable editorial, trayectoria empresarial y contacto oficial.",
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
  openGraph: {
    title: "CARLOS EDEN LINGAN BORJA (Charlie Lingan) — Propietario de CafeteraCompacta.com",
    description:
      "Identidad legal, propósito editorial de nuestras 600 guías de cafeteras espresso compactas, credenciales empresariales y contacto oficial.",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    siteName: SITE_NAME,
    type: "profile",
  },
};

const ownerProfileJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  name: "Carlos Eden Lingan Borja — Propietario de CafeteraCompacta.com",
  url: `${SITE_URL}/carlos-eden-lingan-borja/`,
  inLanguage: "es",
  mainEntity: {
    "@type": "Person",
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    jobTitle: "Fundador, Propietario Legal y Director Editorial",
    description:
      "Emprendedor digital y titular de CafeteraCompacta.com, portal en español con comparativas y guías técnicas sobre cafeteras espresso compactas, molinos y accesorios barista.",
  },
};

export default function CarlosEdenLinganBorjaPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ownerProfileJsonLd) }}
      />
      <Header />

      <main className="pt-[68px]">
        {/* Variant 3: Light Crema Editorial Header */}
        <section className="relative overflow-hidden border-b border-[var(--line)] bg-gradient-to-b from-fxsky via-[#fcf8f2] to-white">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-fxblue/10 blur-3xl" />
          <div className="wrap relative max-w-5xl pb-12 pt-10">
            <Breadcrumbs
              items={[{ name: "Propietario", href: "/carlos-eden-lingan-borja/" }]}
            />

            <div className="mt-6">
              <span className="eyebrow">
                Transparencia Editorial · Titularidad Oficial
              </span>
              <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-fxink sm:text-5xl">
                CARLOS EDEN LINGAN BORJA
              </h1>
              <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[#3a2a20]">
                Más conocido como <strong>Charlie Lingan</strong> — fundador,
                propietario legal y director editorial responsable de{" "}
                <strong>cafeteracompacta.com</strong>.
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5 text-xs font-semibold">
                <span className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-fxink">
                  Titular Legal · cafeteracompacta.com
                </span>
                <span className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-fxbluedeep">
                  Dirección Editorial y Verificación Técnica
                </span>
                <span className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-[var(--muted)]">
                  Estándares AdSense · Amazon Afiliados · E-E-A-T
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Variant 3: Espresso-Dark Business Trajectory Showcase (Top Accent Band) */}
        <section className="wrap max-w-5xl pt-12">
          <div className="relative overflow-hidden rounded-3xl bg-[#120c08] p-7 text-white sm:p-10">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-fxblue/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-prune/35 blur-3xl" />

            <div className="relative z-10">
              <p className="font-display text-xs font-bold uppercase tracking-[0.16em] text-fxlime">
                Trayectoria Empresarial y Credenciales
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
                Emprendedor digital y constructor de marcas consolidadas
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/75 sm:text-base">
                Detrás de la curaduría técnica de <strong>cafeteracompacta.com</strong>{" "}
                existe una trayectoria real creando negocios digitales, marcas
                comerciales y proyectos editoriales sostenibles. El recorrido
                empresarial de <strong>Charlie Lingan</strong> (CARLOS EDEN LINGAN
                BORJA) abarca iniciativas reconocidas en tecnología, marca y
                operación profesional:
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-5">
                  <p className="font-display text-xs font-bold uppercase tracking-wider text-fxlime">
                    Ecosistema Digital
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-extrabold text-white">
                    You Minox
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/70">
                    Estructura empresarial enfocada en soluciones digitales,
                    proyectos web especializados y automatización orientada a
                    usuarios finales.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-5">
                  <p className="font-display text-xs font-bold uppercase tracking-wider text-fxlime">
                    Desarrollo de Marca
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-extrabold text-white">
                    Venzzio
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/70">
                    Experiencia en posicionamiento comercial, identidad de marca
                    y propuestas diseñadas para responder a necesidades reales
                    de compra.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-5">
                  <p className="font-display text-xs font-bold uppercase tracking-wider text-fxlime">
                    Operación Profesional
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-extrabold text-white">
                    Proflimsa
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/70">
                    Respaldo en gestión empresarial, estándares de calidad
                    operativa y relaciones comerciales duraderas con clientes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Variant 3: Dual Narrative Cards (Niche Purpose + Transparency/Compliance) */}
        <section className="wrap max-w-5xl py-12">
          <div className="grid gap-6 md:grid-cols-2">
            <article className="card card-static p-7 sm:p-8">
              <span className="eyebrow">Propósito del Portal</span>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-fxink">
                Por qué creamos 600 guías de espresso compacto
              </h2>
              <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-[#3a2a20]">
                <p>
                  Quien busca su primera máquina espresso para una encimera
                  pequeña suele chocar con fichas de producto incompletas:
                  medidas confusas en pulgadas, promesas infladas de presión y
                  accesorios de 51 mm, 54 mm o 58 mm que luego no encajan en el
                  portafiltro.
                </p>
                <p>
                  <strong>CafeteraCompacta.com</strong> nació precisamente para
                  resolver esas dudas con datos concretos en centímetros,
                  comparativas honestas de equipos disponibles en Amazon Estados
                  Unidos y España, y guías paso a paso de molienda, espumado y
                  descalcificación. Nuestro objetivo es que cada lector elija
                  bien a la primera, ahorrando tiempo, devoluciones y dinero.
                </p>
              </div>
            </article>

            <article className="card card-static p-7 sm:p-8">
              <span className="eyebrow">Políticas y Estándares</span>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-fxink">
                Cumplimiento E-E-A-T, AdSense y Amazon Afiliados
              </h2>
              <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-[#3a2a20]">
                <p>
                  Esta página declara de forma explícita que{" "}
                  <strong>cafeteracompacta.com</strong> es propiedad de{" "}
                  <strong>CARLOS EDEN LINGAN BORJA</strong>, operando en estricto
                  cumplimiento de las políticas de <strong>Google AdSense</strong>,
                  el <strong>Acuerdo Operativo de Amazon Afiliados</strong>{" "}
                  (Amazon Associates Operating Agreement) y las directrices{" "}
                  <strong>E-E-A-T</strong> de Google sobre experiencia, rigor y
                  confiabilidad.
                </p>
                <p>
                  Si deseas conocer más a fondo el recorrido profesional, otros
                  proyectos editoriales y la actividad pública del titular,
                  puedes consultar la{" "}
                  <a
                    href="https://charlielingan.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-fxbluedeep underline decoration-fxblue/40 underline-offset-4 hover:decoration-fxbluedeep"
                  >
                    web oficial de Charlie Lingan
                  </a>
                  , espacio central donde reúne su perfil y trayectoria digital.
                </p>
              </div>
            </article>
          </div>

          {/* Variant 3: Bottom Direct Official Contact Strip */}
          <div className="mt-8 rounded-3xl border border-[var(--line)] bg-fxsky p-7 sm:p-9">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <span className="eyebrow">Contacto Oficial Directo</span>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-fxink">
                  ¿Dudas, correcciones técnicas o consultas comerciales?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  Si detectaste un dato técnico desactualizado sobre alguna
                  cafetera, deseas proponer una comparativa específica o necesitas
                  comunicarte directamente con <strong>CARLOS EDEN LINGAN BORJA</strong>{" "}
                  por motivos editoriales o comerciales, escribe al correo oficial:
                </p>
              </div>
              <div className="shrink-0 rounded-2xl border border-[var(--line)] bg-white px-6 py-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Correo directo del titular
                </p>
                <a
                  href="mailto:info@charlielingan.com"
                  className="mt-1 inline-block font-display text-lg font-extrabold text-fxbluedeep hover:underline"
                >
                  info@charlielingan.com
                </a>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  CARLOS EDEN LINGAN BORJA · Lima, Perú
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--line)] pt-5 text-xs font-semibold">
              <Link href="/sobre-nosotros/" className="text-fxbluedeep hover:underline">
                Sobre CafeteraCompacta.com →
              </Link>
              <Link href="/divulgacion-de-afiliados/" className="text-fxbluedeep hover:underline">
                Divulgación de afiliados →
              </Link>
              <Link href="/aviso-legal/" className="text-fxbluedeep hover:underline">
                Aviso legal completo →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ClientEffects stickyBar={false} />
    </>
  );
}
