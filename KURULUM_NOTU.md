# Kurulum Notu

## Seçilen araçlar

- **OpenMontage**: https://github.com/OpenMontageInc/OpenMontage

Animate, OpenMotion, video-use ve HyperFrames seçilmedi, bu yüzden ayrıca kurulmadı.
(Not: OpenMontage kendi kurulumunda HyperFrames'i yalnızca dahili render motoru olarak npx önbelleğine alıyor.)

## Kurulum (resmi yöntem: README "Quick Start")

Önkoşullar: Python 3.10+, FFmpeg, Node.js 22.23.4+, make.

```bash
git clone https://github.com/OpenMontageInc/OpenMontage.git
cd OpenMontage
make setup          # .venv oluşturur, Python + Remotion + Piper TTS + HyperFrames önbelleği, .env dosyası
make install-dev    # yalnızca testleri çalıştırmak için (pytest)
```

Bu oturumda kurulum yeri: `/home/user/openmontageinc/openmontage`
(Bulut kapsayıcısı geçicidir. Oturum kapanınca kurulum silinir, yukarıdaki komutlarla yeniden kurulur.)

## Doğrulanan komutlar (OpenMontage klasöründe)

| Komut | Sonuç |
|---|---|
| `make setup` | Başarılı |
| `make install-dev` | Başarılı |
| `make test-contracts` | 1515 geçti, 9 atlandı |
| `make preflight` | Araç kaydı çalışıyor: anahtarsız 39 araç hazır, 121 araç anahtar bekliyor |
| `make hyperframes-doctor` | OK |
| `make demo-list` | 5 ücretsiz demo listelendi |
| `.venv/bin/python render_demo.py animated-reel-20s` | 21 saniyelik 1920x1080 MP4 üretildi (yerel render, ücretsiz) |

## API anahtarları (hepsi isteğe bağlı)

Anahtarları sohbete yapıştırmayın.

- **Kendi bilgisayarınızda:** OpenMontage klasöründeki `.env` dosyasını bir metin düzenleyiciyle açın ve
  ilgili satırdaki `your-key` yerine anahtarınızı yazın (örnek: `ELEVENLABS_API_KEY=...`).
  `.env` dosyası git'e gönderilmez.
- **Bu bulut oturumunda:** claude.ai → Claude Code → ortam (environment) ayarları → ağ gizli anahtarları
  (network secrets) bölümünden ilgili sağlayıcının alan adı için anahtarı ekleyin. Anahtar istekler giderken
  otomatik eklenir. ElevenLabs (api.elevenlabs.io) bu ortamda zaten bağlı.

Ücretli sağlayıcılarla üretim (görüntü, video, ses) ücret doğurabilir. Bu adımlar her seferinde önce onayınıza sunulacak.
