// Icon 🔇 nhỏ (VOICE-OFF-01): mất mạng mà bộ giọng tải sẵn chưa đủ → giọng đọc tạm tắt; tự mất khi có mạng hoặc đủ bộ.
// Không bấm được (không chặn chạm vào game), tự gắn vào <body> để không đụng cây giao diện chính.
import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { speech } from '@/app/speech';
import './voiceOffChip.css';

function VoiceOffChip() {
  const [off, setOff] = useState(speech.suspended);
  useEffect(() => speech.onChange(() => setOff(speech.suspended)), []);
  if (!off) return null;
  return (
    <div class="voice-off-chip" role="status" aria-label="Giọng đọc tạm tắt vì không có mạng" data-testid="voice-off-chip">
      🔇
    </div>
  );
}

export function mountVoiceOffChip(): void {
  const el = document.createElement('div');
  el.id = 'voice-off-root';
  document.body.appendChild(el);
  render(<VoiceOffChip />, el);
}
