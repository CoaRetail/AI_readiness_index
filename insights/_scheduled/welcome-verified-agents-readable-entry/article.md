## なぜGoogle-AgentをWAFで止めると、正規の依頼まで失うか？

Google「Allow Google-Agent traffic」（最終更新2026-11-17 UTC）は、`Google-Agent`が利用者依頼でGoogleインフラからWebを操作する際のUser-Agentであり、**user-triggered-agents.json**のIPレンジとセットで検証すべきだと述べています。実験として**Web Bot Auth**（`Signature-Agent: g="https://agent.bot.goog"`）でHTTP Message Signatures（RFC 9421）署名付きリクエストもあり、公開鍵は`https://agent.bot.goog/.well-known/http-message-signatures-directory`です。CDN・WAF・ボット対策でこれらを**検証したうえで許可**し、広いデータセンターASNブロックやAIエージェント一括拒否より**優先度の高いAllowルール**を置くべきだ、とトラブルシュート項が列挙しています。CAPTCHAやレート制限、カート・APIまで含む導線も対象です。11/30予約のCloudflare×OpenAIディスカバリー記事がインデックス登録の話なら、本稿は**検証済みエージェントを生かす運用**に焦点を当てます。

## Cloudflare Search for Agentsは何を自動で公開するか？

Cloudflareブログ「Introducing Search for Agents」（2026-11-25）は、ゾーンのトグルでAI Searchインスタンスを作り、クロール・インデックスし、**`agent:endpoint`メタ**と**`/.well-known/search`**で検索APIを各HTMLページに告知する、と説明しています。HTML例では`agent:instructions`・`agent:method`・`agent:documentation`も付き、Markdown for Agents有効時はYAML front matterにも同内容が載ります。返却は**生成回答ではなくMarkdownの検索結果**で、エージェント側モデルが会話内で使う前提です。QUERYメソッド（RFC 10008）もサポート、とあります。Bot管理・AI Crawl Control・WAFがそのまま効くため、Search for Agentsをオンにしても**ブロック設定は別途**です。

## Parseの300サイト実測は、読み取り口で何が足りないか？

Parseの自社研究（2026-11-20公開、**Parse自社インデックス**）は、2026-09-01〜11-19にAI検索で多く引用された**300ホスト**を2026-11-20に生プローブしました。**46.00%**が有効な`/llms.txt`、**15.00%**が`Accept: text/markdown`に応答。62組のペアでネイティブMarkdownは中央値**25.41×**のトークン削減。plain HTTPで取得できない上位引用URLは**19.67%**、OAI-SearchBotを非OpenAIベンチIPで拒否するのは**23.67%**です。カテゴリ別ではE-commerceの生HTMLブロート中央値**78.62×**など。引用されるサイトでも、エージェント向けの軽い取り出し口が未整備な例が多い、という**サイト側Readiness**の話です。

## SagBotの6,486サイトは、ブロックは少ないが準備は不足か？

SagBotの自社スキャン「AI readiness of 6,486 websites」（2026-11-24公開、11-29更新、**CC BY 4.0・SagBotデータ**）は、Agent-readyスコア中央値**65**対SEO部分**100**。Markdown未提供**90%**、Content Signals未公開**85%**、`llms.txt`なし**40%**。**6,486中37サイトだけ**が検索クローラーまたはuser-triggered agentをブロック（`Google-Agent`は9サイト、`<1%`）。学習用クローラー拒否は11%に及ぶが、**回答用・依頼型ボットの拒否は稀**、と表にまとめています。母集団はローンチディレクトリ由来が多く全Webの代表ではありません。

## 運用で先に揃えるのは何か？

一次情報を並べると、**(1) verified bot許可（Google-Agent＋署名、Forterも署名付きエージェント言及）**、**(2) サイト内検索エンドポイントやMarkdown/llms.txtなどエージェント可読の取り出し口**、**(3) 訓練拒否と混同しないボット区分**、の3層が独立しています。SagBotが示す「ブロックは少ないがファイルがない」状態では、止めずに迎えても**読める情報が薄い**ままです。Parseが示すチャレンジ・403は、許可リスト以前の壁になり得ます。

> **出典：** [Allow Google-Agent](https://developers.google.com/crawling/docs/crawlers-fetchers/allow-google-agent)（2026-11-17・IP/署名検証）／[Cloudflare Search for Agents](https://blog.cloudflare.com/search-for-agents/)（2026-11-25・agent:endpoint・/.well-known/search）／[Parse agent readability](https://parse.gl/research/agent-readability-html-vs-markdown-and-llms-txt)（300サイト・2026-11-20・自社）／[SagBot AI readiness](https://sagbot.app/research/ai-readiness-2026)（6,486サイト・37が検索/UTAブロック・自社）