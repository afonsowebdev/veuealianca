"use client"

// Grupo de escolha de uma letra (nomes, títulos ou texto), com uma amostra "Aa" em cada opção.
// Usado no /criar (convite em papel e editor do site) e no admin.
import { nomeLetra, type Letra } from "@/data/fontes"

export default function EscolhaLetra<T extends Letra>({
  legenda,
  ajuda,
  nome,
  lista,
  valor,
  nomes,
  onMudar,
}: {
  legenda: string
  ajuda?: string
  nome: string
  lista: readonly T[]
  valor: T["id"]
  nomes: Record<string, string>
  onMudar: (id: T["id"]) => void
}) {
  const idAjuda = ajuda ? nome + "-ajuda" : undefined
  return (
    <fieldset className="ovs-grupo" aria-describedby={idAjuda}>
      <legend>{legenda}</legend>
      {ajuda && (
        <p id={idAjuda} className="ovs-grupo-ajuda">
          {ajuda}
        </p>
      )}
      <div className="ovs-escolhas" role="radiogroup" aria-label={legenda}>
        {lista.map((l) => (
          <label key={l.id} className="ovs-chip">
            <input type="radio" name={nome} checked={valor === l.id} onChange={() => onMudar(l.id)} />
            <span
              className="ovs-letra-ex"
              style={{ fontFamily: l.familia, fontStyle: l.italico ? "italic" : "normal", fontSize: `calc(19px * ${l.escala})` }}
              aria-hidden="true"
            >
              Aa
            </span>
            {nomeLetra(l, nomes)}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
