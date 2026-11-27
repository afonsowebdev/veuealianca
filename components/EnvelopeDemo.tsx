"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { pt } from "@/content/pt";
import { getModelo } from "@/data/modelos";
import { blocoData } from "@/lib/datas";
import styles from "./EnvelopeDemo.module.scss";

const t = pt.envelope;
// Modelo mostrado no topo da página inicial.
const MODELO_DEMO = "marmore-dourado";

type Estado = "inicial" | "aberto" | "fechado";

export function EnvelopeDemo() {
  const modelo = getModelo(MODELO_DEMO);
  // "inicial" não anima nada; "fechado" anima o regresso do cartão ao envelope.
  const [estado, setEstado] = useState<Estado>("inicial");
  const seloRef = useRef<HTMLButtonElement>(null);
  const fecharRef = useRef<HTMLButtonElement>(null);

  // O foco acompanha a ação: abre → "Fechar o convite"; fecha → selo.
  useEffect(() => {
    if (estado === "aberto") fecharRef.current?.focus();
    if (estado === "fechado") seloRef.current?.focus();
  }, [estado]);

  if (!modelo) return null;

  const aberto = estado === "aberto";
  const { noivos, data, hora, local } = modelo.exemplo;
  const quando = blocoData(data, hora);

  const cores = {
    "--cartao-fundo": modelo.cores.fundo,
    "--cartao-nome": modelo.cores.nome,
    "--cartao-moldura": modelo.cores.moldura,
  } as React.CSSProperties;

  return (
    <figure className={`${styles.demo} ${styles[estado]}`}>
      <figcaption className="sr-only">
        {t.descricao} {modelo.nome}
      </figcaption>

      <div className={styles.palco}>
        <div className={styles.envelope}>
          <div className={styles.fundo} aria-hidden="true" />

          <div id="convite-demo" className={styles.cartao} style={cores} aria-hidden={!aberto}>
            <div className={styles.arco}>
              <p className={styles.saudacao}>{t.saudacao}</p>
              <p className={styles.nomes}>
                {noivos[0]} <span className={styles.e}>&amp;</span> {noivos[1]}
              </p>
              <p className={styles.convite}>{t.convite}</p>

              <p className={styles.data}>
                <span>{quando.diaSemana}</span>
                <span className={styles.dia}>{quando.dia}</span>
                <span>
                  {t.as} {quando.hora}
                </span>
              </p>
              <p className={styles.mes}>
                {quando.mes} {t.de} {quando.ano}
              </p>
              <p className={styles.local}>{local}</p>
              <p className={styles.lugares}>{t.lugares}</p>
            </div>
          </div>

          <div className={styles.bolso} aria-hidden="true" />

          <div className={styles.aba} aria-hidden="true">
            <span className={styles.abaFrente} />
            <span className={styles.abaVerso} />
          </div>

          <button
            ref={seloRef}
            type="button"
            className={styles.selo}
            onClick={() => setEstado("aberto")}
            aria-expanded={aberto}
            aria-controls="convite-demo"
            aria-label={t.abrir}
            disabled={aberto}
          >
            <Image src="/brand/simbolo-ouro.png" alt="" width={34} height={34} />
          </button>
        </div>
      </div>

      <div className={styles.acoes}>
        {aberto ? (
          <button
            ref={fecharRef}
            type="button"
            className={styles.fechar}
            onClick={() => setEstado("fechado")}
          >
            {t.fechar}
          </button>
        ) : (
          <p className={styles.dica}>{t.dica}</p>
        )}
      </div>
    </figure>
  );
}
