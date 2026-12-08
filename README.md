# Level1の凄腕 静的サイト
- 再生成: `node build/build.js && python3 build/og.py`（build/source.html が元データ）
- デプロイ: このフォルダで `npx wrangler deploy`（public/ を Workers Static Assets として配信）
- wrangler.jsonc の name は公開URL（worker.level1gachi.workers.dev）から推測した "worker"。既存Workerの名前と違う場合は合わせること。
- 既存Workerに自前のスクリプトがある場合は、assets のみの構成に置き換わる。
