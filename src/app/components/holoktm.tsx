"use client";

import { useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import HoloCard from "./card";
import KtmCard from "./ktmcard";

type Props = {
  nama?: string;
  prodi?: string;
  fakultas?: string;
  nim?: string;
  foto?: string;
};

export default function HoloKtm(props: Props) {
  const sumber = useRef<HTMLDivElement>(null);
  const [gambar, setGambar] = useState<string>();
  const [lebar, setLebar] = useState<number>(819);

  useEffect(() => {
    const el = sumber.current;
    if (!el) return;
    let batal = false;

    const tunggu = Promise.all(
      Array.from(el.querySelectorAll("img")).map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((r) => {
              img.onload = img.onerror = () => r(null);
            }),
      ),
    );

    tunggu
      .then(() => {
        if (!batal && el.offsetWidth) setLebar(el.offsetWidth);
        return toPng(el, { pixelRatio: 1.5, skipFonts: true });
      })
      .then((url) => {
        if (!batal) setGambar(url);
      })
      .catch(() => {});

    return () => {
      batal = true;
    };
  }, [props.nama, props.prodi, props.fakultas, props.nim, props.foto]);

  return (
    <>
      <div
        aria-hidden
        style={{
          position: "fixed",
          left: -10000,
          top: 0,
          pointerEvents: "none",
        }}
      >
        <div ref={sumber}>
          <KtmCard {...props} />
        </div>
      </div>

      {gambar ? (
        <HoloCard
          image={gambar}
          alt={`KTM ${props.nama ?? ""}`}
          width={lebar}
          radius={16}
          preset="rainbow"
          intensity={0.7}
          edgeSparkle={0.6}
          frame={0}
          hoverScale={1}
          idle={false}
        />
      ) : (
        <KtmCard {...props} />
      )}
    </>
  );
}
