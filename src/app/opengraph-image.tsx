import { ImageResponse } from 'next/og'

export const alt = 'Puravox Enterprise — Software & AI Systems Engineering'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#0D0D12',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'sans-serif',
          color: '#ffffff',
          position: 'relative',
        }}
      >
        {/* Subtle dot-grid background pattern */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: 0.08,
            backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />

        {/* Ambient blue glow decoration */}
        <div
          style={{
            position: 'absolute',
            top: '-200px',
            left: '-200px',
            width: '600px',
            height: '600px',
            borderRadius: '50%',
            background: '#2563EB',
            opacity: 0.18,
            filter: 'blur(100px)',
          }}
        />

        {/* Brand Card Content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
          }}
        >
          {/* Logo badge and brand title */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              marginBottom: '32px',
            }}
          >
            {/* Visual shape representing the logo */}
            <div
              style={{
                width: '42px',
                height: '28px',
                background: 'linear-gradient(135deg, #2563EB 0%, #60A5FA 100%)',
                borderRadius: '6px',
              }}
            />
            <span
              style={{
                fontSize: '48px',
                fontWeight: 'bold',
                letterSpacing: '-0.03em',
              }}
            >
              Puravox<span style={{ color: '#2563EB' }}>.</span>
            </span>
          </div>

          {/* Headline */}
          <span
            style={{
              fontSize: '64px',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              textAlign: 'center',
              maxWidth: '900px',
              lineHeight: 1.15,
              backgroundImage: 'linear-gradient(90deg, #FFFFFF 0%, #D1D5DB 100%)',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            Software that scales your business.
          </span>

          {/* Eyebrow info */}
          <span
            style={{
              fontSize: '20px',
              color: '#3B82F6',
              fontWeight: 500,
              marginTop: '36px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
            }}
          >
            Enterprise Software Development
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
