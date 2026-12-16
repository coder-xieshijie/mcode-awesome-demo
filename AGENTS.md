# AGENTS.md — mcode-awesome-demo

用 AI Coding Agent 制作的公开 Awesome Demo 作品集，不限制必须是 MiniMax 的模型，也不限制必须是 MiniMax Code（MCode）客户端。约定和 demo 索引见 [README.md](README.md)（[中文](README.zh-CN.md)）。

- 新做一个 demo：新建一个子目录，写好它自己的 `README.md`（内容按根 README「约定」，在 `PROCESS.md` 如实记录所用客户端与模型），再到 `README.md` 与 `README.zh-CN.md` 的索引和快速演示里同步补齐条目。不在根目录放 demo 的代码或产物。
- 同一题跨模型、跨客户端或多轮对比时，归档在同一个主题子目录下，按版本再分子目录。
- 改已有 demo 只动它自己的子目录；改完核对它的 README 与中英文根索引是否一致。
- 大体积、可重跑的产物不入库，先在 demo 的 `.gitignore` 里排除，再提交。
- 提交时只 add 本轮改动的文件，直接在 `main` 上提交。
- 明文密钥和凭据不入库。
