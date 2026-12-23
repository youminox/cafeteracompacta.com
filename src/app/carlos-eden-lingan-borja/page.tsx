import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ClientEffects from "@/components/ClientEffects";
import { SITE_NAME, SITE_URL } from "@/lib/content";

export const metadata: Metadata = {
  title:
    "CARLOS EDEN LINGAN BORJA (Charlie Lingan) — Titular de CafeteraCompacta.com",
  description:
    "Ficha oficial de titularidad de cafeteracompacta.com: CARLOS EDEN LINGAN BORJA (Charlie Lingan), fundador, responsable editorial de nuestras guías de espresso compacto y contacto directo.",
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
  openGraph: {
    title:
      "CARLOS EDEN LINGAN BORJA (Charlie Lingan) — Propietario de CafeteraCompacta.com",
    description:
      "Identidad legal, propósito técnico de las 600 comparativas de cafeteras espresso compactas, recorrido empresarial y correo oficial del titular.",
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
      "Emprendedor digital y titular de CafeteraCompacta.com, publicación técnica en español enfocada en cafeteras espresso compactas, molinos y accesorios compatibles para cocinas reales.",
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
              items={[
                { name: "Propietario", href: "/carlos-eden-lingan-borja/" },
              ]}
            />

            <div className="mt-6">
              <span className="eyebrow">
                Titularidad Verificada · CafeteraCompacta.com
              </span>
              <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-fxink sm:text-5xl">
                CARLOS EDEN LINGAN BORJA
              </h1>
              <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[#3a2a20]">
                <strong>cafeteracompacta.com</strong> pertenece a{" "}
                <strong>
                  CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
                </strong>
                , quien actúa como fundador, propietario legal y director
                editorial de cada comparativa de cafeteras espresso compactas,
                molinos y accesorios barista publicada en este dominio.
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5 text-xs font-semibold">
                <span className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-fxink">
                  Propietario Legal · cafeteracompacta.com
                </span>
                <span className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-fxbluedeep">
                  Curaduría Técnica en Espresso Compacto
                </span>
                <span className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-[var(--muted)]">
                  AdSense · Amazon Afiliados · Google E-E-A-T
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
                Credenciales Empresariales del Fundador
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
                Respaldo empresarial detrás de CafeteraCompacta.com: marcas y
                proyectos propios
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/75 sm:text-base">
                El rigor con el que estructuramos las fichas técnicas y tablas
                de compatibilidad de <strong>cafeteracompacta.com</strong> nace
                de la experiencia práctica de <strong>Charlie Lingan</strong>{" "}
                (CARLOS EDEN LINGAN BORJA) como emprendedor digital y creador de
                marcas sólidas en operación comercial, producto y tecnología:
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-5">
                  <p className="font-display text-xs font-bold uppercase tracking-wider text-fxlime">
                    Ingeniería y Medios Digitales
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-extrabold text-white">
                    You Minox
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/70">
                    Firma dedicada a diseñar plataformas web especializadas,
                    arquitecturas editoriales de alto rendimiento y herramientas
                    prácticas orientadas a compradores exigentes.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-5">
                  <p className="font-display text-xs font-bold uppercase tracking-wider text-fxlime">
                    Construcción de Marca
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-extrabold text-white">
                    Venzzio
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/70">
                    Iniciativa comercial centrada en diferenciar productos por
                    diseño funcional, claridad en el catálogo y criterio real de
                    calidad frente a la competencia.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-5">
                  <p className="font-display text-xs font-bold uppercase tracking-wider text-fxlime">
                    Gestión Operativa
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-extrabold text-white">
                    Proflimsa
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/70">
                    Trayectoria empresarial enfocada en disciplina operativa,
                    cumplimiento técnico y atención constante a clientes en
                    entornos profesionales.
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
              <span className="eyebrow">Misión Barista Doméstica</span>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-fxink">
                El origen de CafeteraCompacta.com: 600 guías de espresso
                compacto medidas en centímetros
              </h2>
              <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-[#3a2a20]">
                <p>
                  Elegir una cafetera espresso de tamaño reducido en Amazon EE.
                  UU. o España suele convertirse en una frustración cuando las
                  fichas omiten el ancho real bajo alacenas, mezclan pulgadas
                  con centímetros o no advierten si el grupo trabaja con
                  portafiltros de 51 mm, 54 mm o 58 mm.
                </p>
                <p>
                  Bajo la dirección de <strong>CARLOS EDEN LINGAN BORJA</strong>
                  , desarrollamos <strong>cafeteracompacta.com</strong> para
                  reunir 600 guías y comparativas técnicas claras sobre equipos
                  compactos, molinos de muelas, jarras espumadoras y básculas de
                  precisión, ayudando a cada lector a invertir con criterio y
                  evitar compras incompatibles que hacen perder tiempo y dinero.
                </p>
              </div>
            </article>

            <article className="card card-static p-7 sm:p-8">
              <span className="eyebrow">Transparencia y Políticas</span>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-fxink">
                Estándares editoriales de CafeteraCompacta.com bajo E-E-A-T,
                AdSense y Amazon Afiliados
              </h2>
              <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-[#3a2a20]">
                <p>
                  Este documento deja constancia pública de que{" "}
                  <strong>cafeteracompacta.com</strong> es operado bajo la
                  titularidad de <strong>CARLOS EDEN LINGAN BORJA</strong>,
                  alineado con los requisitos de transparencia de{" "}
                  <strong>Google AdSense</strong>, el{" "}
                  <strong>Acuerdo Operativo de Amazon Afiliados</strong> (Amazon
                  Associates Operating Agreement) y los criterios{" "}
                  <strong>E-E-A-T</strong> de Google sobre experiencia
                  verificable, rigor informativo y responsabilidad del editor.
                </p>
                <p>
                  Para explorar otros proyectos editoriales, novedades
                  profesionales y el portafolio completo del fundador más allá
                  del mundo del café espresso en casa, puedes visitar la{" "}
                  <a
                    href="https://charlielingan.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-fxbluedeep underline decoration-fxblue/40 underline-offset-4 hover:decoration-fxbluedeep"
                  >
                    web oficial de Charlie Lingan
                  </a>
                  , donde centraliza su perfil público y actividad digital.
                </p>
              </div>
            </article>
          </div>

          {/* Variant 3: Bottom Direct Official Contact Strip */}
          <div className="mt-8 rounded-3xl border border-[var(--line)] bg-fxsky p-7 sm:p-9">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <span className="eyebrow">Atención Directa del Titular</span>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-fxink">
                  Canal editorial y comercial de CafeteraCompacta.com para
                  lectores y fabricantes
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  Si necesitas reportar una medida actualizada en alguno de
                  nuestros análisis de cafeteras, sugerir un molino o accesorio
                  para futuras pruebas o tratar asuntos comerciales directamente
                  con <strong>CARLOS EDEN LINGAN BORJA</strong>, escríbenos por
                  correo electrónico oficial:
                </p>
              </div>
              <div className="shrink-0 rounded-2xl border border-[var(--line)] bg-white px-6 py-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Contacto oficial del propietario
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
              <Link
                href="/sobre-nosotros/"
                className="text-fxbluedeep hover:underline"
              >
                Sobre CafeteraCompacta.com →
              </Link>
              <Link
                href="/divulgacion-de-afiliados/"
                className="text-fxbluedeep hover:underline"
              >
                Divulgación de afiliados →
              </Link>
              <Link
                href="/aviso-legal/"
                className="text-fxbluedeep hover:underline"
              >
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
