## 年末商戦のピーク日、エージェントの「来店」は人間と比べてどの規模か？

ピーク日でも人間セッションに比べるとエージェントはごく一部です。[Microsoft Clarityのブログ](https://clarity.microsoft.com/blog/ai-agents-black-friday-cyber-monday/)（2026-12-03、一次・自社データ）は、エージェント流入が最も多かった979のコマース案件（1,047ドメイン）を対象に、2026年11月18〜30日を見ています。ピークの11月28日にはエージェントセッション497,870件に対し、人間セッションは約5億4,600万件でした。エージェントは来訪としては急増していますが、店の大部分の流量は依然として人間です。

## エージェントセッションのうち購入まで進んだのは何割か？

全エージェントを合わせると、だいたい500セッションに1件程度の購入検知にとどまります。同じClarityの集計では、期間中のエージェントセッションと購入検知は次のとおりです（いずれもClarityの検知ベース）。Meta（Muse）3,041,945／6,148（0.20%）、OpenAI 1,915,904／3,306（0.17%）、Google 73,817／63（0.09%）、Anthropic 53,643／379（0.71%）、Copilot 39,522／355（0.90%）。Clarityは、エージェント主体のセッションに人間への引き継ぎが含まれる場合があるため、購入がエージェント単独完了とは限らないと注記しています。人間が最も見たブランドはNike・Alo Yoga・UGG、エージェントが最も見たのはApple・Nike・Ninjaで、重なりは部分的です。

## 調査ではショッパーはAIを使ったが、購入を任せる意思はあるか？

「AIで買い物を手伝ってもらった」と「AIに買い切りを任せる」は別です。[Search Engine JournalのSlobodan Manic氏](https://www.searchenginejournal.com/more-than-half-of-shoppers-used-ai-on-black-friday-but-ai-agents-only-placed-1-order-in-6150/600426/)（2026-12-07、報道・分析）は、NRF（3,366成人）53%、ICSC 57%、PYMNTS Intelligence（2,387人）57%がAIで買い物を手伝ってもらった、と整理しています（ICSCとPYMNTSは2025年は50%）。一方、購入をAIに任せる予定はICSCで9%だけ、としています。[Fortune](https://fortune.com/2026/12/07/ai-shopping-agents-black-friday-accenture-song-oteh-arm-badani-brainstorm-ai/)（2026-12-07、報道）にAccenture SongグローバルCEOのNdidi Oteh氏は、米国のブラックフライデー／サイバーマンデー購入の1%未満がAIエージェント経由で、来年は10%に近づく見込みだと語っています（後者は予測でありデータではありません）。Accentureの2026年1月調査（16か国25,590消費者）では、購入を個人AIエージェントに親友より信頼する74%に対し、完全自律ショッピングに開放的なのは9%、と報じられています。

## SEJが引用するTriple Whaleの集計では、エージェント注文はShopify全体のどの程度か？

Shopify向けの別系統です。[SEJが引用するTriple Whaleの集計](https://www.searchenginejournal.com/more-than-half-of-shoppers-used-ai-on-black-friday-but-ai-agents-only-placed-1-order-in-6150/600426/)（Triple Whale利用Shopifyストア、11月27〜30日）では、AI経由クリック後に人が自分で買った注文は94,553件（前年16,336件）でした。エージェントが置いた注文は2,323ブランドで5,708件、同集計の3,510万注文の約6,150件に1件、売上845,000ドルは38億ドルの0.02%、平均注文額は約148ドル（全体約108ドル）です。Clarityのセッション比とTriple Whaleの注文比は定義が異なり、併記しても同じ分母ではありません。

## 日本の生活者は、購入・決済までAIに任せられるか？

多くは「任せられる商材がない」と答え、任せる上限額も小さい傾向があります。[電通 第5回「AIに関する生活者意識調査」](https://www.dentsu.co.jp/news/release/2026/1208-011146.html)（2026-12-08、一次・調査）（AI利用経験者3,000人、15〜69歳、2026-09-18〜20）では、購入・決済まで任せてもよい商材が「ない」が62.7%。任せてもよい商材がある人（全体の37.3%、n=1,119）の1回あたり上限は5,000円未満59.6%、1万円未満81.8%、平均約2.3万円でした。毎日〜週4日以上AIを使う人は平均約2.9万円、それ以外は約1.5万円です。

## 来訪だけのエージェントに、顧客の購入を終わらせるには何を整えるか？

読み取れる商品事実、はっきりした価格・在庫・返品、エージェント向けチェックアウトと引き継ぎ、セッションと購入の別計測の四つが前提になります。年末年始明けの1月は、流入が人間中心に戻っても、エージェントのプレビュー来訪だけが残る店が出ます。価格・SKU・在庫・返品条件をページ上で矛盾なく書き、決済前の本人確認や上限額が取れる導線を用意し、ClarityやShopifyログで「エージェントセッション」と「購入完了」を分けて見る——顧客の用事が最後まで終わるかは、来訪数よりこの整備にかかります。

> **出典：** [Microsoft Clarity — AI Agents Black Friday Cyber Monday](https://clarity.microsoft.com/blog/ai-agents-black-friday-cyber-monday/)（一次・自社データ）／[Search Engine Journal — AI Agents 1 in 6150](https://www.searchenginejournal.com/more-than-half-of-shoppers-used-ai-on-black-friday-but-ai-agents-only-placed-1-order-in-6150/600426/)（報道・分析）／[Fortune — Accenture Song Oteh](https://fortune.com/2026/12/07/ai-shopping-agents-black-friday-accenture-song-oteh-arm-badani-brainstorm-ai/)（報道）／[電通 — AI生活者意識調査 第5回](https://www.dentsu.co.jp/news/release/2026/1208-011146.html)（一次・調査）