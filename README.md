cropper.current.reset()
// cropper.current.moveTo(0, 0)
cropper.current.scale(1024 / 1200)
cropper.current.setCanvasData({
   left: 0,
   top: (1200 - 1024) / 2,
})
cropper.current.setData({
   width: 1024,
   height: 1024,
   x: 0, y: 0
})

<!-- install project: delete package-log.json -> npm install --legacy-peer-deps or  npm install --force -->

<!-- Extract message -->
yarn extract "src/**/*.{js,ts,tsx,vue}" --out-file lang/vi.json lang/en.json --id-interpolation-pattern '[sha512:contenthash:base64:6]' --format formatter.js

<!-- Install simplelocalize command-line -->
# macOs / Linux / Windows (WSL)
curl -s https://get.simplelocalize.io/2.4/install | bash
# Windows (PowerShell)
. { iwr -useb https://get.simplelocalize.io/2.4/install-windows } | iex;

<!-- Upload file json to TMS -->
simplelocalize upload \
 --apiKey 8dd431c62aFfd443FF4EEf10ff43197A65Deff60Fb0D76e4 \ 
 --languageKey vi \ 
 --uploadPath ./src/_metronic/i18n/messages/vi-new.json \
 --uploadFormat single-language-json

<!-- Dowload file json from TMS -->
simplelocalize download \
  --apiKey 8dd431c62aFfd443FF4EEf10ff43197A65Deff60Fb0D76e4 \
  --languageKey en \
  --downloadFormat single-language-json \
  --downloadPath ./src/_metronic/i18n/messages/en-new.json

<!-- Auto translate -->
simplelocalize auto-translate --languageKeys en --apiKey 8dd431c62aFfd443FF4EEf10ff43197A65Deff60Fb0D76e4 # sme-webapp
