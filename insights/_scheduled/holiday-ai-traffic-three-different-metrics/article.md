## 「AI経由」の数字は、なぜ一つに並べられないか？

2026年感謝祭〜Cyber Weekで出回る「AI」指標は、**測っている行為が違います**。Adobe Analytics（小売サイト1兆回超訪問を分析、と自社説明）は**AIチャット・AIブラウザのリンクをクリックして小売サイトに来た訪問**を数えます。Salesforce Shopping Index（2026-11-19**予測**・グローバルCyber Week）は**AIとエージェントが「影響した」と見做す売上$758億**（全体$3,570億の21%）と述べますが、**「influenced」の定義はニュースリース本文に明示されていません**。Forter（2026-11-30時点のライブページ・自社加盟店ネットワーク）は**エージェントが注文を完了した件**を数え、Cyber Weekで2025ピーク比197倍・平均注文$220対人の$98などと掲げ、Adobe/Salesforceのクリック・影響売上とは別物だとページ自身が区別しています。横並びのランキング表にしないことが本稿の主張です。

## AdobeはBlack Fridayで何を公表したか？

Adobeのホリデー実績ページ「2026 Holiday Shopping Trends: Actuals」（business.adobe.com、2026-12-01時点取得）は、米国オンラインのBlack Friday支出**$131億（+11.1% YoY）**を掲げ、感謝祭日の**AI起点訪問の伸びが163% YoYに加速**した、と述べています。シーズン全体のAI訪問+130%は予測文脈も含みます。**Cyber Mondayは$150億超を「見込む」（expected）**とあり、**12/01時点ではCM最終確定値の一次ニュースルーム本文は確認できていません**。Black Friday当日の「AI流入+100%」「非AI比転換+68%」は、Adobe holiday実績ページ本文からは読み取れず、CMSWire（2026-11-28、**報道**）がAdobe Analytics最終値として報じた数字です。本文ではBF総額と感謝祭163%のみ一次ページ根拠、+100%/+68%は報道帰属として限定的に触れます。

## Salesforceの$758億は何の予測か？

Salesforceニュース（2026-11-19）は、Cyber Week（11/24〜30）世界オンライン売上**$3,570億（+6%）**のうち**$758億がAI・エージェントに影響された**（2025年$670億から+13%）、**AI起点トラフィック+104% YoY**、**AIレコメンドがホリデー注文の5分の1に影響**と予測しています。方法論は自社クラウドデータと市場仮定の混合、と付記があります。**Cyber Week終了後の確定「実績」リリースは、2026-12-01時点で確認できていません**（予測のまま）。Morbius Labsなどの解説も「予測・influenced未定義」と述べており、こちらは報道・解説です。

## Forterはエージェント注文をどう定義するか？

Forter（更新2026-11-30）は、**プロトコル経由（ChatGPT・Google）とスクレーパー型（Muse・Instinct・Grok等）**をネットワーク上で識別し、エージェント注文シェア（例：直近7日Muse 53%等）を掲げます。AIリファラル流入やSalesforce式の影響売上ではなく、**チェックアウト完了をエージェント主体で行った注文**です。Stripe Linkのエージェント支出など決済ベンダー数字は本稿の主役にせず、Forter定義のみ深掘りします。

## Microsoft Clarityはサイト側で何を分けて見せるか？

Microsoft Clarityブログ（2026-11-04）は、**Agent Activity**ダッシュボードで、OpenAI・Google・Anthropic系の検出エージェントの訪問と、検索・フォーム・ログイン・予約・チェックアウト等のSmart Eventsを示す、と説明しています。別研究投稿（2026-10-29、Clarity自社データ）では、2026-08-13〜09-09に**523万エージェントセッション**（230,511プロジェクト）を分析し、エージェントセッションの**25.21%にCheckoutイベント**が付いた、などと報告していますが、**人の引き継ぎを分離できず、自律完了の証明ではない**、との注意があります。**Bot Activity**（Learnドキュメント）はCDN/サーバーログのクロール要求であり、**グラウンディング・引用・下流成果を意味しない**、と明記しています。自社計測設計では、Adobeクリック・Salesforce影響・Forter注文・Clarityセッションイベントを**別ダッシュボード**に置く必要があります。

## 2026-12-01時点で確定していないものは何か？

執筆時点では、AdobeのCyber Monday確定値、SalesforceのCyber Week「影響売上」確定版、Black FridayのAI流入+100%・転換+68%（Adobe holiday一次ページ未掲載、報道のみ）の3点が未取得または予測のままです。詳細は次のとおりです。

- **Adobe Cyber Monday**最終オンライン支出・当日AIクリック伸び：ホリデー実績ページは見込み表記、ニュースルーム確定稿未取得。
- **Salesforce Cyber Week**の$758億「影響売上」の確定版：11/19予測のみ確認。
- BF **+100% AI流入・+68%転換**：Adobe holiday一次ページ未記載、CMSWire報道のみ。

> **出典：** [Adobe Holiday Actuals](https://business.adobe.com/resources/holiday-shopping-report.html)（$13.1B BF・Thanksgiving AI +163%・CM expected）／[Salesforce Cyber Week forecast](https://www.salesforce.com/news/stories/cyber-week-ai-sales-2026/)（2026-11-19・$75.8B influenced予測）／[Forter Agentic BFCM](https://ai.forter.com/agentic-bfcm)（2026-11-30・エージェント注文定義）／[Clarity agents](https://clarity.microsoft.com/blog/clarity-connects-agents-llms-people/)（Agent Activity）／[Clarity agentic study](https://clarity.microsoft.com/blog/agentic-analytics-what-agents-do-on-websites/)（セッション行動・自社）／[Clarity Bot Activity](https://learn.microsoft.com/en-us/clarity/ai-visibility/bot-activity-overview)（クロール≠成果）／[CMSwire on BF AI conversion](https://www.cmswire.com/digital-experience/who-won-black-friday-conversions-ai-in-a-landslide/)（報道・+100%/+68%）