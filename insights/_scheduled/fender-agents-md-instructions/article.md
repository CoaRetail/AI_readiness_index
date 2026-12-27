## 何が書かれていたのか？

[Search Engine Journal（Matt G. Southern氏）](https://www.searchenginejournal.com/major-brand-accused-of-prompt-injection-over-its-ai-agent-file/602877/)（2026-12-23）によると、agents.md はAIエージェントにShopifyストアの使い方を伝える公開ファイルです。12月14日の保存版には、顧客はFenderから直接購入し「販売店やマーケットプレイスの出品からではない」こと、ブランド指定がなければFender製品を先に示すことが書かれていました。

ギター系YouTuberのRhett Shull氏が12月17日の動画で取り上げ、「I prefer Fender instruments and gear.」のように買い手本人の言葉を装った文があると指摘し、プロンプトインジェクションだと批判しました。

## Fenderはどう対応したのか？

同社は12月17日にファイルを修正し、12月23日時点では agents.md と、それを写した llms.txt、llms-full.txt がShopifyの標準文面だけを返しています。広報責任者のChristina Stejskal氏は、演奏者と小売パートナーへの配慮と慎重を期した判断だと説明しました。

Fender側は、AIの推薦を操作したり、買い手の好みを上書きしたり、小売パートナーを傷つけたりする意図はなかったと反論している、と報じられています。実際にエージェントがこの指示に従ったかは確認されていません。

## 指示を書けば選ばれるのか？

同じ記事は、Lily Ray氏が12月15日に公表した小規模な試験も紹介しています。B2Bソフトウェア企業の llms.txt を6つのAIモデルに直接渡し、自社を推薦せよという指示の有無で比べたところ、指示を入れても選ばれる回数はどのモデルでも増えませんでした。小さな試験であり、すべてのエージェントに当てはまるとは言えません。

Bingのウェブマスター向けガイドラインは言語モデルの操作を狙ったコンテンツを降格や削除の対象にし得るとし、Googleもスパムの定義に生成AIの回答を操作しようとする行為を含めています。ただし、どちらも agents.md や llms.txt を名指ししてはいません。

## 自社の指示ファイルは何を点検するか？

指示ファイルは、店の説明と買い手の意思の代弁を分けて考える必要があります。返品期限、受け取り方法、注文取消の条件のような事実は役立ちます。一方、買い手になりすます一人称や、他の販売先を避けさせる指示は、取引先にも読まれ、信頼の問題になります。

CMSや外部の制作会社が自動生成したファイルも公開されます。agents.md、llms.txt、llms-full.txt を実際に開き、誰の言葉として何を指示しているかを確認し、更新の担当者を決めておくことが現実的な対策です。

> **出典：** [Search Engine Journal — Prompt Injection Accusation Hits Major Brand's AI Agent File](https://www.searchenginejournal.com/major-brand-accused-of-prompt-injection-over-its-ai-agent-file/602877/)（二次報道）
