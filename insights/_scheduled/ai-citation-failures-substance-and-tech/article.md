## 2023年のGEO「古典手法」は、2026年の再検証でどれだけ効いたか？

統計や出典追加は小幅、引用追加は無変化に近い、という結果です。[arXiv 2603.09296「Diagnosing and Repairing Citation Failures in Generative Engine Optimization」](https://arxiv.org/abs/2603.09296)（論文・査読前／NeurIPS 2026 posterとSearch Engine Land報道）（Virginia Tech・浙江大学）と[Search Engine Land、Danny Goodwin氏](https://searchengineland.com/original-geo-tactics-smaller-ai-visibility-gains-new-study-503843)（2026-12-07、報道）は、2023年GEO論文の手法をGPT-4.1-miniで再検証したと述べています。統計追加＋6.9%、出典追加＋4.5%、引用文追加は変化なし（2023年論文はおおよそ28〜43%と報告）。言語簡素化で引用率56.6%→71.1%でした。主にシミュレート検索エンジンで、Google AI Overviews／AI Modeは未テストです。

## 引用されない主因は、飾りではなく何か？

意味のずれと技術的に読めないページが大半です。同論文の949組の引用あり／なしページ対では、意味整合の失敗65.5%、技術的完全性23.6%（JS描画、アクセス制限、パース、ボイラープレート）、体系的除外5.5%、コンテンツ品質5.4%でした。AgentGEO（対象修正はコンテンツの約5%、従来手法25%）では、GPT-4.1-mini 56.6%→79.5%、GPT-4.1 77%→84.7%、Claude Haiku 4.5 42.4%→54.8%。別のChatGPT Search実験では39.3%→48.2%。ベンチマークは204ウェブページ・12,240クエリです。

## 車の購入助言では、検索と事実は推薦をどう動かすか？

検索ありで中国ブランド言及が増え、事実が良い車ほど選ばれる、という一モデル二市場の結果です。[arXiv 2612.09228](https://arxiv.org/abs/2612.09228)（論文・査読前）（ポーランド・エストニア、48の購入助言プロンプト×3言語、796回答）では、検索なしで中国ブランド10.8%→検索あり16.3%。1,152の根拠付きプロンプトでは、事実値が良い車が94〜100ポイント高く選ばれ、同じ事実なら名前・出身の効果は小さい。384回答中378が最初に列挙された車を選択（順序バイアス）。国営メディア帰属の車は匿名ブログ帰属より192ケースすべてで優位でした。

## 欧州ファッション241ブランドのShopifyは、ChatGPTショッピングに機械可読か？

クローラーはほぼ許可だが、商品コードが欠ける店が多い、というスキャンです。[MM Shopy Devs](https://mmshopydevs.com/blog/chatgpt-shopping-shopify/)（2026-12-08、自社調査）（欧州241ファッションブランド）では、235店（98%）が11種のAIクローラーをすべて許可。235商品ページ中212（90%）にProduct構造化データ、148（63%）が価格・在庫・画像・ブランド・商品コードの五つすべて、84（36%）がGTIN／MPN欠如、17（7%）にレビュー構造化データがありました。

## 論文と実店データを踏まえ、事業者は何を点検するか？

質問の意図に最初から答えること、JSだけ・ブロックだけに頼らない機械可読性、GTIN／MPNを含む完結した商品事実、根拠のある出典——の四つが実務チェックになります。統計や引用符を足すGEO古典手法は再現が弱く、引用失敗の大半は「要約に載る一文」ではなく「意図に合った中身」と「取得できるHTML」にあります。Shopify調査が示す36%の識別子欠如は、エージェントが同名商品を区別できず顧客の購入が止まる典型パターンです。

## 飾りより中身と技術——何を優先順位にするか？

意味整合を満たしたうえで、レンダリング・アクセス・構造化の技術障害を取り除き、最後に根拠データを足す順が、AgentGEOと欧州241ブランドの両方から支持されます。Google本番面未検証であること、車両論文は単一モデル・二市場であることは踏まえつつ、顧客の用事が「AIに名前を出してもらう」段階で終わらないための整備として、この順序が現実的です。

> **出典：** [arXiv 2603.09296 — Citation Failures GEO](https://arxiv.org/abs/2603.09296)（論文・査読前）／[Search Engine Land — GEO tactics study](https://searchengineland.com/original-geo-tactics-smaller-ai-visibility-gains-new-study-503843)（報道）／[arXiv 2612.09228 — Car recommendations](https://arxiv.org/abs/2612.09228)（論文・査読前）／[MM Shopy Devs — ChatGPT shopping Shopify](https://mmshopydevs.com/blog/chatgpt-shopping-shopify/)（自社調査）