/* eslint-disable @next/next/no-img-element */
import { readFile } from "node:fs/promises";
import path from "node:path";

import { ImageResponse } from "next/og";
import type { StaticImageData } from "next/image";

import LogoImage from "@/src/assets/logo/img_logo_type.png";
import { COLORS } from "@/src/lib/colors";
import { getPersonaCharacterImage } from "@/src/lib/personaImages";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 } as const;

let fontPromise: Promise<ArrayBuffer> | undefined;

function getContainedSize(
  image: StaticImageData,
  maxWidth: number,
  maxHeight: number,
) {
  const scale = Math.min(maxWidth / image.width, maxHeight / image.height);

  return { width: image.width * scale, height: image.height * scale };
}

function getShareFont(): Promise<ArrayBuffer> {
  fontPromise ??= readFile(
    path.join(process.cwd(), "public/fonts/Pretendard-Share-Bold.otf"),
  ).then((font) =>
    font.buffer.slice(font.byteOffset, font.byteOffset + font.byteLength),
  );

  return fontPromise;
}

async function getAssetDataUrl(
  asset: StaticImageData,
  requestUrl: string,
): Promise<string> {
  const response = await fetch(new URL(asset.src, requestUrl));

  if (!response.ok) {
    throw new Error(`Share image asset could not be loaded: ${asset.src}`);
  }

  return `data:image/png;base64,${Buffer.from(await response.arrayBuffer()).toString("base64")}`;
}

function createOptions(font: ArrayBuffer) {
  return {
    ...SHARE_IMAGE_SIZE,
    fonts: [
      {
        name: "Pretendard",
        data: font,
        style: "normal" as const,
        weight: 700 as const,
      },
    ],
  };
}

/** Renders a stable social card from the same persona artwork as the result page. */
export async function createRecommendationShareImage(
  requestUrl: string,
  regionName: string | undefined,
  districtName: string | undefined,
  personaName: string,
): Promise<ImageResponse> {
  const personaImage = getPersonaCharacterImage(personaName);
  const logoSize = getContainedSize(LogoImage, 222, 40);
  const personaSize = getContainedSize(personaImage, 345, 345);
  const [font, logo, persona] = await Promise.all([
    getShareFont(),
    getAssetDataUrl(LogoImage, requestUrl),
    getAssetDataUrl(personaImage, requestUrl),
  ]);

  return new ImageResponse(
    <div
      style={{
        alignItems: "center",
        backgroundColor: COLORS.gray[800],
        color: COLORS.common.white,
        display: "flex",
        fontFamily: "Pretendard",
        height: "100%",
        padding: "68px 76px",
        position: "relative",
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "space-between",
          width: 730,
          zIndex: 1,
        }}
      >
        <img src={logo} alt="" style={logoSize} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{ color: COLORS.pri[500], fontSize: 32, marginBottom: 18 }}
          >
            나에게 맞는 노른자 동네
          </div>
          <div style={{ fontSize: 86, lineHeight: 1.15, maxWidth: 730 }}>
            {regionName ?? "추천 결과"}
          </div>
          {districtName && (
            <div
              style={{
                color: COLORS.gray[300],
                fontSize: 32,
                marginTop: 18,
              }}
            >
              {districtName}
            </div>
          )}
        </div>
        <div style={{ color: COLORS.gray[300], fontSize: 26 }}>
          내 추천 결과를 함께 확인해보세요.
        </div>
      </div>
      <img
        src={persona}
        alt=""
        style={{
          height: personaSize.height,
          position: "absolute",
          right: 67 + (345 - personaSize.width) / 2,
          top: 175 + (345 - personaSize.height) / 2,
          width: personaSize.width,
        }}
      />
    </div>,
    createOptions(font),
  );
}

/** Shows compared region names without exposing private onboarding details. */
export async function createComparisonShareImage(
  requestUrl: string,
  regionNames: string[],
): Promise<ImageResponse> {
  const logoSize = getContainedSize(LogoImage, 222, 40);
  const [font, logo] = await Promise.all([
    getShareFont(),
    getAssetDataUrl(LogoImage, requestUrl),
  ]);
  const names =
    regionNames.length > 0 ? regionNames.slice(0, 3) : ["비교 결과"];

  return new ImageResponse(
    <div
      style={{
        backgroundColor: COLORS.gray[800],
        color: COLORS.common.white,
        display: "flex",
        flexDirection: "column",
        fontFamily: "Pretendard",
        height: "100%",
        justifyContent: "space-between",
        padding: "68px 76px",
        width: "100%",
      }}
    >
      <img src={logo} alt="" style={logoSize} />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ color: COLORS.pri[500], fontSize: 32, marginBottom: 30 }}>
          어느 동네가 더 잘 맞을까요?
        </div>
        <div style={{ alignItems: "center", display: "flex", width: "100%" }}>
          {names.map((name, index) => (
            <div
              key={`${name}-${index}`}
              style={{
                borderLeft:
                  index > 0 ? `2px solid ${COLORS.gray[600]}` : "none",
                display: "flex",
                flex: 1,
                flexDirection: "column",
                minWidth: 0,
                paddingLeft: index > 0 ? 32 : 0,
                paddingRight: 20,
              }}
            >
              <div style={{ color: COLORS.pri[500], fontSize: 25 }}>
                {String(index + 1).padStart(2, "0")}
              </div>
              <div
                style={{
                  fontSize: names.length === 3 ? 55 : 68,
                  marginTop: 12,
                }}
              >
                {name}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ color: COLORS.gray[300], fontSize: 26 }}>
        노른 점수·주거비·이동시간을 한눈에 비교해보세요.
      </div>
    </div>,
    createOptions(font),
  );
}
