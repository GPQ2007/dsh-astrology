# 把 src/*.js、内联的 UMD 天文库、引擎与知识库拼成浏览器可加载的 client.js。
# 用法: powershell -File build.ps1

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$src = Join-Path $root 'src'
$out = Join-Path $root 'client.js'

function Read-Utf8([string]$path) {
  return [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
}

$parts = [System.Collections.Generic.List[string]]::new()

$parts.Add((Read-Utf8 (Join-Path $src '00-head.js')))
$parts.Add((Read-Utf8 (Join-Path $src '05-kit.js')))

# --- 内联 astronomy-engine 的 UMD 构建（纯 CommonJS 风格，只往 exports 上挂） ---
$umd = Read-Utf8 (Join-Path $root 'lib/vendor/astronomy-engine.umd.js')
$parts.Add("`n/* astronomy-engine 2.1.19 · MIT · Don Cross · https://github.com/cosinekitty/astronomy */")
$parts.Add("const A = (() => {`nconst exports = {};")
$parts.Add($umd)
$parts.Add("`nreturn exports;`n})();`n")

# --- 引擎：去掉 ESM 语法后并入同一作用域 ---
$eng = Read-Utf8 (Join-Path $root 'lib/engine.js')
$eng = [regex]::Replace($eng, "(?m)^import \* as A from '[^']*';\s*$", '')
$eng = [regex]::Replace($eng, "(?m)^export \{[^}]*\};?\s*$", '')
$eng = [regex]::Replace($eng, "(?m)^export (const|function|class|let) ", '$1 ')
$parts.Add($eng)

# --- 课程知识库 ---
$kb = Read-Utf8 (Join-Path $root 'kb/concepts.json')
$count = ([regex]::Matches($kb, '"category"')).Count
$parts.Add("`n/* 课程知识库：$count 条组件概念，来自《现代占星系统课程》转写 */")
$parts.Add("const CONCEPTS = $kb;`n")

# --- 地名索引（中国大陆到县级），面板构建前注入 ---
$places = Read-Utf8 (Join-Path $root 'lib/vendor/places-cn.json')
$placeCount = ([regex]::Matches($places, '",')).Count
$parts.Add("`n/* 中国大陆地名索引：$placeCount 条，到县级 */")
$parts.Add("const PLACES = $places;`n")

$parts.Add((Read-Utf8 (Join-Path $src '30-panels.js')))
$parts.Add((Read-Utf8 (Join-Path $src '90-app.js')))

$all = $parts -join "`n"
$utf8 = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($out, $all, $utf8)

$bytes = (Get-Item $out).Length
"BUILT $out"
"BYTES=$bytes  CONCEPTS=$count  PARTS=$($parts.Count)"
