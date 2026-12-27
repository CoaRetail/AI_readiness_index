## 推薦が増えると、なぜ注文が減ることがあるのか？

[arXiv 2612.34869「Marketing to Shopping Agents」](https://arxiv.org/abs/2612.34869)（2026-12-21、査読前）は、ある商品を目立たせることで、条件を確認しやすかった別の商品が選ばれなくなる場合を考えます。たとえば返品無料を支払い前に確認する指示があるのに、目立った側の商品はその条件を確かめられず、承認待ちのまま注文が止まる、という例です。

これは既存研究を統合して条件と仮説を導いた論文で、注文が実際に減ることを市場の実験で測ったものではありません。論文は、順位を変えなくても、残っていた条件を確かめられる情報を足せば購入が成立する可能性も指摘しています。

## 実際のサイトではどこでつまずくのか？

[Duane Forrester氏の寄稿](https://www.searchenginejournal.com/an-agent-tried-to-book-a-call-on-my-website-and-found-5-problems-no-human-would-see/602355/)は、自分のサイトでAnthropicのClaudeに問い合わせと予約を試させ、五つの問題を報告しています。人には見えない迷惑投稿対策の欄、成功応答なのに破棄される送信、ページ間で食い違うサービス説明、同じ予定表につながりスクリプトなしでは空になる予約導線、価格を公開しない方針がどこにも書かれていないことです。

一つのサイトを一系統のエージェントで試した結果です。それでも、robots.txtやsitemap、llms.txtの有無を確かめるだけでは、用事が完了するかは分からないことを示しています。

## モデルに名前が出れば選ばれるのか？

[Ecommerce News Asia](https://ecommercenews.asia/story/ai-shopping-agents-split-retailer-visibility-in-singapore)（2026-12-23）は、MARK社の調査を報じています。シンガポールの2人掛けソファでは、CastleryはAIモデル3種の回答の71%に登場した一方、買い物エージェントInstinctの100回答では27回、1位は1回でした。

InstinctがCastleryを勧めた回答に価格が含まれた割合は48%で、他の主な4社は90%近くでした。価格の読み取りやすさが一因とみられる相関で、因果を示したものではありません。

## 承認はどこに置けばよいのか？

[AnthropicはClaude Duet](https://claude.com/changelog/claude-duet-out-of-research-preview)について、メール送信や購入のような重要な操作の前には確認するよう作ったとしつつ、予約した作業の実行時など、毎回は尋ねない場合があると明記しています。エージェントの側に確認機能があっても、店の側の確認が不要になるわけではありません。

商品ページに型番ごとの返品条件、価格、在庫を書き、確認できない条件があれば人が答えられる連絡先を示してください。フォームは送信結果を画面で明示し、予約や会計はスクリプトや第三者部品を含めて、最後まで通るかを実際に試すのが確実な点検方法です。

> **出典：** [arXiv 2612.34869 — Marketing to Shopping Agents](https://arxiv.org/abs/2612.34869)（論文・査読前）／[Search Engine Journal — Duane Forrester: agent booking test](https://www.searchenginejournal.com/an-agent-tried-to-book-a-call-on-my-website-and-found-5-problems-no-human-would-see/602355/)（寄稿・単一サイト試験）／[Ecommerce News Asia — MARK research](https://ecommercenews.asia/story/ai-shopping-agents-split-retailer-visibility-in-singapore)（二次報道）／[Claude — Claude Duet is out of research preview](https://claude.com/changelog/claude-duet-out-of-research-preview)（公式変更履歴）
