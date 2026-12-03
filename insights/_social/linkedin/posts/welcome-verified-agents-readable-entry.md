GoogleのAllow Google-Agentガイド（2026-11-17）は、利用者依頼型のGoogle-AgentをUser-Agent、user-triggered-agents.jsonのIP、任意でWeb Bot Auth署名の3点で検証し、WAFやCDNで広いデータセンター拒否より優先的に許可するよう促しています。CAPTCHAやカートAPIまで含む導線もトラブルシュートに列挙されています。

Cloudflare「Search for Agents」（2026-11-25）はゾーン単位でAI Searchを立ち上げ、各HTMLにagent:endpointメタと/.well-known/searchを自動挿入し、返答はMarkdown検索結果（生成回答ではない）と説明しています。Bot管理設定は依然有効です。

Parseの300引用サイト実測（2026-11-20・自社データ）はllms.txt 46%、Accept:text/markdown 15%。SagBotの6,486サイト（11月版）はAgent-ready中央値65で、検索／UTAブロックは37サイト（0.6%）のみ、Markdown未提供は90%。11/30のCloudflare索引記事と違い、止めずに迎える運用と読み取り口が焦点です。

https://readiness.coaretail.com/insights/welcome-verified-agents-readable-entry/
#AgentReadiness #GoogleAgent #Cloudflare