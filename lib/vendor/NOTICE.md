# 第三方组件与数据

## astronomy-engine

- 版本：2.1.19
- 作者：Don Cross
- 项目：https://github.com/cosinekitty/astronomy
- 许可证：MIT
- 本包内路径：`lib/vendor/astronomy-engine.js`、`lib/vendor/astronomy-engine.d.ts`
- 用途：行星与月球的 VSOP87 / ELP2000 级数计算。插件内联此构建产物，因此运行时不依赖 `node_modules`。

完整许可证文本：

```
MIT License

Copyright (c) 2019-2024 Don Cross <cosinekitty@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 中国大陆地名索引

- 文件：lib/vendor/places-cn.json（3,328 条，省 / 市 / 区县三级，含经纬度）
- 用途：面板的出生地检索，覆盖到县级，无需联网
- 层级名称来源：中华人民共和国行政区划（民政部公开数据，经 modood/Administrative-divisions-of-China 整理）
- 坐标来源：88250/city-geo（https://github.com/88250/city-geo，由百度地图地理编码接口采集）
- 说明：仅用于把地名换算成排盘所需的经纬度；坐标精度到小数点后三位（约 100 米），对星盘计算的影响远小于 1 角秒。
