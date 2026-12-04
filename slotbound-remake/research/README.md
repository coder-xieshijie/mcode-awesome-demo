# 调研

目标是把原作机制摸到能 1:1 复刻的细度。结论分「已核对」和「未核对」两份写，不混在一起。

| 文件 | 内容 |
|---|---|
| [verified.md](verified.md) | 官方一手来源核对过的事实 |
| [unverified.md](unverified.md) | 第三方说法、推断、需要实机核对的清单 |
| [art-assets.md](art-assets.md) | 可直接用的美术和音频素材：许可、体积、网格、覆盖范围、缺口 |

## 来源

| 来源 | 用途 | 获取方式 |
|---|---|---|
| Steam 商店 API `appdetails?appids=4459590` | 名称、开发者、发售日、价格、平台、简介、截图 | curl |
| Steam 公告 API `ISteamNews/GetNewsForApp/v2/?appid=4459590&count=100` | 33 条官方社区公告，以补丁说明为主 | curl |
| 商店页 8 张截图里的前 4 张 | 界面布局 | curl |
| 手游下载站（9k9k、逗游、聚侠等） | 只作线索，不当事实 | 网页搜索 |
| Kenney 素材页（kenney.nl/assets/…） | 13 个包的许可和内容 | curl 带浏览器 UA |
| OpenGameArt、itch.io、GitHub 的素材页 | 许可原文和作者写的清单 | curl |

## 重跑抓取

```bash
mkdir -p research/raw
curl -sS -o research/raw/steam_appdetails_4459590.json 'https://store.steampowered.com/api/appdetails?appids=4459590&l=schinese'
curl -sS -o research/raw/steam_news_4459590.json 'https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=4459590&count=100'
```

`research/raw/` 在 `.gitignore` 里，不入库。
