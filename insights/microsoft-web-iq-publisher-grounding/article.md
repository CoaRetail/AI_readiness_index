## Microsoft Web IQは何を一般提供し、何をまだプレビューか？

Bing Web IQブログ（2026-11-17）は、Azure顧客向けに**Web IQを広く利用可能**にし、価格を下げた、と発表しています。**Web IQ Auto**が既定で、Web・画像・動画・ニュース・天気・場所などを1コールでオーケストレーションし、ページ全体ではなく根拠に使える抜粋を返す、と説明があります。**Auto Advanced**は不足時にクエリを洗練して追加取得します。新ソースとして**Weather**（一般提供）、**Places**（2億以上の事業・場所）、**Commerce**（**プライベートプレビュー**、400億オファー規模と記載）が挙がります。Bing Blogは、500件の代表クエリで自社ソリューションが次点比**57%多くマッチした製品を返した**と書いていますが、脚注で**Microsoft内部評価（2026-11）**と明記しており、第三者ベンチではありません。本数値は記事本文では省略可能な内部評価です。

## BingbotはSearch・Copilot・Web IQでどう共有されるか？

同投稿は、**Bingbot**がMicrosoftの文書化されたクローラーで、Bing Search・Copilot・**Web IQ**を支え、出版社がBingbotを識別してアクセス選好を設定できる、と述べています。Web IQはMicrosoft独自インデックスから結果を出し、各結果は元ソースへリンクする、とあります。12/04予約の学習用`__usage_ai-training`トークンとは別に、ここは**グラウンディング用の取得パイプライン**の話です。

## 出版社のグラウンディング選好は、10/30のBlogでどう分かれたか？

Microsoft Bing Search Blog（2026-10-30、Krishna Madhavan氏）は、**AI Training**（共有robots.txtトークン`__usage_ai-training`とページ上書き）と**AI Grounding**（ページ単位のみ）を独立に選べる、と説明しています。Groundingの`DisallowExtended`は、AI Mode・AI Overview・Copilot・Microsoft 365向けグラウンディングに限り、**Web IQやFoundry APIなど第三者向けグラウンディングサービスは対象外**、と書かれています。2027-02-01から新設定をクロール時に尊重し、2027-03-01以降`NoArchive`/`NoCache`を学習・グラウンディング設定として読まない、との移行日程があります。訓練をDisallowしGroundingをAllowする組み合わせも表で例示されています。

## robots.txtとインデックス拒否はWeb IQにどう効くか？

Web IQ一般提供Blogは、出版社制御として③のうち**Grounding**（10/30のページ選好）、**Crawling**（robots.txtでBingbot拒否→インデックスに入らずWeb IQが引けない）、**Indexing**（インデックス拒否で検索インデックスから除外）を並列に挙げ、**Web IQ Scopes**で顧客が許可・除外ドメインを絞れる、ともあります。クロール拒否とグラウンディング拒否は別レバーです。

## エンタープライズ向けのデータ留保はどうなるか？

同Blogは、規制産業向けAzure管理顧客に**Zero Query Logging**（クエリ非保持）がある、Web IQをMicrosoft IQと組み合わせて社内外知識を束ねる、Azureの調達・課金に載る、と述べています。FreshSearchという鮮度ベンチの方法論をオープンソース公開した、ともあります。顧客成果としてGenspark・Publicis・National Gridの引用があり、ベンダー事例です。

## Web IQとSearch制御をどう設計し分けるか？

要点は、Web IQがエージェント向けの**取得・オーケストレーション製品**であり、出版社はBingbotクロール・インデックス拒否・ページグラウンディング選好・（将来）共有学習トークンを組み合わせる、という3+1の板です。`DisallowExtended`はMicrosoft自社AI体験にグラウンディングを残しつつAPI経由の再利用を限る意図、と10/30Blogが説明します。57%比較は内部評価に留め、Commerceプレビュー中の領域は本番前提にしない、という留保が安全です。

> **出典：** [Web IQ broadly available](https://blogs.bing.com/webiq/2026/11/web-iq-is-now-broadly-available-build-better-agents-that-keep-up-with-the-world/)（2026-11-17・Auto/Places/Commerce PV・Bingbot・Zero Query）／[Training and grounding preferences](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/)（2026-10-30・`DisallowExtended`・2027移行）