# 3D Map Viewer

Next.js + CesiumJS を使用した3D地図ビューアーアプリケーション。
国土交通省のPLATEAU 3D都市モデルを表示します。

## 技術選定

### フレームワーク

| 技術 | バージョン | 選定理由 |
|------|-----------|---------|
| Next.js | 16.0.7 | App Router対応、SSR/SSG、最適化機能 |
| React | 19.2.0 | 最新のReact機能（Suspense、Concurrent Mode等） |
| TypeScript | 5.x | 型安全性、開発体験の向上 |
| Tailwind CSS | 4.x | ユーティリティファーストCSS、高速なスタイリング |

### 3Dマップ・地図関連

| 技術 | バージョン | 選定理由 |
|------|-----------|---------|
| CesiumJS | 1.136.0 | 3D地球儀・地図表示のデファクトスタンダード。3D Tiles、地形、空撮写真に対応 |

#### CesiumJSを選んだ理由

1. **3D Tilesネイティブ対応**: PLATEAUの3D都市モデル（3D Tiles形式）を直接読み込み可能
2. **地形表示**: Cesium Ion経由でPLATEAU-Terrainを利用可能
3. **高い拡張性**: イメージレイヤー、3Dモデル、ポイントクラウド等を自由に追加可能
4. **活発な開発**: Cesium社による継続的なメンテナンス
5. **商用利用可能**: Apache 2.0ライセンス

### データフロー

```
┌─────────────────────────────────────────────────────────────────┐
│               PLATEAU配信サーバーからデータを取得                  │
│  ├─ plateau.geospatial.jp      ... 3D Tiles（建物モデル）        │
│  ├─ Cesium Ion (ID: 3258112)   ... Terrain（地形）              │
│  └─ api.plateauview.mlit.go.jp ... Ortho（航空写真タイル）       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              CesiumJSで取得したデータをブラウザ描画                │
│  ├─ Cesium3DTileset         ... 3D Tilesのパース・描画          │
│  ├─ CesiumTerrainProvider   ... 地形メッシュ生成                │
│  └─ UrlTemplateImageryProvider ... タイル画像レイヤー           │
└─────────────────────────────────────────────────────────────────┘
```

### 地図データソース

| データ | 提供元 | 用途 |
|--------|-------|------|
| PLATEAU 3D Tiles | 国土交通省 | 3D建物モデル（千代田区） |
| PLATEAU-Terrain | 国土交通省（Cesium Ion経由） | 地形データ |
| PLATEAU-Ortho | 国土交通省 | 航空写真タイル |
| OpenStreetMap | OSM Foundation | ベースマップ（道路・地名等） |

### アーキテクチャ

```
src/
├── app/
│   ├── layout.tsx    # ルートレイアウト
│   ├── page.tsx      # メインページ（CesiumViewerを動的インポート）
│   └── globals.css   # グローバルスタイル
├── components/
│   └── CesiumViewer.tsx  # Cesiumビューアーコンポーネント
public/
└── cesium/           # Cesium静的アセット（postinstallで自動コピー）
scripts/
└── copy-cesium.js    # Cesiumアセットコピースクリプト
```

### CesiumJS Next.js統合の注意点

1. **クライアントサイドのみ**: CesiumはSSRに対応していないため、`'use client'`ディレクティブと動的インポートを使用
2. **静的アセット**: Cesiumの静的アセット（Workers, Assets, Widgets）を`public/cesium/`にコピーする必要がある
3. **CESIUM_BASE_URL**: window変数でアセットパスを設定

## セットアップ

```bash
# 依存関係インストール（postinstallでCesiumアセットも自動コピー）
npm install

# 開発サーバー起動
npm run dev
```

## 表示エリア

現在、千代田区を中心とした範囲を表示しています。

- 座標範囲: 経度 139.73° - 139.78°, 緯度 35.67° - 35.70°
- 3D建物: 千代田区の低解像度モデル

## ライセンス

- CesiumJS: Apache 2.0
- PLATEAUデータ: [PLATEAU利用規約](https://www.mlit.go.jp/plateau/site-policy/)に準拠
- OpenStreetMap: ODbL

## 参考リンク

- [CesiumJS Documentation](https://cesium.com/learn/cesiumjs/ref-doc/)
- [PLATEAU VIEW](https://www.mlit.go.jp/plateau/)
- [PLATEAU 3D Tiles配信](https://github.com/Project-PLATEAU/plateau-streaming-tutorial)
