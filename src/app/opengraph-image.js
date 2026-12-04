import { ImageResponse } from 'next/og';
import { APP_NAME } from '@/constants';

// Share preview for links posted on WhatsApp, X, LinkedIn etc.
export const alt = `${APP_NAME}: online mock tests for Banking, SSC and Railway exams`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 80, background: '#0b295b', color: '#fff', fontFamily: 'sans-serif' }}>
        <div style={{ fontSize: 40, fontWeight: 700, color: '#7fb0ff' }}>{APP_NAME}</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1, letterSpacing: -3 }}>Every mock, measured.</div>
          <div style={{ fontSize: 36, color: '#d6e0f2', marginTop: 32 }}>Mock tests for IBPS PO · SBI PO · SSC CGL · RRB NTPC</div>
        </div>
        <div style={{ fontSize: 30, color: '#7fb0ff' }}>Start free · Pro from ₹99/month</div>
      </div>
    ),
    size,
  );
}
