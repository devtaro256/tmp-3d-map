const fs = require('fs')
const path = require('path')

const cesiumSource = path.join(__dirname, '../node_modules/cesium/Build/Cesium')
const cesiumDest = path.join(__dirname, '../public/cesium')

const directories = ['Workers', 'ThirdParty', 'Assets', 'Widgets']

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) {
    console.log(`Source not found: ${src}`)
    return
  }

  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true })
  }

  const entries = fs.readdirSync(src, { withFileTypes: true })

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)

    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath)
    } else {
      fs.copyFileSync(srcPath, destPath)
    }
  }
}

console.log('Copying Cesium assets to public folder...')

// Create cesium directory if it doesn't exist
if (!fs.existsSync(cesiumDest)) {
  fs.mkdirSync(cesiumDest, { recursive: true })
}

for (const dir of directories) {
  const src = path.join(cesiumSource, dir)
  const dest = path.join(cesiumDest, dir)
  console.log(`Copying ${dir}...`)
  copyRecursive(src, dest)
}

console.log('Cesium assets copied successfully!')
