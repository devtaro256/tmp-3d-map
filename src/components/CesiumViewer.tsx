'use client'

import { useEffect, useRef } from 'react'

// Cesiumを動的にインポート
let Cesium: typeof import('cesium') | null = null

export default function CesiumViewer() {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<InstanceType<typeof import('cesium').Viewer> | null>(null)

  useEffect(() => {
    let mounted = true

    const init = async () => {
      if (!containerRef.current) return

      // Cesiumを動的にロード
      if (!Cesium) {
        Cesium = await import('cesium')
        await import('cesium/Build/Cesium/Widgets/widgets.css')
      }

      // CESIUM_BASE_URL設定
      ;(window as unknown as { CESIUM_BASE_URL: string }).CESIUM_BASE_URL = '/cesium/'

      // PLATEAUトークン設定
      Cesium.Ion.defaultAccessToken =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJiODVhMmQ5OS1hOWZjLTQ3YmYtODlmNi1lNWUwY2MwOGUxYTMiLCJpZCI6MTQ5ODk3LCJpYXQiOjE2ODc5MzQ3NDN9.OG0mc3i7ZxGwHQjlMv3TRjiOvKWpzxglxmJRaUIykTY'

      if (!mounted || viewerRef.current) return

      // 千代田区の境界範囲を定義
      const chiyodaBounds = Cesium.Rectangle.fromDegrees(139.73, 35.67, 139.78, 35.70)

      // OpenStreetMapベースレイヤー（千代田区範囲のみ）
      const osmImagery = new Cesium.OpenStreetMapImageryProvider({
        url: 'https://tile.openstreetmap.org/',
      })
      const osmLayer = new Cesium.ImageryLayer(osmImagery, {
        rectangle: chiyodaBounds,
      })

      // Viewer作成
      const viewer = new Cesium.Viewer(containerRef.current, {
        baseLayerPicker: false,
        geocoder: false,
        homeButton: false,
        sceneModePicker: false,
        navigationHelpButton: false,
        animation: false,
        timeline: false,
        fullscreenButton: false,
        baseLayer: osmLayer,
      })
      viewerRef.current = viewer

      // PLATEAU-Ortho（航空写真）千代田区範囲のみ
      const orthoProvider = new Cesium.UrlTemplateImageryProvider({
        url: 'https://api.plateauview.mlit.go.jp/tiles/plateau-ortho-2023/{z}/{x}/{y}.png',
        minimumLevel: 10,
        maximumLevel: 19,
        rectangle: chiyodaBounds,
      })
      viewer.imageryLayers.addImageryProvider(orthoProvider)

      // PLATEAU-Terrain をロード
      try {
        const terrainProvider = await Cesium.CesiumTerrainProvider.fromIonAssetId(3258112)
        if (mounted && viewerRef.current) {
          viewer.scene.terrainProvider = terrainProvider
          console.log('PLATEAU-Terrain loaded')
        }
      } catch (e) {
        console.warn('Terrain load error:', e)
      }

      // 建物をロード（千代田区のみ）
      try {
        const chiyodaTileset = await Cesium.Cesium3DTileset.fromUrl(
          'https://plateau.geospatial.jp/main/data/3d-tiles/bldg/13100_tokyo/13101_chiyoda-ku/low_resolution/tileset.json'
        )
        if (mounted && viewerRef.current) {
          viewer.scene.primitives.add(chiyodaTileset)
          console.log('千代田区 loaded')

          // 千代田区にカメラをフォーカス
          viewer.zoomTo(chiyodaTileset, new Cesium.HeadingPitchRange(0, Cesium.Math.toRadians(-45), 3000))
        }
      } catch (e) {
        console.warn('千代田区 load error:', e)
      }
    }

    init()

    return () => {
      mounted = false
      if (viewerRef.current && !viewerRef.current.isDestroyed()) {
        viewerRef.current.destroy()
      }
      viewerRef.current = null
    }
  }, [])

  return <div ref={containerRef} className="w-full h-full" />
}
