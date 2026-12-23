# Vergi Hukuku vize videosu
1. `script.py` senaryo, `uret.py 12 13 14` eksik bölümlerin sesi (ElevenLabs), `data.py` ses zamanları → `film/data.js`
2. `film/` HyperFrames projesi: `rig.js` karakterler, `act.js` oyunculuk ve dudak hareketi, `props.js` eşya/mekân, `scenes1-4.js` sahneler
3. `node efekt-listesi.js` → `efektler.json`; `python3 mix.py efektler.json muzik/muzik0.mp3 muzik/muzik1.mp3` → `film/ses/mix.m4a`
4. `film/index.html` içindeki `data-duration` değerleri `data.js` TOTAL ile aynı olmalı
5. `bash render-parca.sh <no> <başlangıç> <bitiş> <mutlak klasör>`; parçalar ffmpeg ile birleştirilir

Müzik MusicGen-small ile üretildi (model ağırlıkları CC-BY-NC): yalnız kişisel/ticari olmayan kullanım.
