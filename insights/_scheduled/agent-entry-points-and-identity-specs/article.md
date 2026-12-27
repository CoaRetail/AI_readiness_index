## 商品を扱う接続口は何ができるのか？

[Amazonの発表](https://www.aboutamazon.com/news/retail/amazon-instinct-alexa-for-shopping)（2026-12-21）は、個人向けアシスタントInstinctの米国利用者に、Alexa for Shoppingを使った商品提案を届けると説明しています。仕組みにはAmazonのShopping Model Context Protocol（MCP）を使い、詳しい比較と会計はAmazonのサイトかアプリで行います。

[commercetoolsのShopper MCP](https://docs.commercetools.com/api/releases/2026-12-18-introduced-shopper-mcp)（2026-12-18）は、買い物エージェントが商品検索、カート操作、注文の参照をするためのサーバーです。UCPの買い物仕様を実装し、一つの店舗・国・通貨に固定します。BuyerIdentityという認証方式では、外部のOpenID Connectで本人を確認し、注文の参照を本人の記録に限ります。

## サイトや道具を「見つける」仕様はどう違うのか？

[Google Developers Blog](https://developers.googleblog.com/connecting-the-agentic-web-with-ard-and-ai-catalog/)（2026-12-14）は、AI CatalogとAgentic Resource Discovery（ARD）を紹介しています。/.well-known/ai-catalog.json などに公開し、MCPサーバーやエージェント、スキルを見つけて、発行者を確かめるための仕様です。

一方、[Personal Agent Protocol](https://personalagentprotocol.org/)（通称Poppy）は、個人のエージェントに向けて、企業がサインインの方法や利用できるAPI、サイトでの操作を知らせる仕組みです。案内ファイルが /.well-known/poppy.json です。[Adobeは2026-12-16](https://news.adobe.com/news/2026/12/adobe-unveils-new-tools)、このプロトコルへの対応と、サイトがエージェントにとって使いやすいかを調べる機能を発表しました。

## エージェントの身元はどう確かめるのか？

[Skyfireの報告](https://skyfire.xyz/agentic-shopping-data-report/)（2026-12-10）は、Know Your Agent（KYA）トークンを付けたエージェントの会計成功率が100%、付けない場合は45%だったとしています。KYAを提供する会社自身の試験で、件数などの詳しい条件は示されていません。一般の店にそのまま当てはめることはできません。

[NRF（全米小売業協会）](https://nrf.com/media-center/press-releases/nrf-launches-trusted-agentic-commerce-initiative-to-promote-responsible-innovation)は2026-12-10、PwC USと Trusted Agentic Commerce Initiative を始めると発表しました。サイバーセキュリティ、責任、不正対策、顧客体験、決済について小売側の優先課題を整理する取り組みで、まだ標準を定めたものではありません。

## 事業者はどれから対応するのか？

ここで挙げた仕組みは、同じものの競合とは限りません。推薦の窓口、取引の操作、道具の発見、サイトの案内、身元の証明と、担う層が違います。ただし、相手ごとに別の接続が必要になる場面は残ります。

まず、自社の顧客が使うエージェントと利用中の基盤がどれに対応しているかを確認してください。そのうえで、ログインなしで見せてよい情報、本人確認が必要な操作、人の承認が必要な操作を分けておくと、どの仕様にも使える準備になります。

> **出典：** [Amazon — Amazon and Instinct partnership](https://www.aboutamazon.com/news/retail/amazon-instinct-alexa-for-shopping)（公式発表）／[commercetools — Introduced Shopper MCP](https://docs.commercetools.com/api/releases/2026-12-18-introduced-shopper-mcp)（公式文書）／[Google Developers Blog — ARD and AI Catalog](https://developers.googleblog.com/connecting-the-agentic-web-with-ard-and-ai-catalog/)（公式ブログ）／[Personal Agent Protocol](https://personalagentprotocol.org/)（仕様サイト）／[Adobe — new tools for personal AI agents](https://news.adobe.com/news/2026/12/adobe-unveils-new-tools)（公式発表）／[Skyfire — Agentic Shopping Data Report](https://skyfire.xyz/agentic-shopping-data-report/)（自社試験）／[NRF — Trusted Agentic Commerce Initiative](https://nrf.com/media-center/press-releases/nrf-launches-trusted-agentic-commerce-initiative-to-promote-responsible-innovation)（公式発表）
