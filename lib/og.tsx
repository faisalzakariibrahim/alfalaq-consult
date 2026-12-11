import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

export const ogSize = { width: 1200, height: 630 }
export const ogAlt = 'ALFALAQ CONSULT: Security you can build on. Cybersecurity, AI and automation from Bayonne, NJ.'

export async function renderOgImage() {
  const dir = join(process.cwd(), 'assets', 'fonts')
  const [gloock, publicSans, msBold, msReg, logoPng] = await Promise.all([
    readFile(join(dir, 'gloock-latin-400-normal.woff')),
    readFile(join(dir, 'public-sans-latin-400-normal.woff')),
    readFile(join(dir, 'montserrat-latin-800-normal.woff')),
    readFile(join(dir, 'montserrat-latin-400-normal.woff')),
    // The brand mark, read at build time (this route is prerendered).
    readFile(join(process.cwd(), 'public', 'brand', 'logo-mark-128.png')),
  ])
  const logo = `data:image/png;base64,${logoPng.toString('base64')}`
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#FFFFFF', padding: '72px 80px', fontFamily: 'Public Sans', color: '#2B4A3A' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- Satori (next/og) renders plain img */}
          <img src={logo} width={64} height={64} alt="" />
          <div style={{ display: 'flex', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 40, color: '#0D3E26' }}>
            Alfalaq<span style={{ fontWeight: 400, color: '#00A86B', marginLeft: 12 }}>Consult</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontFamily: 'Gloock', fontSize: 96, lineHeight: 1.02, color: '#0D3E26', maxWidth: 900 }}>Security you can build on.</div>
          <div style={{ display: 'flex', position: 'relative', height: 20, marginTop: 40, width: '100%' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, background: 'rgba(14,92,54,0.25)' }} />
            <div style={{ position: 'absolute', left: 0, bottom: 0, width: 40, height: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20, background: '#00A86B' }} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28 }}>
          <span>Cybersecurity · AI development · AI automation · Web</span>
          <span style={{ color: '#0D3E26' }}>Bayonne, NJ</span>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: 'Gloock', data: gloock, weight: 400, style: 'normal' },
        { name: 'Public Sans', data: publicSans, weight: 400, style: 'normal' },
        { name: 'Montserrat', data: msBold, weight: 800, style: 'normal' },
        { name: 'Montserrat', data: msReg, weight: 400, style: 'normal' },
      ],
    },
  )
}
