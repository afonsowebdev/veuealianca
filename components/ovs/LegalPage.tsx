import VeuSite from "@/components/ovs/VeuSite"

type Legal = {
  kicker: string
  title: string
  text: string
  seccoes: readonly { h: string; p: readonly string[] }[]
}

/** Página de texto legal (privacidade, termos) com o cabeçalho das copas. */
export function LegalPage({ pagina }: { pagina: Legal }) {
  return (
    <VeuSite header={{ kicker: pagina.kicker, title: pagina.title, text: pagina.text }} sections={["slot"]}>
      <section className="ovs-sec">
        <div className="ovs-wrap">
          <div className="ovs-prose">
            {pagina.seccoes.map((s) => (
              <section key={s.h}>
                <h2>{s.h}</h2>
                {s.p.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </section>
    </VeuSite>
  )
}
